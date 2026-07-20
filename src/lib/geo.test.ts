import { describe, expect, it } from 'vitest';
import { distanceMiles, isWithinRadius } from './geo';

describe('distanceMiles', () => {
  it('returns 0 for identical points', () => {
    expect(distanceMiles({ lat: 38.91, lng: -94.38 }, { lat: 38.91, lng: -94.38 })).toBe(0);
  });

  it('computes a known approximate distance (KC downtown to Lee\'s Summit center)', () => {
    const kc = { lat: 39.0997, lng: -94.5786 };
    const leesSummit = { lat: 38.9108, lng: -94.3822 };
    const miles = distanceMiles(kc, leesSummit);
    expect(miles).toBeGreaterThan(14);
    expect(miles).toBeLessThan(18);
  });
});

describe('isWithinRadius', () => {
  const center = { lat: 38.9108, lng: -94.3822 };

  it('is true for a point at 0 distance with radius 0', () => {
    expect(isWithinRadius(center, center, 0)).toBe(true);
  });

  it('is false for a point clearly outside the radius', () => {
    const farAway = { lat: 39.0997, lng: -94.5786 }; // ~16mi away
    expect(isWithinRadius(farAway, center, 5)).toBe(false);
  });

  it('is true for a point within the radius', () => {
    const nearby = { lat: 38.92, lng: -94.39 };
    expect(isWithinRadius(nearby, center, 5)).toBe(true);
  });
});
