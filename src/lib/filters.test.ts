import { describe, expect, it } from 'vitest';
import {
  filterPlaces,
  isWithinLastYear,
  matchesCategory,
  matchesClosedVisibility,
  matchesOpenedWithinLastYear,
  matchesRadius,
  matchesSearch,
  type FilterablePlace,
} from './filters';

const now = new Date('2026-07-12T00:00:00Z');

function place(overrides: Partial<FilterablePlace> = {}): FilterablePlace {
  return {
    slug: 'test-place',
    name: 'Legacy Park',
    description: 'A big park with trails',
    category: 'park',
    tags: ['outdoors', 'free'],
    lat: 38.9247,
    lng: -94.3986,
    status: 'open',
    ...overrides,
  };
}

describe('matchesCategory', () => {
  it('matches when category equal', () => {
    expect(matchesCategory(place({ category: 'park' }), 'park')).toBe(true);
  });
  it('does not match a different category', () => {
    expect(matchesCategory(place({ category: 'park' }), 'restaurant')).toBe(false);
  });
  it('passes everything when category is "all" or omitted', () => {
    expect(matchesCategory(place(), 'all')).toBe(true);
    expect(matchesCategory(place(), undefined)).toBe(true);
  });
});

describe('matchesSearch', () => {
  it('matches on name, description, or tags case-insensitively', () => {
    expect(matchesSearch(place({ name: 'Legacy Park' }), 'legacy')).toBe(true);
    expect(matchesSearch(place({ description: 'A big park with trails' }), 'TRAILS')).toBe(true);
    expect(matchesSearch(place({ tags: ['unusual'] }), 'unusual')).toBe(true);
  });
  it('does not match unrelated text', () => {
    expect(matchesSearch(place(), 'airport')).toBe(false);
  });
  it('passes everything when search is empty', () => {
    expect(matchesSearch(place(), '')).toBe(true);
    expect(matchesSearch(place(), undefined)).toBe(true);
  });
});

describe('matchesClosedVisibility', () => {
  it('hides closed places by default', () => {
    expect(matchesClosedVisibility(place({ status: 'closed' }))).toBe(false);
  });
  it('shows closed places when showClosed is true', () => {
    expect(matchesClosedVisibility(place({ status: 'closed' }), true)).toBe(true);
  });
  it('always shows open places', () => {
    expect(matchesClosedVisibility(place({ status: 'open' }), false)).toBe(true);
  });
});

describe('isWithinLastYear', () => {
  it('is false for undefined', () => {
    expect(isWithinLastYear(undefined, now)).toBe(false);
  });
  it('is true for a date within the last 365 days', () => {
    expect(isWithinLastYear('2026-03-01', now)).toBe(true);
  });
  it('is false for a date more than a year ago', () => {
    expect(isWithinLastYear('2024-01-01', now)).toBe(false);
  });
  it('is false for a future date', () => {
    expect(isWithinLastYear('2026-12-01', now)).toBe(false);
  });
});

describe('matchesOpenedWithinLastYear', () => {
  it('passes everything when the filter is disabled', () => {
    expect(matchesOpenedWithinLastYear(place(), false, now)).toBe(true);
  });
  it('excludes places with no openedDate when enabled', () => {
    expect(matchesOpenedWithinLastYear(place({ openedDate: undefined }), true, now)).toBe(false);
  });
  it('includes a place opened within the last 365 days', () => {
    expect(matchesOpenedWithinLastYear(place({ openedDate: '2026-03-01' }), true, now)).toBe(true);
  });
  it('excludes a place opened more than a year ago', () => {
    expect(matchesOpenedWithinLastYear(place({ openedDate: '2024-01-01' }), true, now)).toBe(false);
  });
  it('excludes a place with a future openedDate', () => {
    expect(matchesOpenedWithinLastYear(place({ openedDate: '2026-12-01' }), true, now)).toBe(false);
  });
});

describe('matchesRadius', () => {
  const center = { lat: 38.9108, lng: -94.3822 };

  it('passes everything when no radius filter is given', () => {
    expect(matchesRadius(place({ lat: 39.5, lng: -95.0 }))).toBe(true);
  });
  it('includes places within the radius', () => {
    expect(matchesRadius(place({ lat: 38.92, lng: -94.39 }), { center, miles: 5 })).toBe(true);
  });
  it('excludes places outside the radius', () => {
    expect(matchesRadius(place({ lat: 39.0997, lng: -94.5786 }), { center, miles: 5 })).toBe(false);
  });
});

describe('filterPlaces', () => {
  const places: FilterablePlace[] = [
    place({ slug: 'a', name: 'Legacy Park', category: 'park', status: 'open' }),
    place({ slug: 'b', name: 'Sample Closed Diner', category: 'restaurant', status: 'closed' }),
    place({
      slug: 'c',
      name: 'Sample New Cafe',
      category: 'restaurant',
      status: 'open',
      openedDate: '2026-04-01',
    }),
  ];

  it('applies filters as AND, excluding closed by default', () => {
    const result = filterPlaces(places, { category: 'restaurant' });
    expect(result.map((p) => p.slug)).toEqual(['c']);
  });

  it('combines the recency and category filters', () => {
    const result = filterPlaces(places, { category: 'restaurant', openedWithinLastYear: true });
    expect(result.map((p) => p.slug)).toEqual(['c']);
  });

  it('shows closed places only when showClosed is true', () => {
    const result = filterPlaces(places, { showClosed: true, category: 'restaurant' });
    expect(result.map((p) => p.slug).sort()).toEqual(['b', 'c']);
  });
});
