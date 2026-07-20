import { distanceMiles, type LatLng } from './geo';

export interface FilterablePlace {
  slug: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  lat: number;
  lng: number;
  status: 'open' | 'closed';
  openedDate?: string | Date;
  closedDate?: string | Date;
}

export interface PlaceFilters {
  category?: string; // 'all' or omitted = no category filter
  search?: string;
  showClosed?: boolean;
  openedWithinLastYear?: boolean;
  radius?: { center: LatLng; miles: number };
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function matchesCategory(place: FilterablePlace, category?: string): boolean {
  if (!category || category === 'all') return true;
  return place.category === category;
}

export function matchesSearch(place: FilterablePlace, search?: string): boolean {
  if (!search || !search.trim()) return true;
  const q = search.trim().toLowerCase();
  return (
    place.name.toLowerCase().includes(q) ||
    place.description.toLowerCase().includes(q) ||
    place.tags.some((t) => t.toLowerCase().includes(q))
  );
}

export function matchesClosedVisibility(place: FilterablePlace, showClosed = false): boolean {
  if (place.status === 'closed' && !showClosed) return false;
  return true;
}

/** True if `date` falls within the 365 days before `now` (inclusive), and not in the future. */
export function isWithinLastYear(date: string | Date | undefined, now: Date = new Date()): boolean {
  if (!date) return false;
  const d = new Date(date);
  if (d.getTime() > now.getTime()) return false;
  const ageDays = (now.getTime() - d.getTime()) / MS_PER_DAY;
  return ageDays <= 365;
}

export function matchesOpenedWithinLastYear(
  place: FilterablePlace,
  enabled: boolean,
  now: Date = new Date(),
): boolean {
  if (!enabled) return true;
  return isWithinLastYear(place.openedDate, now);
}

export function matchesRadius(
  place: FilterablePlace,
  radius?: { center: LatLng; miles: number },
): boolean {
  if (!radius) return true;
  return distanceMiles({ lat: place.lat, lng: place.lng }, radius.center) <= radius.miles;
}

/** Applies every active filter as an AND. */
export function filterPlaces(places: FilterablePlace[], filters: PlaceFilters): FilterablePlace[] {
  return places.filter(
    (p) =>
      matchesCategory(p, filters.category) &&
      matchesSearch(p, filters.search) &&
      matchesClosedVisibility(p, filters.showClosed) &&
      matchesOpenedWithinLastYear(p, !!filters.openedWithinLastYear) &&
      matchesRadius(p, filters.radius),
  );
}
