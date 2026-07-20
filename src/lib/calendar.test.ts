import { describe, expect, it } from 'vitest';
import { occurrencesForMonth, upcomingOccurrences, type CalendarEvent } from './calendar';

const events: CalendarEvent[] = [
  {
    slug: 'fall-festival',
    name: 'Fall Festival',
    category: 'festival',
    occurrences: [{ start: '2026-09-19', end: '2026-09-20', label: '2026 dates' }],
  },
  {
    slug: 'farmers-market',
    name: 'Farmers Market',
    category: 'market',
    occurrences: [{ start: '2026-05-02', end: '2026-10-24', label: 'Every Saturday' }],
  },
  {
    slug: 'past-event',
    name: 'Past Event',
    category: 'other',
    occurrences: [{ start: '2025-01-01', end: '2025-01-02' }],
  },
];

describe('upcomingOccurrences', () => {
  const now = new Date('2026-07-12T00:00:00Z');

  it('excludes occurrences that have already ended', () => {
    const result = upcomingOccurrences(events, now);
    expect(result.some((o) => o.event.slug === 'past-event')).toBe(false);
  });

  it('sorts remaining occurrences soonest-first', () => {
    const result = upcomingOccurrences(events, now);
    expect(result.map((o) => o.event.slug)).toEqual(['farmers-market', 'fall-festival']);
  });
});

describe('occurrencesForMonth', () => {
  it('finds the festival on its days in September 2026', () => {
    const map = occurrencesForMonth(events, 2026, 8); // month is 0-indexed: 8 = September
    expect(map.get(19)?.[0].event.slug).toBe('fall-festival');
    expect(map.get(20)?.[0].event.slug).toBe('fall-festival');
    // Day 21 has no festival, but the farmers market (May-Oct) still covers it.
    expect(map.get(21)?.some((o) => o.event.slug === 'fall-festival')).toBe(false);
    expect(map.get(21)?.some((o) => o.event.slug === 'farmers-market')).toBe(true);
  });

  it('finds the farmers market spanning the whole month of July 2026', () => {
    const map = occurrencesForMonth(events, 2026, 6); // July, within May-Oct range
    expect(map.get(1)?.[0].event.slug).toBe('farmers-market');
    expect(map.get(31)?.[0].event.slug).toBe('farmers-market');
  });

  it('returns an empty map for a month with no occurrences', () => {
    const map = occurrencesForMonth(events, 2027, 0);
    expect(map.size).toBe(0);
  });
});
