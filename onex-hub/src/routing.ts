/**
 * Hub routing.
 *
 * Two modes, chosen per environment in runtime-config.js (`routeMode`):
 *
 * - `path` (/associate-communications): the target for production. It needs a host that
 *   returns index.html for app paths: the Vite dev server locally, or the HTTPS load
 *   balancer URL map rewrite in GCP (solution design B3, AQ-009).
 * - `hash` (#/associate-communications): for any host that serves files only and cannot
 *   rewrite, such as https://storage.googleapis.com/<bucket>/.../index.html. The browser
 *   never sends the hash to the server, so refresh and deep links always load index.html.
 */

export type RouteMode = 'path' | 'hash';

export type RouteLocation = Pick<Location, 'pathname' | 'hash' | 'hostname'>;

/**
 * Cloud Storage hosts that serve objects only. Their first path segment is the bucket name,
 * so a path route such as /associate-communications is read as a bucket and a refresh
 * fails with NoSuchBucket. Path mode can never work here.
 */
const FILE_ONLY_HOSTS = new Set(['storage.googleapis.com', 'storage.cloud.google.com']);

export function isFileOnlyHost(hostname: string): boolean {
  return FILE_ONLY_HOSTS.has(hostname) || hostname.endsWith('.storage.googleapis.com');
}

/**
 * Hash mode is forced on Cloud Storage hosts, whatever the config says. Elsewhere the
 * configured mode is used, defaulting to path.
 */
export function resolveRouteMode(configured: RouteMode | undefined, location: RouteLocation): RouteMode {
  if (isFileOnlyHost(location.hostname)) {
    if (configured === 'path') {
      console.warn(`[1X Hub] routeMode 'path' cannot work on ${location.hostname} (refresh would fail with NoSuchBucket); using 'hash'.`);
    }
    return 'hash';
  }
  return configured === 'hash' ? 'hash' : 'path';
}

/** The app route of the current URL, without query string, e.g. `/transaction-history/details`. */
export function currentRoute(mode: RouteMode, location: RouteLocation): string {
  if (mode === 'path') return location.pathname || '/';
  const route = location.hash.replace(/^#/, '').split('?')[0];
  return route.startsWith('/') ? route : `/${route}`;
}

export function isAppRoute(route: string, appId: string): boolean {
  return route === `/${appId}` || route.startsWith(`/${appId}/`);
}

/** The URL to give to single-spa's navigateToUrl for an app route such as `/transaction-history`. */
export function routeUrl(mode: RouteMode, route: string): string {
  const normalized = route.startsWith('/') ? route : `/${route}`;
  return mode === 'hash' ? `#${normalized}` : normalized;
}

export function activeAppId(appIds: readonly string[], mode: RouteMode, location: RouteLocation): string | undefined {
  const route = currentRoute(mode, location);
  return appIds.find((id) => isAppRoute(route, id));
}

/**
 * Builds a single-spa activity function. single-spa passes a URL-like object, which has
 * the same `pathname` and `hash` fields as `window.location`.
 */
export function appActivity(appId: string, mode: RouteMode) {
  return (location: RouteLocation) => isAppRoute(currentRoute(mode, location), appId);
}
