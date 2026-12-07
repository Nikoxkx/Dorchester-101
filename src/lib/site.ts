/**
 * Site-wide constants that have to be identical in the metadata, the sitemap,
 * the robots file and the service worker. One place, no drift.
 */

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL in deployment; defaults to production domain. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://dorchester-101.vercel.app';

/** Stable, canonical deep link for a resource poster; IDs are safely URL-encoded. */
export function resourceUrl(placeId: string): string {
  const url = new URL('/resources', SITE_URL);
  url.searchParams.set('place', placeId);
  return url.toString();
}

export const SITE_NAME = 'DOR101';
/**
 * Injected from package.json by next.config.ts (`env.NEXT_PUBLIC_APP_VERSION`),
 * so the version shown in the UI, the version /api/health reports and the
 * version in the packaged exe filename cannot drift apart. The literal below is
 * only reached outside a Next build — the unit tests, which load this module
 * directly.
 */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '4.0.0';

/**
 * Contact. A project that tells people where to go for help should publish a
 * human address of its own, so this is read
 * from the environment rather than invented in code: an address made up at
 * build time is a mailbox someone else owns. With no address configured the UI
 * routes people to the public issue tracker instead of showing a dead form.
 */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '';
export const REPO_URL = 'https://github.com/Nikoxkx/Dorchester-101';
export const CONTACT_FALLBACK_URL = process.env.NEXT_PUBLIC_CONTACT_URL ?? `${REPO_URL}/issues/new`;
export const hasEmailContact = CONTACT_EMAIL.trim().length > 0;
export const SITE_FULL_NAME = 'Dorchester 101';

/**
 * Who this site belongs to. A resource that tells tenants what their rights
 * are should say who stands behind it, and a collective noun that nobody
 * answers for is worse than no name at all. Read from here so the page
 * metadata, the JSON-LD, the API description and the About page cannot
 * disagree about it.
 */
export const AUTHOR_NAME = 'Yeisbel';
export const AUTHOR_URL = 'https://github.com/Nikoxkx';

/**
 * Operator / legal disclosure details. Read from environment when set so an
 * individual maintainer or future legal entity does not publish invented
 * contact details or expose a home address accidentally.
 */
export const LEGAL_ENTITY_NAME = (process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME ?? '').trim() || AUTHOR_NAME;
export const LEGAL_MAILING_ADDRESS = (process.env.NEXT_PUBLIC_MAILING_ADDRESS ?? '').trim();
export const hasMailingAddress = LEGAL_MAILING_ADDRESS.length > 0;
export const LEGAL_LAST_UPDATED_ISO = '2026-12-07';

/** Pages that should exist in the sitemap. `noindex` pages are absent by design. */
export const PUBLIC_ROUTES = [
  '/',
  '/about',
  '/affordable-housing',
  '/faq',
  '/food',
  '/map',
  '/market-trends',
  '/neighborhood',
  '/news',
  '/projects',
  '/resources',
  '/tools',
  '/directory',
  '/weather',
  '/winter-clothing',
  '/settings',
  '/privacy',
  '/terms',
  '/cookies',
  '/refund',
] as const;

/** The neighbourhood the whole project is about, for JSON-LD `areaServed`. */
export const AREA_SERVED = {
  name: 'Dorchester, Boston',
  alternateName: 'Dorchester',
  containedInPlace: 'Suffolk County, Massachusetts',
  geo: { latitude: 42.3105, longitude: -71.063 },
} as const;
