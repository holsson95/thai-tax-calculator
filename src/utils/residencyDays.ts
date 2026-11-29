/**
 * 180-day residency counter (added 2026-11-29).
 *
 * Rule (tax-data/2026/residency.json#thai-residency-days, Revenue Code Section 41): a person
 * staying in Thailand "for a period or periods aggregating 180 days or more in any tax year" is
 * resident for that year; Section 39: "Tax year means calendar year."
 *
 * NOT settled by any source this site has found: how a day of arrival or departure (a part day)
 * is counted. So two counts are made and both are shown:
 *  - anyPart: every calendar day spent in Thailand at any time counts (the cautious reading,
 *    and the one the site's FAQ uses);
 *  - fullOnly: only whole days count: arrival and departure days are left out, except where a
 *    stay runs across 1 January or 31 December, when those days were spent wholly in Thailand.
 * When the two counts fall on different sides of 180, the status is 'depends_on_counting'.
 *
 * Dates are ISO strings (YYYY-MM-DD) handled as UTC day numbers, so time zones never shift a day.
 */
import { TAX_RULES } from '../config/taxRules';

export interface Trip {
  id: string;
  /** Day you entered Thailand (may be in an earlier year). */
  arrival: string;
  /** Day you left. Empty: still in Thailand at the end of the year. */
  departure?: string;
}

export interface TripCount {
  id: string;
  anyPart: number;
  fullOnly: number;
  /** Why the trip was not counted, if it was not. */
  problem?: 'missing_arrival' | 'departure_before_arrival' | 'outside_year';
}

export type ResidencyStatus = 'resident' | 'non_resident' | 'depends_on_counting';

export interface ResidencyCount {
  year: number;
  threshold: number;
  daysInYear: number;
  anyPart: number;
  fullOnly: number;
  status: ResidencyStatus;
  /** More days you can spend this year and stay under the threshold on the cautious count (0 once reached). */
  daysLeftBeforeResident: number;
  /** The day the cautious count reaches the threshold, if it does. */
  thresholdReachedOn: string | null;
  trips: TripCount[];
}

const MS_PER_DAY = 86_400_000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Day number of an ISO date, or null if it is not a real date. */
export function dayNumber(iso: string | undefined): number | null {
  const m = iso ? ISO.exec(iso) : null;
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return t / MS_PER_DAY;
}

export function isoFromDayNumber(n: number): string {
  return new Date(n * MS_PER_DAY).toISOString().slice(0, 10);
}

export function countResidencyDays(trips: Trip[], year: number): ResidencyCount {
  const threshold = TAX_RULES.residencyDays.value;
  const yearStart = Date.UTC(year, 0, 1) / MS_PER_DAY;
  const yearEnd = Date.UTC(year, 11, 31) / MS_PER_DAY;
  const anyDays = new Set<number>();
  const fullDays = new Set<number>();

  const tripCounts: TripCount[] = trips.map((t) => {
    const a = dayNumber(t.arrival);
    if (a === null) return { id: t.id, anyPart: 0, fullOnly: 0, problem: 'missing_arrival' };
    const d = t.departure ? dayNumber(t.departure) : null;
    if (d !== null && d < a) return { id: t.id, anyPart: 0, fullOnly: 0, problem: 'departure_before_arrival' };
    const end = d ?? Infinity;
    if (a > yearEnd || end < yearStart) return { id: t.id, anyPart: 0, fullOnly: 0, problem: 'outside_year' };

    let anyPart = 0;
    for (let n = Math.max(a, yearStart); n <= Math.min(end, yearEnd); n++) {
      anyDays.add(n);
      anyPart++;
    }
    // Whole days: the day after arrival to the day before departure, but 1 January and
    // 31 December count in full when the stay runs across them.
    const fullFrom = a < yearStart ? yearStart : a + 1;
    const fullTo = end > yearEnd ? yearEnd : end - 1;
    let fullOnly = 0;
    for (let n = fullFrom; n <= fullTo; n++) {
      fullDays.add(n);
      fullOnly++;
    }
    return { id: t.id, anyPart, fullOnly };
  });

  const anyPart = anyDays.size;
  const fullOnly = fullDays.size;
  const status: ResidencyStatus =
    fullOnly >= threshold ? 'resident' : anyPart < threshold ? 'non_resident' : 'depends_on_counting';
  const sorted = [...anyDays].sort((x, y) => x - y);

  return {
    year,
    threshold,
    daysInYear: yearEnd - yearStart + 1,
    anyPart,
    fullOnly,
    status,
    daysLeftBeforeResident: Math.max(0, threshold - 1 - anyPart),
    thresholdReachedOn: sorted.length >= threshold ? isoFromDayNumber(sorted[threshold - 1]) : null,
    trips: tripCounts,
  };
}
