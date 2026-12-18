import { NextResponse } from 'next/server';
import { updateDeliveredOrder, deleteDeliveredOrder } from '@/lib/deliveredOrdersStorage';
import { requireAdminSession, sanitizeSafeUrl, sanitizeString } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const { id } = await params;
    const raw = await request.json();

    const body: Record<string, any> = {};
    if (raw.clientName !== undefined) body.clientName = sanitizeString(raw.clientName, 120);
    if (raw.location !== undefined) body.location = sanitizeString(raw.location, 100);
    if (raw.platform !== undefined && ['Shein', 'Temu', 'Alibaba', 'Autre'].includes(raw.platform)) body.platform = raw.platform;
    if (raw.shippingMode !== undefined) body.shippingMode = raw.shippingMode === 'sea' ? 'sea' : 'air';
    if (raw.transitDays !== undefined) body.transitDays = Math.max(1, Math.min(365, Math.floor(Number(raw.transitDays) || 18)));
    if (raw.deliveryDate !== undefined) body.deliveryDate = sanitizeString(raw.deliveryDate, 60);
    if (raw.title !== undefined) body.title = sanitizeString(raw.title, 180);
    if (raw.itemsSummary !== undefined) body.itemsSummary = sanitizeString(raw.itemsSummary, 300);
    if (raw.rating !== undefined) body.rating = Math.max(1, Math.min(5, Math.round(Number(raw.rating) || 5)));
    if (raw.review !== undefined) body.review = sanitizeString(raw.review, 600);
    if (raw.imageUrl !== undefined) {
      const safeImg = sanitizeSafeUrl(raw.imageUrl, true);
      if (safeImg) body.imageUrl = safeImg;
    }
    if (raw.ticketId !== undefined) body.ticketId = sanitizeString(raw.ticketId, 30).toUpperCase();
    if (raw.verified !== undefined) body.verified = Boolean(raw.verified);

    const updated = await updateDeliveredOrder(id, body, tenantId);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Colis introuvable' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Colis mis à jour', order: updated });
  } catch (error: any) {
    console.error('Erreur PUT /api/delivered-orders/[id]:', error);
    return NextResponse.json({ success: false, error: 'Erreur mise à jour colis' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const { id } = await params;
    const ok = await deleteDeliveredOrder(id, tenantId);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Colis introuvable' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Colis supprimé de la galerie' });
  } catch (error: any) {
    console.error('Erreur DELETE /api/delivered-orders/[id]:', error);
    return NextResponse.json({ success: false, error: 'Erreur suppression colis' }, { status: 500 });
  }
}
