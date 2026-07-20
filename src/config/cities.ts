export interface City {
  /** Matches the content folder name under src/content/places/<slug> and events/<slug>. */
  slug: string;
  name: string;
  state: string;
  /** Subdomain this city resolves on, e.g. "leessummit" for leessummit.nearbygem.com. */
  subdomain: string;
  /** Fallback map center used when geolocation is denied/unavailable. */
  center: { lat: number; lng: number };
  /** Reasonable default zoom for the city's geographic extent. */
  defaultZoom: number;
}

export const cities: City[] = [
  {
    slug: 'lee-summit',
    name: "Lee's Summit",
    state: 'MO',
    subdomain: 'leessummit',
    center: { lat: 38.9108, lng: -94.3822 },
    defaultZoom: 12,
  },
];

export const defaultCity = cities[0];

export function getCityBySlug(slug: string): City | undefined {
  return cities.find((c) => c.slug === slug);
}

export function getCityBySubdomain(subdomain: string): City | undefined {
  return cities.find((c) => c.subdomain === subdomain);
}
