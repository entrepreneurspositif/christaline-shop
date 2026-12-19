import { NextResponse } from 'next/server';
import { AppSettings } from '@/lib/settings';
import { getSettingsAsync, saveSettingsAsync } from '@/lib/settingsServer';
import {
  getVerifiedSession,
  requireAdminSession,
  sanitizeSafeUrl,
  sanitizeString,
  isValidPixelId
} from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

import { DEFAULT_TENANT_ID, getTenantBySlugAsync } from '@/lib/tenantsServer';

export async function GET() {
  try {
    const tenantId = await resolveCurrentTenantSlug();
    const settings = await getSettingsAsync(tenantId);
    const session = await getVerifiedSession();
    const isPlatformRoot = tenantId === DEFAULT_TENANT_ID;
    const tenant = !isPlatformRoot ? await getTenantBySlugAsync(tenantId) : null;
    const maintenanceMode = Boolean(tenant?.maintenanceMode);

    // Ne jamais exposer les identifiants secrets Telegram aux visiteurs publics
    if (!session) {
      const publicSettings: AppSettings = {
        ...settings,
        telegram: {
          ...settings.telegram,
          botToken: '',
          chatId: ''
        }
      };
      return NextResponse.json({
        success: true,
        settings: publicSettings,
        isPlatformRoot,
        tenantSlug: tenantId,
        maintenanceMode
      });
    }

    return NextResponse.json({
      success: true,
      settings,
      isPlatformRoot,
      tenantSlug: tenantId,
      maintenanceMode
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ success: false, error: 'Erreur paramètres' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const body = await request.json() as Partial<AppSettings>;
    const current = await getSettingsAsync(tenantId);

    // Valider les pixels marketing contre toute injection
    const fbPixelId = sanitizeString(body.marketing?.facebookPixel?.pixelId ?? current.marketing?.facebookPixel?.pixelId, 64);
    const ttPixelId = sanitizeString(body.marketing?.tiktokPixel?.pixelId ?? current.marketing?.tiktokPixel?.pixelId, 64);
    const gaId = sanitizeString(body.marketing?.googleAnalytics?.measurementId ?? current.marketing?.googleAnalytics?.measurementId, 64);

    if (body.marketing?.facebookPixel?.enabled && fbPixelId && !isValidPixelId(fbPixelId)) {
      return NextResponse.json({ success: false, error: 'ID Facebook Pixel invalide.' }, { status: 400 });
    }
    if (body.marketing?.tiktokPixel?.enabled && ttPixelId && !isValidPixelId(ttPixelId)) {
      return NextResponse.json({ success: false, error: 'ID TikTok Pixel invalide.' }, { status: 400 });
    }
    if (body.marketing?.googleAnalytics?.enabled && gaId && !isValidPixelId(gaId)) {
      return NextResponse.json({ success: false, error: 'ID Google Analytics invalide.' }, { status: 400 });
    }

    const flyerUrl = body.homepageFlyerUrl !== undefined
      ? (sanitizeSafeUrl(body.homepageFlyerUrl, true) || current.homepageFlyerUrl)
      : current.homepageFlyerUrl;

    const updated: AppSettings = {
      ...current,
      ...body,
      storeName: body.storeName !== undefined ? sanitizeString(body.storeName, 100) : current.storeName,
      phone: body.phone !== undefined ? sanitizeString(body.phone, 30) : current.phone,
      whatsappNumber: body.whatsappNumber !== undefined ? sanitizeString(body.whatsappNumber, 30) : current.whatsappNumber,
      whatsappGroupLink: body.whatsappGroupLink !== undefined ? sanitizeSafeUrl(body.whatsappGroupLink) : current.whatsappGroupLink,
      homepageFlyerUrl: flyerUrl,
      pricingConfig: body.pricingConfig || current.pricingConfig,
      paymentInstructions: {
        ...current.paymentInstructions,
        ...(body.paymentInstructions || {})
      },
      telegram: {
        ...current.telegram,
        ...(body.telegram || {})
      },
      marketing: {
        facebookPixel: {
          ...current.marketing?.facebookPixel,
          ...(body.marketing?.facebookPixel || {}),
          pixelId: fbPixelId
        },
        tiktokPixel: {
          ...current.marketing?.tiktokPixel,
          ...(body.marketing?.tiktokPixel || {}),
          pixelId: ttPixelId
        },
        googleAnalytics: {
          ...current.marketing?.googleAnalytics,
          ...(body.marketing?.googleAnalytics || {}),
          measurementId: gaId
        }
      }
    };
    await saveSettingsAsync(updated, tenantId);
    return NextResponse.json({ success: true, settings: updated });
  } catch (error) {
    console.error('Error saving settings:', error);
    return NextResponse.json({ success: false, error: 'Erreur sauvegarde paramètres' }, { status: 500 });
  }
}
