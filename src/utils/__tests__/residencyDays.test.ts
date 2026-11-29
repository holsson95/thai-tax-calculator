import { describe, it, expect } from 'vitest';
import { countResidencyDays, dayNumber, Trip } from '../residencyDays';

const trips = (...t: [string, string?][]): Trip[] => t.map(([arrival, departure], i) => ({ id: String(i), arrival, departure }));
const count = (year: number, ...t: [string, string?][]) => countResidencyDays(trips(...t), year);

describe('day counts (worked by hand)', () => {
  it('one stay, 1 Jan to 29 Jun 2026: 180 any-part days, 178 whole days', () => {
    // Jan 31 + Feb 28 + Mar 31 + Apr 30 + May 31 + Jun 29 = 180. Whole days drop 1 Jan and 29 Jun.
    const r = count(2026, ['2026-01-01', '2026-06-29']);
    expect(r.anyPart).toBe(180);
    expect(r.fullOnly).toBe(178);
    expect(r.status).toBe('depends_on_counting');
    expect(r.thresholdReachedOn).toBe('2026-06-29');
  });

  it('separate trips add up: 5 Jan–31 May and 1 Oct–30 Nov 2026 = 147 + 61 = 208', () => {
    const r = count(2026, ['2026-01-05', '2026-05-31'], ['2026-10-01', '2026-11-30']);
    expect(r.anyPart).toBe(208);
    expect(r.fullOnly).toBe(204);
    expect(r.status).toBe('resident');
    expect(r.trips.map((t) => t.anyPart)).toEqual([147, 61]);
  });

  it('a stay across 1 January counts only the days in this year, and 1 January in full', () => {
    // 1 Jan–15 Apr = 31 + 28 + 31 + 15 = 105; whole days 1 Jan–14 Apr = 104.
    const r = count(2026, ['2025-11-01', '2026-04-15']);
    expect(r.anyPart).toBe(105);
    expect(r.fullOnly).toBe(104);
  });

  it('no departure date: counted to 31 December, which is a whole day', () => {
    // 1 Nov–31 Dec = 61; whole days 2 Nov–31 Dec = 60.
    const r = count(2026, ['2026-11-01']);
    expect(r.anyPart).toBe(61);
    expect(r.fullOnly).toBe(60);
  });

  it('winter stays (Nov 2025–15 Apr, then from 1 Nov): 166 days, not resident', () => {
    const r = count(2026, ['2025-11-01', '2026-04-15'], ['2026-11-01']);
    expect(r.anyPart).toBe(166);
    expect(r.status).toBe('non_resident');
    expect(r.daysLeftBeforeResident).toBe(13);
    expect(r.thresholdReachedOn).toBeNull();
  });

  it('a whole leap year is 366 days', () => {
    const r = count(2028, ['2027-06-01']);
    expect(r.anyPart).toBe(366);
    expect(r.daysInYear).toBe(366);
  });
});

describe('arrival and departure days', () => {
  it('leaving and coming back the same day counts that day once, and not as a whole day', () => {
    const r = count(2026, ['2026-02-01', '2026-02-10'], ['2026-02-10', '2026-02-20']);
    expect(r.anyPart).toBe(20); // 1–20 Feb
    expect(r.fullOnly).toBe(17); // 2–9 and 11–19 Feb
  });

  it('a day trip is one part day', () => {
    const r = count(2026, ['2026-03-03', '2026-03-03']);
    expect(r.anyPart).toBe(1);
    expect(r.fullOnly).toBe(0);
  });

  it('overlapping entries are not double counted', () => {
    expect(count(2026, ['2026-01-01', '2026-01-31'], ['2026-01-15', '2026-02-10']).anyPart).toBe(41);
  });
});

describe('status', () => {
  it('179 days on the cautious count is the most you can spend and stay non-resident', () => {
    const r = count(2026, ['2026-01-01', '2026-06-28']);
    expect(r.anyPart).toBe(179);
    expect(r.status).toBe('non_resident');
    expect(r.daysLeftBeforeResident).toBe(0);
  });

  it('resident only when the whole-day count also reaches 180', () => {
    expect(count(2026, ['2026-01-01', '2026-07-01']).status).toBe('resident'); // 182 / 180
    expect(count(2026, ['2026-01-01', '2026-06-30']).status).toBe('depends_on_counting'); // 181 / 179
  });
});

describe('input problems', () => {
  it('flags bad trips and leaves them out', () => {
    const r = countResidencyDays(
      [
        { id: 'a', arrival: '' },
        { id: 'b', arrival: '2026-05-10', departure: '2026-05-01' },
        { id: 'c', arrival: '2025-01-01', departure: '2025-12-31' },
        { id: 'd', arrival: '2026-02-30' },
      ],
      2026
    );
    expect(r.trips.map((t) => t.problem)).toEqual(['missing_arrival', 'departure_before_arrival', 'outside_year', 'missing_arrival']);
    expect(r.anyPart).toBe(0);
  });

  it('rejects impossible dates', () => {
    expect(dayNumber('2026-02-29')).toBeNull();
    expect(dayNumber('2028-02-29')).not.toBeNull();
  });
});
