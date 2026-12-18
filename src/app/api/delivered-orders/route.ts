import { NextResponse } from 'next/server';
import { getAllDeliveredOrders, createDeliveredOrder, resetToDefaultDeliveredOrders } from '@/lib/deliveredOrdersStorage';
import { requireAdminSession, sanitizeString, sanitizeSafeUrl } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

export async function GET() {
  try {
    const tenantId = await resolveCurrentTenantSlug();
    const orders = await getAllDeliveredOrders(tenantId);
    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    console.error('Erreur GET /api/delivered-orders:', error);
    return NextResponse.json({ success: false, error: 'Erreur chargement colis reçus' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const body = await request.json();

    if (body.action === 'reset_default') {
      const orders = await resetToDefaultDeliveredOrders(tenantId);
      return NextResponse.json({ success: true, message: 'Réinitialisé aux exemples d’origine', orders });
    }

    const clientName = sanitizeString(body?.clientName, 120);
    const title = sanitizeString(body?.title, 180);
    const imageUrl = sanitizeSafeUrl(body?.imageUrl, true);

    if (!clientName || !title || !imageUrl) {
      return NextResponse.json({ 
        success: false, 
        error: 'Nom du client, titre et photo (URL valide) requis.' 
      }, { status: 400 });
    }

    const rawTransit = Number(body?.transitDays);
    const rawRating = Number(body?.rating);

    const newOrder = await createDeliveredOrder({
      clientName,
      location: sanitizeString(body?.location, 100) || 'Cotonou, Bénin',
      platform: ['Shein', 'Temu', 'Alibaba', 'Autre'].includes(body?.platform) ? body.platform : 'Shein',
      shippingMode: body?.shippingMode === 'sea' ? 'sea' : 'air',
      transitDays: Number.isFinite(rawTransit) && rawTransit > 0 && rawTransit <= 365 ? Math.floor(rawTransit) : 18,
      deliveryDate: sanitizeString(body?.deliveryDate, 60) || 'Récemment livré',
      title,
      itemsSummary: sanitizeString(body?.itemsSummary, 300) || title,
      rating: Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5 ? Math.round(rawRating) : 5,
      review: sanitizeString(body?.review, 600) || 'Commande bien reçue et conforme aux attentes !',
      imageUrl,
      ticketId: sanitizeString(body?.ticketId, 30) ? sanitizeString(body.ticketId, 30).toUpperCase() : `CS-${Math.floor(100000 + Math.random() * 900000)}`,
      verified: true
    }, tenantId);

    return NextResponse.json({ 
      success: true, 
      message: 'Colis reçu ajouté à la galerie avec succès !', 
      order: newOrder 
    });
  } catch (error: any) {
    console.error('Erreur POST /api/delivered-orders:', error);
    return NextResponse.json({ 
      success: false, 
      error: error?.message || 'Erreur lors de l’ajout du colis reçu' 
    }, { status: 500 });
  }
}
