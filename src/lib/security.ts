import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { readSubscriptionDataAsync } from './subscriptionServer';
import { computeTenantStatus, DEFAULT_TENANT_ID, getTenantBySlugAsync } from './tenantsServer';
import { resolveCurrentTenantSlug } from './tenantContext';

export const SESSION_COOKIE_NAME = 'cs_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 jours

function getSessionSecret(): string {
  return (
    process.env.AUTH_SECRET ||
    process.env.SUPER_ADMIN_PASSWORD ||
    'christaline-shop-hmac-secret-2026-benin'
  );
}

function hashPrefix(value: string): string {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex').slice(0, 16);
}

/**
 * Comparaison timing-safe de deux chaînes pour éviter les timing attacks
 */
export function safeCompare(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Effectuer tout de même une comparaison fictive pour garder un temps constant
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

interface SessionPayload {
  role: 'admin' | 'super-admin';
  exp: number;
  pwHash: string;
  tenantId?: string;
}

export function createSessionToken(
  role: 'admin' | 'super-admin',
  passwordUsed: string,
  tenantId = DEFAULT_TENANT_ID
): string {
  const payload: SessionPayload = {
    role,
    exp: Date.now() + SESSION_TTL_MS,
    pwHash: hashPrefix(passwordUsed),
    tenantId
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function setSessionCookie(
  response: NextResponse,
  role: 'admin' | 'super-admin',
  passwordUsed: string,
  tenantId = DEFAULT_TENANT_ID
): NextResponse {
  const token = createSessionToken(role, passwordUsed, tenantId);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(SESSION_TTL_MS / 1000)
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
  return response;
}

/**
 * Vérifie le cookie de session signé côté serveur et valide qu'il n'est ni expiré ni révoqué
 */
export async function getVerifiedSession(): Promise<{ role: 'admin' | 'super-admin'; tenantId: string } | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token || !token.includes('.')) return null;

    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    if (!safeCompare(sig, expectedSig)) return null;

    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded || !decoded.role || !decoded.exp || Date.now() > decoded.exp) {
      return null;
    }

    const subData = await readSubscriptionDataAsync();
    const currentTenantSlug = await resolveCurrentTenantSlug();

    if (decoded.role === 'super-admin') {
      if (!safeCompare(decoded.pwHash, hashPrefix(subData.superAdminPassword))) {
        return null;
      }
      return { role: 'super-admin', tenantId: currentTenantSlug };
    }

    if (decoded.role === 'admin') {
      const tokenTenant = decoded.tenantId || DEFAULT_TENANT_ID;
      if (tokenTenant !== currentTenantSlug) {
        return null;
      }
      const tenant = await getTenantBySlugAsync(currentTenantSlug);
      if (!tenant) return null;
      const status = computeTenantStatus(tenant);
      if (status.isExpired || status.isSuspended) {
        return null;
      }
      if (!safeCompare(decoded.pwHash, hashPrefix(tenant.adminPassword))) {
        return null;
      }
      return { role: 'admin', tenantId: tenant.id };
    }

    return null;
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<
  { session: { role: 'admin' | 'super-admin'; tenantId: string }; errorResponse?: never } |
  { session?: never; errorResponse: NextResponse }
> {
  const session = await getVerifiedSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: 'Non autorisé. Veuillez vous connecter à l\'espace administrateur.' },
        { status: 401 }
      )
    };
  }
  return { session };
}

// ============================================================================
// RATE LIMITER EN MÉMOIRE (PROTECTION BRUTE-FORCE & ANTI-SPAM)
// ============================================================================
declare global {
  // eslint-disable-next-line no-var
  var __cs_rate_limits: Map<string, { count: number; resetAt: number }> | undefined;
}

function getRateMap(): Map<string, { count: number; resetAt: number }> {
  if (!globalThis.__cs_rate_limits) {
    globalThis.__cs_rate_limits = new Map();
  }
  return globalThis.__cs_rate_limits;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSec?: number } {
  const map = getRateMap();
  const now = Date.now();

  // Nettoyage léger si trop d'entrées
  if (map.size > 5000) {
    for (const [k, v] of map.entries()) {
      if (now > v.resetAt) map.delete(k);
    }
  }

  const entry = map.get(key);
  if (!entry || now > entry.resetAt) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
    };
  }

  entry.count += 1;
  return { allowed: true };
}

// ============================================================================
// VALIDATION & ASSAINISSEMENT DES CHAMPS
// ============================================================================

export function sanitizeString(val: unknown, maxLength = 500): string {
  if (typeof val !== 'string') return '';
  // Supprimer les octets nuls et caractères de contrôle dangereux (conserver \n \r \t)
  return val
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidHttpUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function sanitizeSafeUrl(url: unknown, allowRelative = false): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return isValidHttpUrl(trimmed) ? trimmed : '';
}

export function isValidPhone(phone: string): boolean {
  if (typeof phone !== 'string') return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function isValidPixelId(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  return /^[a-zA-Z0-9_-]{3,64}$/.test(id.trim());
}

export function sanitizePositiveNumber(val: unknown, fallback = 0, max = 100_000_000): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.min(num, max);
}

export function escapeHtml(text: unknown): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
