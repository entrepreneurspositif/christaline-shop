import { NextResponse } from 'next/server';
import {
  checkRateLimit,
  getClientIp,
  isValidPhone,
  sanitizeString,
  setSessionCookie
} from '@/lib/security';
import {
  getTenantBySlugAsync,
  isValidTenantSlug,
  normalizeSlug,
  saveTenantAsync,
  TenantRecord
} from '@/lib/tenantsServer';
import { readSubscriptionDataAsync } from '@/lib/subscriptionServer';
import { DEFAULT_SETTINGS, SITE_TEMPLATE_PRESETS, SiteTemplateId } from '@/lib/settings';
import { saveSettingsAsync } from '@/lib/settingsServer';
import { TENANT_COOKIE } from '@/lib/tenantContext';

const TRIAL_DAYS = 7;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`saas-register:${ip}`, 6, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Trop d'inscriptions depuis cette adresse. Réessayez dans ${rate.retryAfterSec} secondes.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const storeName = sanitizeString(body?.storeName, 80);
    const rawSlug = sanitizeString(body?.slug || storeName, 40);
    const slug = normalizeSlug(rawSlug);
    const ownerName = sanitizeString(body?.ownerName, 100);
    const ownerPhone = sanitizeString(body?.ownerPhone, 30);
    const ownerEmail = sanitizeString(body?.ownerEmail, 120);
    const requestedPassword = sanitizeString(body?.adminPassword, 60);
    const planTier = body?.planTier === 'agence' ? 'agence' : 'pro';
    const siteTemplate: SiteTemplateId =
      body?.siteTemplate === 'cargo_pro' || body?.siteTemplate === 'tropical_market'
        ? body.siteTemplate
        : 'luxe_atelier';

    if (!storeName || !ownerName || !ownerPhone) {
      return NextResponse.json(
        { success: false, error: 'Le nom de la boutique, votre nom et votre numéro WhatsApp sont requis.' },
        { status: 400 }
      );
    }

    if (!isValidPhone(ownerPhone)) {
      return NextResponse.json(
        { success: false, error: 'Veuillez saisir un numéro de téléphone valide (8 à 15 chiffres).' },
        { status: 400 }
      );
    }

    if (!isValidTenantSlug(slug)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Identifiant de sous-domaine invalide ou réservé. Utilisez 3 à 40 caractères (lettres minuscules, chiffres, tirets).'
        },
        { status: 400 }
      );
    }

    const existing = await getTenantBySlugAsync(slug);
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Le sous-domaine "${slug}" est déjà utilisé. Choisissez un autre nom.` },
        { status: 409 }
      );
    }

    if (requestedPassword && requestedPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Le code d\'accès Admin doit contenir au moins 6 caractères.' },
        { status: 400 }
      );
    }

    const adminPassword =
      requestedPassword ||
      `KS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const globalSub = await readSubscriptionDataAsync();
    const now = Date.now();
    const trialEndsAt = new Date(now + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString();

    const tenant: TenantRecord = {
      id: slug,
      slug,
      name: storeName,
      ownerName,
      ownerEmail,
      ownerPhone,
      adminPassword,
      plan: 'trial',
      planTier,
      trialEndsAt,
      subscriptionExpiresAt: trialEndsAt,
      monthlyFeeCFA: planTier === 'agence' ? (globalSub.agencyMonthlyFeeCFA || 15000) : (globalSub.monthlyFeeCFA || 5000),
      subscriptionDurationDays: globalSub.subscriptionDurationDays || 30,
      createdAt: new Date(now).toISOString(),
      paymentHistory: []
    };

    await saveTenantAsync(tenant);

    const preset = SITE_TEMPLATE_PRESETS[siteTemplate];

    // Initialiser les paramètres isolés de la nouvelle boutique avec les contenus pré-faits du modèle choisi
    await saveSettingsAsync(
      {
        ...DEFAULT_SETTINGS,
        storeName,
        siteTemplate,
        heroBadge: preset.heroBadge,
        heroTitle: preset.heroTitle,
        heroSubtitle: preset.heroSubtitle,
        heroCtaText: preset.heroCtaText,
        highlights: preset.highlights,
        clientFaqs: preset.clientFaqs,
        phone: ownerPhone,
        whatsappNumber: ownerPhone,
        paymentInstructions: {
          ...DEFAULT_SETTINGS.paymentInstructions,
          accounts: [
            {
              id: 'acc-1',
              operator: 'MTN Mobile Money Bénin',
              number: ownerPhone,
              holderName: storeName,
              badgeColor: 'bg-yellow-400 text-stone-900 border-yellow-500'
            }
          ]
        }
      },
      tenant.id
    );

    const response = NextResponse.json(
      {
        success: true,
        message: `Boutique "${storeName}" créée avec ${TRIAL_DAYS} jours d'essai gratuit !`,
        tenant: {
          id: tenant.id,
          slug: tenant.slug,
          name: tenant.name,
          adminPassword: tenant.adminPassword,
          trialEndsAt: tenant.trialEndsAt,
          monthlyFeeCFA: tenant.monthlyFeeCFA
        }
      },
      { status: 201 }
    );

    response.cookies.set(TENANT_COOKIE, tenant.slug, {
      path: '/',
      sameSite: 'lax'
    });
    return setSessionCookie(response, 'admin', adminPassword, tenant.id);
  } catch (error: any) {
    console.error('Erreur inscription SaaS:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Erreur lors de la création de la boutique' },
      { status: 500 }
    );
  }
}
