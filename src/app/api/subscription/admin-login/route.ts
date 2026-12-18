import { NextResponse } from 'next/server';
import { readSubscriptionDataAsync, verifyAdminLoginAsync } from '@/lib/subscriptionServer';
import { checkRateLimit, getClientIp, safeCompare, setSessionCookie } from '@/lib/security';
import { resolveCurrentTenant } from '@/lib/tenantContext';
import { computeTenantStatus, DEFAULT_TENANT_ID } from '@/lib/tenantsServer';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives de connexion. Veuillez patienter ${rate.retryAfterSec} secondes.`
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { password } = body;

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ success: false, error: 'Mot de passe requis' }, { status: 400 });
    }

    const cleanPassword = password.trim();
    const tenant = await resolveCurrentTenant();
    const globalSub = await readSubscriptionDataAsync();

    // 1. Super Admin accès permanent
    if (safeCompare(cleanPassword, globalSub.superAdminPassword)) {
      const response = NextResponse.json({
        success: true,
        expired: false,
        expiresAt: tenant?.subscriptionExpiresAt || globalSub.passwordExpiresAt,
        daysRemaining: 30,
        monthlyFeeCFA: tenant?.monthlyFeeCFA || globalSub.monthlyFeeCFA,
        subscriptionDurationDays: tenant?.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
        isSuperAdmin: true
      });
      return setSessionCookie(response, 'super-admin', cleanPassword, tenant?.id || DEFAULT_TENANT_ID);
    }

    // 2. Boutique SaaS spécifique
    if (tenant && tenant.id !== DEFAULT_TENANT_ID) {
      if (!safeCompare(cleanPassword, tenant.adminPassword)) {
        return NextResponse.json({ success: false, error: 'Code d\'accès boutique incorrect.' }, { status: 401 });
      }
      const st = computeTenantStatus(tenant);
      if (st.isSuspended) {
        return NextResponse.json({
          success: false,
          expired: true,
          error: 'Cette boutique a été suspendue par la direction SaaS. Veuillez contacter le support.'
        }, { status: 403 });
      }
      if (st.isExpired) {
        return NextResponse.json({
          success: false,
          expired: true,
          expiresAt: tenant.subscriptionExpiresAt,
          daysRemaining: 0,
          monthlyFeeCFA: tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA,
          subscriptionDurationDays: tenant.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
          error: `Votre essai ou abonnement (${tenant.name}) a expiré le ${new Date(tenant.subscriptionExpiresAt).toLocaleDateString('fr-FR')}. Réglez ${(tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA).toLocaleString('fr-FR')} FCFA via FeexPay pour continuer.`
        }, { status: 403 });
      }

      const response = NextResponse.json({
        success: true,
        expired: false,
        expiresAt: tenant.subscriptionExpiresAt,
        daysRemaining: st.daysRemaining,
        monthlyFeeCFA: tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA,
        subscriptionDurationDays: tenant.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
        isSuperAdmin: false,
        tenantSlug: tenant.slug,
        tenantName: tenant.name
      });
      return setSessionCookie(response, 'admin', cleanPassword, tenant.id);
    }

    // 3. Boutique principale par défaut ("christaline")
    const result = await verifyAdminLoginAsync(cleanPassword);
    if (!result.success) {
      return NextResponse.json(result, { status: result.expired ? 403 : 401 });
    }

    const response = NextResponse.json(result);
    return setSessionCookie(
      response,
      result.isSuperAdmin ? 'super-admin' : 'admin',
      cleanPassword,
      DEFAULT_TENANT_ID
    );
  } catch (error) {
    console.error('Erreur API admin-login:', error);
    return NextResponse.json({ success: false, error: 'Erreur vérification mot de passe' }, { status: 500 });
  }
}
