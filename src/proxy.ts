import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { extractSubdomainFromHost, TENANT_COOKIE, TENANT_HEADER } from '@/lib/tenantContext';
import { DEFAULT_TENANT_ID, normalizeSlug } from '@/lib/tenantsServer';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Ignorer les assets statiques et fichiers Next internes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/images/') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.png' ||
    pathname === '/icon.svg' ||
    pathname === '/apple-touch-icon.png' ||
    pathname === '/icon-192.png'
  ) {
    return NextResponse.next();
  }

  const host = request.headers.get('host');
  const subdomain = extractSubdomainFromHost(host);

  // 1. Cas sous-domaine personnalisé : ex. maboutique.votredomaine.com ou maboutique.localhost:3002
  if (subdomain) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(TENANT_HEADER, subdomain);

    const response = NextResponse.next({
      request: { headers: requestHeaders }
    });
    response.cookies.set(TENANT_COOKIE, subdomain, {
      path: '/',
      sameSite: 'lax'
    });
    return response;
  }

  // 2. Cas fallback URL : /s/[slug] ou /s/[slug]/...
  if (pathname === '/s' || pathname.startsWith('/s/')) {
    const segments = pathname.split('/').filter(Boolean); // ['s', '<slug>', ...rest]
    const rawSlug = segments[1];
    if (rawSlug) {
      const slug = normalizeSlug(rawSlug) || DEFAULT_TENANT_ID;
      const restPath = '/' + segments.slice(2).join('/');
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = restPath === '/' ? '/' : restPath;

      const requestHeaders = new Headers(request.headers);
      requestHeaders.set(TENANT_HEADER, slug);

      const response = NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders }
      });
      response.cookies.set(TENANT_COOKIE, slug, {
        path: '/',
        sameSite: 'lax'
      });
      return response;
    }
  }

  // 3. Domaine principal : si c'est une requête API, laisser le cookie cs_tenant guider (ex: depuis /s/[slug])
  if (pathname.startsWith('/api/')) {
    const existingCookie = request.cookies.get(TENANT_COOKIE)?.value;
    const tenantSlug = existingCookie ? (normalizeSlug(existingCookie) || DEFAULT_TENANT_ID) : DEFAULT_TENANT_ID;
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(TENANT_HEADER, tenantSlug);
    return NextResponse.next({
      request: { headers: requestHeaders }
    });
  }

  // 4. Pages partagées sur le domaine principal : préserver le cookie cs_tenant s'il pointe déjà vers un espace marchand
  const preserveTenantOnPath =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/ventes-groupees') ||
    pathname.startsWith('/suivi') ||
    pathname.startsWith('/ticket');
  const existingCookie = request.cookies.get(TENANT_COOKIE)?.value;
  const resolvedSlug =
    preserveTenantOnPath && existingCookie
      ? (normalizeSlug(existingCookie) || DEFAULT_TENANT_ID)
      : DEFAULT_TENANT_ID;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(TENANT_HEADER, resolvedSlug);

  const response = NextResponse.next({
    request: { headers: requestHeaders }
  });
  response.cookies.set(TENANT_COOKIE, resolvedSlug, {
    path: '/',
    sameSite: 'lax'
  });
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
