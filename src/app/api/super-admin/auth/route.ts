import { NextResponse } from 'next/server';
import { readSubscriptionDataAsync } from '@/lib/subscriptionServer';
import { checkRateLimit, getClientIp, safeCompare, setSessionCookie } from '@/lib/security';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`super-admin-auth:${ip}`, 8, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives. Veuillez patienter ${rate.retryAfterSec} secondes.`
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
    const data = await readSubscriptionDataAsync();

    // Bloquer formellement le mot de passe Admin de la boutique sur le Super Admin
    if (safeCompare(cleanPassword, data.activeAdminPassword)) {
      return NextResponse.json({
        success: false,
        error: "Accès refusé : Ce mot de passe est un accès Administrateur boutique (/admin). L'administrateur n'a pas l'autorisation d'accéder au tableau de bord Super Admin."
      }, { status: 403 });
    }

    if (safeCompare(cleanPassword, data.superAdminPassword)) {
      const response = NextResponse.json({
        success: true,
        message: 'Authentification Super Admin réussie'
      });
      return setSessionCookie(response, 'super-admin', cleanPassword);
    }

    return NextResponse.json({
      success: false,
      error: 'Mot de passe Super Admin incorrect'
    }, { status: 401 });
  } catch (error) {
    console.error('Erreur super admin auth:', error);
    return NextResponse.json({ success: false, error: 'Erreur serveur' }, { status: 500 });
  }
}
