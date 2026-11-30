// The link-preview image (public/og-residency.png) is rendered from scripts/brand/og-residency.html.
// Its figures are typed into that file, so check them against the counter.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { formatDisplayDate } from '../../../config/contentDates';
import { countResidencyDays, Trip } from '../../../utils/residencyDays';

const html = readFileSync(resolve(__dirname, '../../../../scripts/brand/og-residency.html'), 'utf8');

describe('og-residency.html figures', () => {
  const stays = [...html.matchAll(/data-stay="([\d-]+)\/([\d-]+)"><span>[^<]*<\/span><b data-days>(\d+) days<\/b>/g)];
  const trips: Trip[] = stays.map(([, arrival, departure], i) => ({ id: String(i), arrival, departure }));
  const year = Number(stays[0]?.[1].slice(0, 4));
  const r = countResidencyDays(trips, year);

  it('has the stays', () => {
    expect(stays).toHaveLength(2);
  });

  it('each stay, the total, the status and the date match the counter', () => {
    expect(stays.map((s) => Number(s[3]))).toEqual(r.trips.map((t) => t.anyPart));
    expect(html).toContain(`<span class="num" data-total>${r.anyPart}</span>`);
    expect(r.status).toBe('resident');
    expect(html).toContain('Thai tax resident');
    const [day, month] = formatDisplayDate(r.thresholdReachedOn!).split(' ');
    expect(html).toContain(`180 reached on ${day} ${month}`);
    expect(html).toContain(`Days in Thailand · ${year}`);
  });
});
