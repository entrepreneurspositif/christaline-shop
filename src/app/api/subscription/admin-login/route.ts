import { NextResponse } from 'next/server';
import { readSubscriptionDataAsync, verifyAdminLoginAsync } from '@/lib/subscriptionServer';
import { checkRateLimit, getClientIp, safeCompare, setSessionCookie, sanitizeString } from '@/lib/security';
import { resolveCurrentTenant, TENANT_COOKIE } from '@/lib/tenantContext';
import { computeTenantStatus, DEFAULT_TENANT_ID, getAllTenantsAsync, getTenantBySlugAsync } from '@/lib/tenantsServer';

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
    const requestedSlug = sanitizeString(body?.tenantSlug, 40).toLowerCase();

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ success: false, error: 'Mot de passe requis' }, { status: 400 });
    }

    const cleanPassword = password.trim();
    let tenant = requestedSlug ? await getTenantBySlugAsync(requestedSlug) : await resolveCurrentTenant();
    if (requestedSlug && !tenant) {
      return NextResponse.json(
        { success: false, error: `Aucun espace trouvé avec l'identifiant "${requestedSlug}".` },
        { status: 404 }
      );
    }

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
        isSuperAdmin: true,
        tenantSlug: tenant?.slug || DEFAULT_TENANT_ID,
        tenantName: tenant?.name || 'KargoSpace'
      });
      return setSessionCookie(response, 'super-admin', cleanPassword, tenant?.id || DEFAULT_TENANT_ID);
    }

    // Si on est sur /admin racine sans slug saisi, rechercher automatiquement l'espace correspondant au code
    if ((!tenant || tenant.id === DEFAULT_TENANT_ID) && !requestedSlug) {
      const allTenants = await getAllTenantsAsync();
      const matched = allTenants.find(
        (t) => t.id !== DEFAULT_TENANT_ID && safeCompare(cleanPassword, t.adminPassword)
      );
      if (matched) {
        tenant = matched;
      } else {
        const defaultTenant = allTenants.find((t) => t.id === DEFAULT_TENANT_ID);
        if (defaultTenant && safeCompare(cleanPassword, defaultTenant.adminPassword)) {
          const st = computeTenantStatus(defaultTenant);
          if (!st.isExpired && !st.isSuspended) {
            const response = NextResponse.json({
              success: true,
              expired: false,
              expiresAt: defaultTenant.subscriptionExpiresAt,
              daysRemaining: st.daysRemaining,
              monthlyFeeCFA: defaultTenant.monthlyFeeCFA || globalSub.monthlyFeeCFA,
              subscriptionDurationDays: defaultTenant.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
              planTier: defaultTenant.planTier || 'pro',
              isSuperAdmin: false,
              tenantSlug: defaultTenant.slug,
              tenantName: defaultTenant.name
            });
            response.cookies.set(TENANT_COOKIE, defaultTenant.slug, { path: '/', sameSite: 'lax' });
            return setSessionCookie(response, 'admin', cleanPassword, defaultTenant.id);
          }
        }
      }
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
          tenantSlug: tenant.slug,
          tenantName: tenant.name,
          error: 'Cet espace a été suspendu par la direction SaaS. Veuillez contacter le support.'
        }, { status: 403 });
      }
      if (st.isExpired) {
        const res = NextResponse.json({
          success: false,
          expired: true,
          expiresAt: tenant.subscriptionExpiresAt,
          daysRemaining: 0,
          monthlyFeeCFA: tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA,
          subscriptionDurationDays: tenant.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
          planTier: tenant.planTier || 'pro',
          tenantSlug: tenant.slug,
          tenantName: tenant.name,
          error: `Votre essai ou abonnement (${tenant.name}) a expiré le ${new Date(tenant.subscriptionExpiresAt).toLocaleDateString('fr-FR')}. Réglez ${(tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA).toLocaleString('fr-FR')} FCFA via FeexPay pour continuer.`
        }, { status: 403 });
        res.cookies.set(TENANT_COOKIE, tenant.slug, { path: '/', sameSite: 'lax' });
        return res;
      }

      const response = NextResponse.json({
        success: true,
        expired: false,
        expiresAt: tenant.subscriptionExpiresAt,
        daysRemaining: st.daysRemaining,
        monthlyFeeCFA: tenant.monthlyFeeCFA || globalSub.monthlyFeeCFA,
        subscriptionDurationDays: tenant.subscriptionDurationDays || globalSub.subscriptionDurationDays || 30,
        planTier: tenant.planTier || 'pro',
        isSuperAdmin: false,
        tenantSlug: tenant.slug,
        tenantName: tenant.name
      });
      response.cookies.set(TENANT_COOKIE, tenant.slug, { path: '/', sameSite: 'lax' });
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
