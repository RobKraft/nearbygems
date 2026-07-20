import { cities, defaultCity, getCityBySubdomain, type City } from '../config/cities';

/**
 * Resolves which city a request is for based on its Host header, e.g.
 * "leessummit.nearbygem.com" -> the lee-summit city. Falls back to the default
 * city for the apex domain, localhost, Netlify preview URLs, or any host that
 * doesn't match a registered subdomain, so the MVP works before wildcard DNS
 * for *.nearbygem.com is configured.
 */
export function resolveCityFromHost(host: string | null | undefined): City {
  if (!host) return defaultCity;
  const hostname = host.split(':')[0];
  const subdomain = hostname.split('.')[0];
  return getCityBySubdomain(subdomain) ?? defaultCity;
}

export { cities, defaultCity };
