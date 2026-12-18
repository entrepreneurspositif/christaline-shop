import { NextRequest, NextResponse } from 'next/server';
import { joinGroupBuy } from '@/lib/groupBuyStorage';
import { notifyGroupBuyJoinTelegram } from '@/lib/telegram';
import { checkRateLimit, getClientIp, sanitizeString, isValidPhone } from '@/lib/security';
import { resolveCurrentTenantSlug } from '@/lib/tenantContext';

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`join-gb:${ip}`, 15, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Trop de requêtes. Veuillez patienter ${rate.retryAfterSec} secondes.` },
        { status: 429 }
      );
    }

    const { id } = await params;
    const body = await req.json();

    const clientName = sanitizeString(body?.clientName, 120);
    const whatsapp = sanitizeString(body?.whatsapp, 30);
    const city = sanitizeString(body?.city, 80);
    const quantity = Math.floor(Number(body?.quantity) || 0);

    if (!clientName || !whatsapp || !city || quantity < 1) {
      return NextResponse.json(
        {
          success: false,
          error: 'Veuillez renseigner votre nom, votre numéro WhatsApp, votre ville et une quantité valide (>= 1).'
        },
        { status: 400 }
      );
    }

    if (!isValidPhone(whatsapp)) {
      return NextResponse.json(
        { success: false, error: 'Numéro WhatsApp invalide (8 à 15 chiffres attendus).' },
        { status: 400 }
      );
    }

    if (quantity > 100) {
      return NextResponse.json(
        { success: false, error: 'Quantité maximale par réservation : 100 articles.' },
        { status: 400 }
      );
    }

    const tenantId = await resolveCurrentTenantSlug();
    const result = await joinGroupBuy(id, {
      clientName,
      whatsapp,
      city,
      quantity,
      variant: sanitizeString(body?.variant, 120),
      notes: sanitizeString(body?.notes, 400)
    }, tenantId);

    // Déclencher l'alerte Telegram pour la réservation de vente en groupe
    try {
      const url = new URL(req.url);
      const baseUrl = `${url.protocol}//${url.host}`;
      notifyGroupBuyJoinTelegram(result.groupBuy, result.participant, result.ticketId, baseUrl).catch(err => {
        console.error('Erreur alerte Telegram vente en groupe:', err);
      });
    } catch (e) {
      // Ignorer
    }

    // Ne pas exposer les données personnelles des autres participants dans la réponse publique
    const safeGroupBuy = {
      ...result.groupBuy,
      participants: (result.groupBuy.participants || []).map((p) => ({
        id: p.id,
        clientName: 'Client vérifié',
        whatsapp: '',
        city: '',
        quantity: p.quantity,
        variant: p.variant,
        reservedAt: p.reservedAt,
        ticketId: '',
        depositPaid: p.depositPaid
      }))
    };

    return NextResponse.json({
      success: true,
      message: 'Votre réservation a été enregistrée avec succès !',
      ticketId: result.ticketId,
      participant: result.participant,
      groupBuy: safeGroupBuy
    }, { status: 201 });
  } catch (error: any) {
    console.error('Erreur API POST /api/group-buys/[id]/join:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Erreur lors de la réservation' },
      { status: 500 }
    );
  }
}
