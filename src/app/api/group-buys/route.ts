import { NextRequest, NextResponse } from 'next/server';
import { getAllGroupBuys, createGroupBuy } from '@/lib/groupBuyStorage';
import {
  getVerifiedSession,
  requireAdminSession,
  sanitizeString,
  sanitizeSafeUrl,
  sanitizePositiveNumber
} from '@/lib/security';
import { GroupBuyItem } from '@/lib/types';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

function redactGroupBuyParticipants(item: GroupBuyItem): GroupBuyItem {
  return {
    ...item,
    participants: (item.participants || []).map((p) => ({
      id: p.id,
      clientName: 'Client vérifié',
      whatsapp: '',
      city: '',
      quantity: p.quantity,
      variant: p.variant,
      reservedAt: p.reservedAt,
      ticketId: '',
      depositPaid: p.depositPaid
    }))
  };
}

export async function GET(req: NextRequest) {
  try {
    const tenantId = await resolveCurrentTenantSlug();
    const items = await getAllGroupBuys(tenantId);
    const session = await getVerifiedSession();
    const safeItems = session ? items : items.map(redactGroupBuyParticipants);
    return NextResponse.json({ success: true, count: safeItems.length, groupBuys: safeItems });
  } catch (error: any) {
    console.error('Erreur API GET /api/group-buys:', error);
    return NextResponse.json(
      { success: false, error: 'Impossible de récupérer les ventes en groupe' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const body = await req.json();

    const title = sanitizeString(body?.title, 180);
    const priceCFA = sanitizePositiveNumber(body?.priceCFA, 0, 50_000_000);
    const minQuantity = Math.floor(sanitizePositiveNumber(body?.minQuantity, 0, 10000));
    const orderDate = sanitizeString(body?.orderDate, 40);

    if (!title || priceCFA <= 0 || minQuantity <= 0 || !orderDate) {
      return NextResponse.json(
        {
          success: false,
          error: 'Les champs Titre, Prix FCFA (> 0), Quantité minimum (> 0) et Date de commande sont obligatoires.'
        },
        { status: 400 }
      );
    }

    const newItem = await createGroupBuy({
      title,
      description: sanitizeString(body?.description, 1500),
      imageUrl: sanitizeSafeUrl(body?.imageUrl, true),
      priceCFA,
      originalPriceCFA: body?.originalPriceCFA ? sanitizePositiveNumber(body.originalPriceCFA, 0, 50_000_000) : undefined,
      minQuantity,
      orderDate,
      shippingMode: body?.shippingMode === 'sea' ? 'sea' : 'air',
      platform: sanitizeString(body?.platform || 'shein', 40).toLowerCase() || 'shein',
      variants: Array.isArray(body?.variants)
        ? body.variants.map((v: unknown) => sanitizeString(v, 100)).filter(Boolean).slice(0, 30)
        : (typeof body?.variants === 'string'
            ? body.variants.split(',').map((v: string) => sanitizeString(v, 100)).filter(Boolean).slice(0, 30)
            : []),
      status: ['open', 'goal_reached', 'ordered', 'closed'].includes(body?.status) ? body.status : 'open'
    }, tenantId);

    return NextResponse.json({ success: true, groupBuy: newItem }, { status: 201 });
  } catch (error: any) {
    console.error('Erreur API POST /api/group-buys:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur lors de la création de la vente en groupe' },
      { status: 500 }
    );
  }
}
