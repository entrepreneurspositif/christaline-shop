import { NextResponse } from 'next/server';
import { getAnalyticsSummaryAsync, resetAnalyticsDataAsync } from '@/lib/analytics';
import { requireAdminSession } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

export async function GET() {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const summary = await getAnalyticsSummaryAsync(tenantId);
    return NextResponse.json({ success: true, summary });
  } catch (error) {
    console.error('Erreur API analytics summary:', error);
    return NextResponse.json({ success: false, error: 'Erreur lecture analytics' }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    await resetAnalyticsDataAsync(tenantId);
    return NextResponse.json({ success: true, message: 'Statistiques réinitialisées' });
  } catch (error) {
    console.error('Erreur reset analytics:', error);
    return NextResponse.json({ success: false, error: 'Erreur reset' }, { status: 500 });
  }
}
