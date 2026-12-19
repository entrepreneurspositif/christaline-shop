import { NextResponse } from 'next/server';
import { getPublicSubscriptionStatusAsync } from '@/lib/subscriptionServer';
import { resolveCurrentTenant } from '@/lib/tenantContext';
import { computeTenantStatus, DEFAULT_TENANT_ID } from '@/lib/tenantsServer';

export async function GET() {
  try {
    const globalStatus = await getPublicSubscriptionStatusAsync();
    const tenant = await resolveCurrentTenant();

    if (tenant && tenant.id !== DEFAULT_TENANT_ID) {
      const st = computeTenantStatus(tenant);
      const tier = tenant.planTier === 'agence' ? 'agence' : 'pro';
      const defaultTierFee = tier === 'agence' ? 15000 : (globalStatus.monthlyFeeCFA || 5000);
      return NextResponse.json({
        success: true,
        status: {
          ...globalStatus,
          isExpired: st.isExpired,
          isSuspended: st.isSuspended,
          plan: st.effectiveStatus,
          planTier: tier,
          maintenanceMode: Boolean(tenant.maintenanceMode),
          expiresAt: tenant.subscriptionExpiresAt,
          daysRemaining: st.daysRemaining,
          monthlyFeeCFA: tenant.monthlyFeeCFA || defaultTierFee,
          subscriptionDurationDays: tenant.subscriptionDurationDays || globalStatus.subscriptionDurationDays,
          tenantSlug: tenant.slug,
          tenantName: tenant.name
        }
      });
    }

    return NextResponse.json({
      success: true,
      status: {
        ...globalStatus,
        planTier: tenant?.planTier || 'pro',
        maintenanceMode: Boolean(tenant?.maintenanceMode),
        tenantSlug: tenant?.slug || DEFAULT_TENANT_ID,
        tenantName: tenant?.name || 'KargoSpace'
      }
    });
  } catch (error) {
    console.error('Erreur API subscription status:', error);
    return NextResponse.json({ success: false, error: 'Erreur lecture statut' }, { status: 500 });
  }
}
