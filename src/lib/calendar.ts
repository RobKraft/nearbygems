export interface EventOccurrence {
  start: string | Date;
  end: string | Date;
  label?: string;
}

export interface CalendarEvent {
  slug: string;
  name: string;
  category: string;
  occurrences: EventOccurrence[];
}

export interface UpcomingOccurrence {
  event: CalendarEvent;
  start: Date;
  end: Date;
  label?: string;
}

/** Flattens every event's occurrences, keeps ones that haven't fully ended yet, sorted soonest-first. */
export function upcomingOccurrences(
  events: CalendarEvent[],
  now: Date = new Date(),
): UpcomingOccurrence[] {
  const result: UpcomingOccurrence[] = [];
  for (const event of events) {
    for (const occ of event.occurrences) {
      const end = new Date(occ.end);
      if (end.getTime() < now.getTime()) continue;
      result.push({ event, start: new Date(occ.start), end, label: occ.label });
    }
  }
  return result.sort((a, b) => a.start.getTime() - b.start.getTime());
}

// `day` is built locally (new Date(year, month, day)), so its local getters
// reproduce the exact y/m/d it was constructed with. `start`/`end` come from
// parsing ISO date strings ("2026-09-19"), which JS parses as UTC midnight —
// using local getters on those would shift the calendar date by one in any
// timezone behind UTC, so they must use the UTC getters instead.
function isSameOrBetween(day: Date, start: Date, end: Date): boolean {
  const d = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
  const s = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
  const e = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
  return d >= s && d <= e;
}

/** Which events fall on each day-of-month (1-31) for the given year/month (0-indexed). */
export function occurrencesForMonth(
  events: CalendarEvent[],
  year: number,
  month: number,
): Map<number, UpcomingOccurrence[]> {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const map = new Map<number, UpcomingOccurrence[]>();

  for (const event of events) {
    for (const occ of event.occurrences) {
      const start = new Date(occ.start);
      const end = new Date(occ.end);
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        if (isSameOrBetween(date, start, end)) {
          const existing = map.get(day) ?? [];
          existing.push({ event, start, end, label: occ.label });
          map.set(day, existing);
        }
      }
    }
  }
  return map;
}
