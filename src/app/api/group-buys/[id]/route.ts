import { NextRequest, NextResponse } from 'next/server';
import { getGroupBuyById, updateGroupBuy, deleteGroupBuy } from '@/lib/groupBuyStorage';
import { getVerifiedSession, requireAdminSession, sanitizeSafeUrl, sanitizeString, sanitizePositiveNumber } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const tenantId = await resolveCurrentTenantSlug();
    const { id } = await params;
    const item = await getGroupBuyById(id, tenantId);

    if (!item) {
      return NextResponse.json(
        { success: false, error: 'Vente en groupe introuvable' },
        { status: 404 }
      );
    }

    const session = await getVerifiedSession();
    const safeItem = session ? item : {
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

    return NextResponse.json({ success: true, groupBuy: safeItem });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la récupération de la vente en groupe' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const { id } = await params;
    const raw = await req.json();

    const updates: Record<string, any> = {};
    if (raw.title !== undefined) updates.title = sanitizeString(raw.title, 180);
    if (raw.description !== undefined) updates.description = sanitizeString(raw.description, 1500);
    if (raw.imageUrl !== undefined) updates.imageUrl = sanitizeSafeUrl(raw.imageUrl, true);
    if (raw.priceCFA !== undefined) updates.priceCFA = sanitizePositiveNumber(raw.priceCFA, 0, 50_000_000);
    if (raw.originalPriceCFA !== undefined) updates.originalPriceCFA = raw.originalPriceCFA ? sanitizePositiveNumber(raw.originalPriceCFA, 0, 50_000_000) : undefined;
    if (raw.minQuantity !== undefined) updates.minQuantity = Math.max(1, Math.floor(sanitizePositiveNumber(raw.minQuantity, 1, 10000)));
    if (raw.orderDate !== undefined) updates.orderDate = sanitizeString(raw.orderDate, 40);
    if (raw.shippingMode !== undefined) updates.shippingMode = raw.shippingMode === 'sea' ? 'sea' : 'air';
    if (raw.platform !== undefined) updates.platform = sanitizeString(raw.platform, 40).toLowerCase();
    if (Array.isArray(raw.variants)) updates.variants = raw.variants.map((v: unknown) => sanitizeString(v, 100)).filter(Boolean);
    if (raw.status !== undefined && ['open', 'goal_reached', 'ordered', 'closed'].includes(raw.status)) {
      updates.status = raw.status;
    }

    const updated = await updateGroupBuy(id, updates, tenantId);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Vente en groupe introuvable' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, groupBuy: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur lors de la mise à jour' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const { id } = await params;
    const deleted = await deleteGroupBuy(id, tenantId);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Vente en groupe introuvable ou déjà supprimée' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: 'Vente en groupe supprimée avec succès' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la suppression' },
      { status: 500 }
    );
  }
}
