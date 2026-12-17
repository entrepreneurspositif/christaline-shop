import { NextResponse } from 'next/server';
import { verifyAdminLoginAsync } from '@/lib/subscriptionServer';
import { checkRateLimit, getClientIp, setSessionCookie } from '@/lib/security';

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
    const result = await verifyAdminLoginAsync(cleanPassword);

    if (!result.success) {
      return NextResponse.json(result, { status: result.expired ? 403 : 401 });
    }

    const response = NextResponse.json(result);
    return setSessionCookie(
      response,
      result.isSuperAdmin ? 'super-admin' : 'admin',
      cleanPassword
    );
  } catch (error) {
    console.error('Erreur API admin-login:', error);
    return NextResponse.json({ success: false, error: 'Erreur vérification mot de passe' }, { status: 500 });
  }
}
