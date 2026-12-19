import { NextResponse } from 'next/server';
import { computeTenantStatus, DEFAULT_TENANT_ID, getAllTenantsAsync } from '@/lib/tenantsServer';

export async function GET() {
  try {
    const tenants = await getAllTenantsAsync();
    const verifiedAgencies = tenants
      .filter((t) => {
        if (t.id === DEFAULT_TENANT_ID) return false;
        if (t.planTier !== 'agence') return false;
        const st = computeTenantStatus(t);
        return !st.isExpired && !st.isSuspended && !t.maintenanceMode;
      })
      .map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        ownerPhone: t.ownerPhone
      }));

    return NextResponse.json({ success: true, agencies: verifiedAgencies });
  } catch {
    return NextResponse.json({ success: true, agencies: [] });
  }
}
