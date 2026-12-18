import { NextResponse } from 'next/server';
import { getAllTickets, createNewTicket, CreateTicketPayload } from '@/lib/storage';
import { notifyNewTicketTelegram } from '@/lib/telegram';
import {
  requireAdminSession,
  checkRateLimit,
  getClientIp,
  sanitizeString,
  isValidHttpUrl,
  isValidPhone,
  sanitizePositiveNumber
} from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession();
    if (auth.errorResponse) return auth.errorResponse;
    const tenantId = await resolveCurrentTenantSlug();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let tickets = await getAllTickets(tenantId);

    if (status && status !== 'all') {
      tickets = tickets.filter(t => t.quote.status === status);
    }

    if (search) {
      const q = search.toLowerCase().trim();
      tickets = tickets.filter(t => 
        t.id.toLowerCase().includes(q) ||
        t.client.name.toLowerCase().includes(q) ||
        t.client.phone.includes(q) ||
        t.client.city.toLowerCase().includes(q) ||
        t.items.some(item => item.name.toLowerCase().includes(q) || item.platform.toLowerCase().includes(q))
      );
    }

    return NextResponse.json({ success: true, tickets });
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return NextResponse.json({ success: false, error: 'Erreur lors de la récupération des tickets' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`create-ticket:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Trop de requêtes. Veuillez patienter ${rate.retryAfterSec} secondes.` },
        { status: 429 }
      );
    }

    const rawBody = await request.json() as CreateTicketPayload;

    const clientName = sanitizeString(rawBody?.client?.name, 120);
    const clientPhone = sanitizeString(rawBody?.client?.phone, 30);
    const clientWhatsapp = sanitizeString(rawBody?.client?.whatsapp || clientPhone, 30);
    const clientCity = sanitizeString(rawBody?.client?.city || 'Cotonou', 80);
    const clientAddress = sanitizeString(rawBody?.client?.address, 250);
    const clientNotes = sanitizeString(rawBody?.client?.notes, 500);

    if (!clientName || !clientPhone) {
      return NextResponse.json(
        { success: false, error: 'Le nom et le numéro de téléphone sont requis.' },
        { status: 400 }
      );
    }

    if (!isValidPhone(clientPhone)) {
      return NextResponse.json(
        { success: false, error: 'Le numéro de téléphone saisi est invalide (8 à 15 chiffres attendus).' },
        { status: 400 }
      );
    }

    if (!rawBody.items || !Array.isArray(rawBody.items) || rawBody.items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Veuillez ajouter au moins un produit avec son lien.' },
        { status: 400 }
      );
    }

    if (rawBody.items.length > 30) {
      return NextResponse.json(
        { success: false, error: 'Maximum 30 articles par ticket.' },
        { status: 400 }
      );
    }

    const sanitizedItems: CreateTicketPayload['items'] = [];
    for (let i = 0; i < rawBody.items.length; i++) {
      const item = rawBody.items[i];
      const rawUrl = sanitizeString(item?.url, 2000);
      if (!rawUrl || !isValidHttpUrl(rawUrl)) {
        return NextResponse.json(
          { success: false, error: `L'article #${i + 1} doit comporter un lien HTTP/HTTPS valide (ex: https://...).` },
          { status: 400 }
        );
      }

      const qty = Math.max(1, Math.min(500, Math.floor(sanitizePositiveNumber(item?.quantity, 1, 500)) || 1));
      const platform = sanitizeString(item?.platform || 'shein', 40).toLowerCase() || 'shein';

      sanitizedItems.push({
        platform,
        url: rawUrl,
        name: sanitizeString(item?.name, 200) || `Article ${platform.toUpperCase()}`,
        variant: sanitizeString(item?.variant, 120),
        quantity: qty,
        originalPrice: item?.originalPrice !== undefined && item?.originalPrice !== null
          ? sanitizePositiveNumber(item.originalPrice, 0, 100_000_000)
          : undefined,
        originalCurrency: sanitizeString(item?.originalCurrency || 'EUR', 10),
        notes: sanitizeString(item?.notes, 300)
      });
    }

    const sanitizedPayload: CreateTicketPayload = {
      shippingMode: rawBody.shippingMode === 'sea' ? 'sea' : 'air',
      client: {
        name: clientName,
        phone: clientPhone,
        whatsapp: clientWhatsapp,
        city: clientCity,
        address: clientAddress,
        notes: clientNotes
      },
      items: sanitizedItems
    };

    const tenantId = await resolveCurrentTenantSlug();
    const created = await createNewTicket(sanitizedPayload, tenantId);

    // Déclencher l'alerte Telegram en arrière-plan sans bloquer la réponse HTTP
    try {
      const url = new URL(request.url);
      const baseUrl = `${url.protocol}//${url.host}`;
      notifyNewTicketTelegram(created, baseUrl).catch(err => {
        console.error('Erreur notification Telegram ticket:', err);
      });
    } catch (e) {
      // Ignorer
    }

    return NextResponse.json({ success: true, ticket: created }, { status: 201 });
  } catch (error) {
    console.error('Error creating ticket:', error);
    return NextResponse.json({ success: false, error: 'Erreur lors de la création du ticket' }, { status: 500 });
  }
}
