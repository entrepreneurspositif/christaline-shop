import { headers, cookies } from 'next/headers';
import { DEFAULT_TENANT_ID, getTenantBySlugAsync, normalizeSlug, TenantRecord } from './tenantsServer';

export const TENANT_HEADER = 'x-tenant-slug';
export const TENANT_COOKIE = 'cs_tenant';

/**
 * Extrait un sous-domaine boutique depuis l'en-tête Host
 * Exemples :
 * - glam.localhost:3002 -> "glam"
 * - glam.christalineshop.com -> "glam"
 * - christaline-shop.vercel.app -> null (domaine principal plateforme)
 * - localhost:3002 -> null
 */
export function extractSubdomainFromHost(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const host = hostHeader.split(':')[0].toLowerCase().trim();
  if (!host || /^\d+\.\d+\.\d+\.\d+$/.test(host)) return null;

  // Sous-domaine local : <slug>.localhost
  if (host.endsWith('.localhost')) {
    const sub = host.slice(0, -'.localhost'.length);
    if (sub && !sub.includes('.') && sub !== 'www') {
      return normalizeSlug(sub);
    }
    return null;
  }

  // Ignorer les domaines vercel.app par défaut (plateforme)
  if (host === 'christaline-shop.vercel.app' || host.endsWith('.vercel.app')) {
    return null;
  }

  // Domaine personnalisé : <slug>.<domain>.<tld>
  const parts = host.split('.');
  if (parts.length >= 3) {
    const sub = parts[0];
    if (sub && sub !== 'www' && sub !== 'app') {
      return normalizeSlug(sub);
    }
  }

  return null;
}

/**
 * Résout le tenantId courant côté serveur (API Routes & Server Components)
 */
export async function resolveCurrentTenantSlug(): Promise<string> {
  try {
    const hdrs = await headers();
    const fromHeader = hdrs.get(TENANT_HEADER);
    if (fromHeader) return normalizeSlug(fromHeader) || DEFAULT_TENANT_ID;

    const fromHost = extractSubdomainFromHost(hdrs.get('host'));
    if (fromHost) return fromHost;

    const cookieStore = await cookies();
    const fromCookie = cookieStore.get(TENANT_COOKIE)?.value;
    if (fromCookie) return normalizeSlug(fromCookie) || DEFAULT_TENANT_ID;
  } catch {
    // Contexte hors requête
  }
  return DEFAULT_TENANT_ID;
}

export async function resolveCurrentTenant(): Promise<TenantRecord | null> {
  const slug = await resolveCurrentTenantSlug();
  return await getTenantBySlugAsync(slug);
}
