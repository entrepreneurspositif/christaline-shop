import { NextResponse } from 'next/server';
import { recordAnalyticsEvent, TrackingEventType } from '@/lib/analytics';
import { checkRateLimit, getClientIp, sanitizeString } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

const ALLOWED_TYPES: TrackingEventType[] = [
  'page_view',
  'view_content',
  'initiate_checkout',
  'lead_quote',
  'group_buy_joined',
  'whatsapp_click',
  'phone_click'
];

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`track:${ip}`, 120, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ success: false, error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await request.json();
    const type = sanitizeString(body?.type, 40) as TrackingEventType;
    const path = sanitizeString(body?.path, 200);

    if (!type || !path || !ALLOWED_TYPES.includes(type)) {
      return NextResponse.json({ success: false, error: 'Type ou path invalide' }, { status: 400 });
    }

    const tenantId = await resolveCurrentTenantSlug();
    const event = recordAnalyticsEvent({
      type,
      path,
      referrer: sanitizeString(body?.referrer, 300),
      utmSource: sanitizeString(body?.utmSource, 80),
      utmMedium: sanitizeString(body?.utmMedium, 80),
      utmCampaign: sanitizeString(body?.utmCampaign, 120),
      utmContent: sanitizeString(body?.utmContent, 120),
      utmTerm: sanitizeString(body?.utmTerm, 120),
      metadata: body?.metadata && typeof body.metadata === 'object' ? body.metadata : undefined,
      deviceType: ['mobile', 'desktop', 'tablet'].includes(body?.deviceType) ? body.deviceType : undefined,
      sessionId: sanitizeString(body?.sessionId, 80)
    }, tenantId);

    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error('Erreur API track:', error);
    return NextResponse.json({ success: false, error: 'Erreur enregistrement tracking' }, { status: 500 });
  }
}
