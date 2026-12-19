import { NextResponse } from 'next/server';
import { readSubscriptionDataAsync, writeSubscriptionDataAsync } from '@/lib/subscriptionServer';
import { getVerifiedSession, safeCompare } from '@/lib/security';
import {
  computeTenantStatus,
  DEFAULT_TENANT_ID,
  deleteTenantAsync,
  getAllTenantsAsync,
  getTenantBySlugAsync,
  saveTenantAsync
} from '@/lib/tenantsServer';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { masterPassword, action, tenantId, days } = body;

    const globalSub = await readSubscriptionDataAsync();
    const session = await getVerifiedSession();
    const isSuperAdmin =
      session?.role === 'super-admin' ||
      (typeof masterPassword === 'string' && safeCompare(masterPassword, globalSub.superAdminPassword));

    if (!isSuperAdmin) {
      return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
    }

    if (action === 'extend_tenant' && tenantId) {
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Boutique introuvable' }, { status: 404 });
      }
      const addDays = Math.max(1, Math.min(365, Number(days) || 30));
      const curExp = new Date(tenant.subscriptionExpiresAt).getTime();
      const baseTime = curExp > Date.now() ? curExp : Date.now();
      const nextExp = new Date(baseTime + addDays * 24 * 60 * 60 * 1000).toISOString();

      await saveTenantAsync({
        ...tenant,
        plan: 'active',
        subscriptionExpiresAt: nextExp
      });

      if (tenant.id === DEFAULT_TENANT_ID) {
        await writeSubscriptionDataAsync({
          ...globalSub,
          passwordExpiresAt: nextExp
        });
      }

      return NextResponse.json({
        success: true,
        message: `Boutique "${tenant.name}" prolongée de ${addDays} jours.`
      });
    }

    if (action === 'suspend_tenant' && tenantId) {
      if (tenantId === DEFAULT_TENANT_ID) {
        return NextResponse.json({ success: false, error: 'Impossible de suspendre la boutique principale.' }, { status: 400 });
      }
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Boutique introuvable' }, { status: 404 });
      }
      await saveTenantAsync({ ...tenant, plan: 'suspended' });
      return NextResponse.json({
        success: true,
        message: `Boutique "${tenant.name}" suspendue.`
      });
    }

    if (action === 'activate_tenant' && tenantId) {
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Boutique introuvable' }, { status: 404 });
      }
      const curExp = new Date(tenant.subscriptionExpiresAt).getTime();
      const nextExp = curExp > Date.now()
        ? tenant.subscriptionExpiresAt
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      await saveTenantAsync({
        ...tenant,
        plan: 'active',
        subscriptionExpiresAt: nextExp
      });
      return NextResponse.json({
        success: true,
        message: `Boutique "${tenant.name}" réactivée.`
      });
    }

    if (action === 'delete_tenant' && tenantId) {
      const ok = await deleteTenantAsync(tenantId);
      if (!ok) {
        return NextResponse.json({ success: false, error: 'Impossible de supprimer cette boutique.' }, { status: 400 });
      }
      return NextResponse.json({ success: true, message: 'Boutique supprimée.' });
    }

    if (action === 'change_tier' && tenantId) {
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Espace introuvable' }, { status: 404 });
      }
      const nextTier = body?.planTier === 'agence' ? 'agence' : 'pro';
      const customFee = Number(body?.monthlyFeeCFA);
      const nextFee = customFee > 0
        ? customFee
        : (nextTier === 'agence' ? (globalSub.agencyMonthlyFeeCFA || 15000) : (globalSub.monthlyFeeCFA || 5000));
      await saveTenantAsync({
        ...tenant,
        planTier: nextTier,
        monthlyFeeCFA: nextFee
      });
      return NextResponse.json({
        success: true,
        message: `Formule de "${tenant.name}" passée à ${nextTier === 'agence' ? 'Agence / Transitaire' : 'Abonnement Pro'} (${nextFee.toLocaleString('fr-FR')} FCFA/mois).`
      });
    }

    if (action === 'reset_password' && tenantId) {
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Espace introuvable' }, { status: 404 });
      }
      const newPassword = `KS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      await saveTenantAsync({
        ...tenant,
        adminPassword: newPassword
      });
      if (tenant.id === DEFAULT_TENANT_ID) {
        await writeSubscriptionDataAsync({
          ...globalSub,
          activeAdminPassword: newPassword
        });
      }
      return NextResponse.json({
        success: true,
        newPassword,
        message: `Nouveau code Admin généré pour "${tenant.name}" : ${newPassword}`
      });
    }

    if (action === 'toggle_maintenance' && tenantId) {
      const tenant = await getTenantBySlugAsync(tenantId);
      if (!tenant) {
        return NextResponse.json({ success: false, error: 'Espace introuvable' }, { status: 404 });
      }
      const nextMaint = !tenant.maintenanceMode;
      await saveTenantAsync({
        ...tenant,
        maintenanceMode: nextMaint
      });
      return NextResponse.json({
        success: true,
        message: nextMaint
          ? `Mode maintenance activé pour "${tenant.name}".`
          : `Mode maintenance désactivé pour "${tenant.name}".`
      });
    }

    const tenants = await getAllTenantsAsync();
    const enriched = tenants.map((t) => ({
      ...t,
      statusInfo: computeTenantStatus(t)
    }));

    return NextResponse.json({ success: true, tenants: enriched });
  } catch (error: any) {
    console.error('Erreur API /api/saas/tenants:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur SaaS' }, { status: 500 });
  }
}
