import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RULES_TAX_YEAR } from '../../config/taxRules';
import { formatDisplayDate } from '../../config/contentDates';
import { countResidencyDays, ResidencyStatus, Trip, TripCount } from '../../utils/residencyDays';
import { FieldLabel, ResultCell, Stamp } from '../ui/form';
import { hintCls, inputCls, labelCls } from '../foreignIncome/fields';

const inlineLink = 'font-semibold text-desk underline decoration-desk/40 underline-offset-2 hover:decoration-desk';
const YEARS = [RULES_TAX_YEAR - 2, RULES_TAX_YEAR - 1, RULES_TAX_YEAR, RULES_TAX_YEAR + 1];

const PROBLEM: Record<NonNullable<TripCount['problem']>, string> = {
  missing_arrival: 'Enter the arrival date.',
  departure_before_arrival: 'The departure date is before the arrival date.',
  outside_year: 'This trip is outside the year you chose.',
};

const STATUS: Record<ResidencyStatus, { heading: string; tag: string }> = {
  resident: { heading: 'Thai tax resident', tag: '180+ days' },
  non_resident: { heading: 'Not a Thai tax resident', tag: 'under 180 days' },
  depends_on_counting: { heading: 'Too close to call', tag: 'depends on part days' },
};

const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

/**
 * Counts days in Thailand per calendar year from a list of trips (src/utils/residencyDays.ts).
 * Runs in the browser; nothing is sent anywhere.
 */
const ResidencyCounter: React.FC = () => {
  const [year, setYear] = useState(RULES_TAX_YEAR);
  const [trips, setTrips] = useState<Trip[]>([{ id: 'trip-1', arrival: '', departure: '' }]);
  const nextId = useRef(2);

  const update = (id: string, patch: Partial<Trip>) => setTrips((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const add = () => setTrips((ts) => [...ts, { id: `trip-${nextId.current++}`, arrival: '', departure: '' }]);
  const remove = (id: string) => setTrips((ts) => ts.filter((t) => t.id !== id));

  const result = useMemo(() => countResidencyDays(trips, year), [trips, year]);
  const counted = result.trips.some((t) => !t.problem);
  const byId = new Map(result.trips.map((t) => [t.id, t]));
  const { threshold } = result;

  return (
    <div className="grid gap-8 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()} aria-label="Your trips">
        <div className="max-w-[12rem]">
          <label htmlFor="rc-year" className={labelCls}>
            Tax year
          </label>
          <select id="rc-year" className={inputCls} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <p className={hintCls}>1 January to 31 December.</p>
        </div>

        <fieldset>
          <FieldLabel as="legend">Your stays in Thailand</FieldLabel>
          <p className={hintCls}>
            Past and planned stays. A stay that began last year counts from 1 January. Leave the departure date blank if you
            stay to the end of the year.
          </p>
          <ol className="mt-4 space-y-4">
            {trips.map((t, i) => {
              const c = byId.get(t.id);
              return (
                <li key={t.id} className="border-2 border-desk px-3 pb-4 pt-3 sm:px-4" data-testid="rc-trip">
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">
                      Stay <span className="font-mono">{i + 1}</span>
                      {c && !c.problem && (
                        <span className="ml-2 font-normal text-ink-soft" data-testid="rc-trip-days">
                          · {days(c.anyPart)} in {year}
                        </span>
                      )}
                    </p>
                    {trips.length > 1 && (
                      <button
                        type="button"
                        className="shrink-0 text-sm font-semibold text-ink-soft underline decoration-ink/30 underline-offset-4 hover:text-ink hover:decoration-ink"
                        onClick={() => remove(t.id)}
                        aria-label={`Remove stay ${i + 1}`}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`${t.id}-arrival`} className={labelCls}>
                        Arrived
                      </label>
                      <input
                        id={`${t.id}-arrival`}
                        type="date"
                        className={inputCls}
                        value={t.arrival}
                        onChange={(e) => update(t.id, { arrival: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor={`${t.id}-departure`} className={labelCls}>
                        Left (or will leave)
                      </label>
                      <input
                        id={`${t.id}-departure`}
                        type="date"
                        className={inputCls}
                        value={t.departure ?? ''}
                        onChange={(e) => update(t.id, { departure: e.target.value })}
                      />
                    </div>
                  </div>
                  {c?.problem && (t.arrival || t.departure) && (
                    <p className="mt-2 text-sm text-ink" role="status">
                      {PROBLEM[c.problem]}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
          <button id="rc-add-trip" type="button" className="btn-text mt-5" onClick={add}>
            + Add another stay
          </button>
        </fieldset>
      </form>

      <section aria-labelledby="rc-result-heading" aria-live="polite">
        <h2 id="rc-result-heading" className="sr-only">
          Your result
        </h2>
        {!counted ? (
          <p className="border-2 border-dashed border-ink/25 p-4 text-sm text-ink-soft">
            Enter the dates of your stays to count your days in Thailand in {year}.
          </p>
        ) : (
          <>
            <FieldLabel>
              Days in Thailand, {year}
            </FieldLabel>
            <div className="relative border-2 border-desk" data-testid="rc-result">
              <ResultCell
                label="Counting every day you were there"
                value={result.anyPart}
                testId="rc-any"
                note={`of ${result.daysInYear} · whole days only: ${result.fullOnly}`}
                className="pr-28"
              />
              <Stamp className="absolute right-3 top-3">Estimate</Stamp>
              <div className="border-t-2 border-desk px-4 py-3" data-testid="rc-status">
                <p className="font-semibold text-ink">
                  {STATUS[result.status].heading} <span className="font-normal text-ink-soft">· {STATUS[result.status].tag}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  {result.status === 'resident' &&
                    `You reach ${threshold} days on ${formatDisplayDate(result.thresholdReachedOn!)}, even counting only whole days. Residency then applies to the whole of ${year}.`}
                  {result.status === 'non_resident' &&
                    (result.daysLeftBeforeResident > 0
                      ? `You can spend up to ${days(result.daysLeftBeforeResident)} more in Thailand in ${year} and stay under ${threshold}, counting every part day.`
                      : `You are at ${threshold - 1} days: one more day in Thailand in ${year} would reach ${threshold}.`)}
                  {result.status === 'depends_on_counting' &&
                    `${days(result.anyPart)} counting arrival and departure days, but ${days(result.fullOnly)} counting whole days only. The Revenue Code does not say which applies. Ask a tax advisor, or adjust a stay so both counts are on the same side of ${threshold}.`}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-ink-mute">
              Rule:{' '}
              <a href="https://www.rd.go.th/english/37749.html" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink">
                Revenue Code Section 41
              </a>{' '}
              · {threshold} days in a calendar year · a count, not tax advice.
            </p>

            <div className="note mt-6 text-sm">
              <h3>What it means</h3>
              <ul className="list-disc space-y-1 pl-5">
                {result.status !== 'non_resident' && (
                  <li>
                    As a resident, foreign income earned in {year} can be taxed when you bring it into Thailand. The{' '}
                    <Link to="/tax-free-remittance-calculator/" className={inlineLink}>
                      tax-free remittance calculator
                    </Link>{' '}
                    shows how much you can bring in with no tax.
                  </li>
                )}
                {result.status !== 'resident' && (
                  <li>
                    If you stay under {threshold} days, foreign income earned in {year} is not taxed when you bring it in, in{' '}
                    {year} or later.
                  </li>
                )}
                <li>
                  To check transfers from several years, use the{' '}
                  <Link to="/foreign-income-tax-calculator/" className={inlineLink}>
                    foreign income calculator
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </>
        )}

        <div className="note mt-6 text-sm">
          <h3>How days are counted</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Only days in the chosen calendar year count; the count starts again each 1 January.</li>
            <li>
              The main count includes every day you were in Thailand at any time, including arrival and departure days. This
              is the cautious reading; the law does not say how part days count.
            </li>
            <li>Leaving and returning on the same day counts that day once.</li>
            <li>Keep your passport stamps or immigration records: they show the dates of your stays.</li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default ResidencyCounter;
