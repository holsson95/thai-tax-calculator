import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RULES_TAX_YEAR, TAX_RULES } from '../../config/taxRules';
import { ALL_COUNTRIES, getDTAStatusByCode, getPensionTreatyResult } from '../../data/dtaCountries';
import { PENSION_TYPE_OPTIONS } from '../../data/pensionTypes';
import type { PensionType } from '../../types/freelancerForm';
import type { ForeignIncomeType } from '../../utils/remittanceEstimate';
import { findTaxFreeRemittance, TaxFreeInput } from '../../utils/taxFreeRemittance';
import PensionTreatyNotice from '../common/PensionTreatyNotice';
import { Check, FieldLabel, ResultCell, SourceTicket, Stamp } from '../ui/form';
import { MoneyField, hintCls, inputCls, labelCls, toNumber } from '../foreignIncome/fields';

const thb = (n: number) => `฿${Math.round(n).toLocaleString('en-US')}`;
const inlineLink = 'font-semibold text-desk underline decoration-desk/40 underline-offset-2 hover:decoration-desk';

const INCOME_TYPES: { value: ForeignIncomeType; label: string }[] = [
  { value: 'pension', label: 'Pension' },
  { value: 'employment', label: 'Employment / freelance income' },
  { value: 'dividends_interest', label: 'Dividends / interest' },
  { value: 'rental', label: 'Rental income' },
  { value: 'capital_gains', label: 'Capital gains (the gain only)' },
  { value: 'other', label: 'Other income' },
];

const DEFAULT: TaxFreeInput = {
  daysInThailand: 0,
  isAge65OrOlder: false,
  nationality: '',
  incomeType: 'pension',
  pensionCountry: undefined,
  pensionType: undefined,
  thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 },
};

/**
 * "How much can I bring in without Thai tax?" Live result from findTaxFreeRemittance, which runs
 * the foreign income calculator's own engine. Runs in the browser; nothing is sent anywhere.
 */
const TaxFreeRemittanceCalculator: React.FC = () => {
  const [input, setInput] = useState<TaxFreeInput>(DEFAULT);
  const set = <K extends keyof TaxFreeInput>(key: K, value: TaxFreeInput[K]) => setInput((i) => ({ ...i, [key]: value }));
  // A treaty claim belongs to one country and pension type: clear it when either changes.
  const setPension = (patch: Pick<TaxFreeInput, 'pensionCountry'> | Pick<TaxFreeInput, 'pensionType'>) =>
    setInput((i) => ({ ...i, ...patch, treatyExemptionClaimed: false, treatyClaimArticle: '' }));
  const setThai = (key: keyof TaxFreeInput['thaiIncome'], value: number) =>
    setInput((i) => ({ ...i, thaiIncome: { ...i.thaiIncome, [key]: value } }));

  const isThaiNational = input.nationality === 'TH';
  const ready = input.daysInThailand > 0;
  const result = useMemo(() => (ready ? findTaxFreeRemittance(input) : null), [input, ready]);

  const pensionCountry = input.pensionCountry ? getDTAStatusByCode(input.pensionCountry) : null;
  const treaty =
    input.incomeType === 'pension' && pensionCountry && input.pensionType
      ? getPensionTreatyResult(pensionCountry.name, input.pensionType, { isThaiNational })
      : null;
  const pensionDetailsMissing = input.incomeType === 'pension' && (!input.pensionCountry || !input.pensionType);

  return (
    <div className="grid gap-8 px-5 py-6 sm:px-7 sm:py-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()} aria-label="Your situation">
        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <div>
            <label htmlFor="tf-days" className={labelCls}>
              Days in Thailand this year
            </label>
            <input
              id="tf-days"
              type="number"
              inputMode="numeric"
              min={0}
              max={366}
              className={inputCls}
              value={input.daysInThailand || ''}
              placeholder="e.g. 200"
              onChange={(e) => set('daysInThailand', Math.min(366, toNumber(e.target.value)))}
            />
            <p className={hintCls}>
              {input.daysInThailand > 0 ? (
                input.daysInThailand >= TAX_RULES.residencyDays.value ? (
                  `Thai tax resident (${TAX_RULES.residencyDays.value}+ days)`
                ) : (
                  `Non-resident (under ${TAX_RULES.residencyDays.value} days)`
                )
              ) : (
                <>
                  Total days in the calendar year, all trips combined. Not sure?{' '}
                  <a href="/180-day-residency-counter/" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-ink">
                    Count them
                  </a>
                </>
              )}
            </p>
          </div>
          <div>
            <label htmlFor="tf-income-type" className={labelCls}>
              Money you want to bring in
            </label>
            <select
              id="tf-income-type"
              className={inputCls}
              value={input.incomeType}
              onChange={(e) => set('incomeType', e.target.value as ForeignIncomeType)}
            >
              {INCOME_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <p className={hintCls}>Income earned in {RULES_TAX_YEAR}.</p>
          </div>
        </div>

        {input.incomeType === 'pension' && (
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <div>
              <label htmlFor="tf-pension-country" className={labelCls}>
                Country paying the pension
              </label>
              <select
                id="tf-pension-country"
                className={inputCls}
                value={input.pensionCountry ?? ''}
                onChange={(e) => setPension({ pensionCountry: e.target.value || undefined })}
              >
                <option value="">Select…</option>
                {ALL_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tf-pension-type" className={labelCls}>
                Pension type
              </label>
              <select
                id="tf-pension-type"
                className={inputCls}
                value={input.pensionType ?? ''}
                onChange={(e) => setPension({ pensionType: (e.target.value || undefined) as PensionType | undefined })}
              >
                <option value="">Select…</option>
                {PENSION_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {input.pensionType && (
                <p className={hintCls}>{PENSION_TYPE_OPTIONS.find((o) => o.value === input.pensionType)?.description}</p>
              )}
            </div>
            {treaty && (
              <div className="sm:col-span-2">
                <PensionTreatyNotice
                  idPrefix="tf"
                  result={treaty}
                  pensionType={input.pensionType}
                  isThaiNational={isThaiNational}
                  onThaiNationalChange={(v) => set('nationality', v ? 'TH' : '')}
                  claim={input}
                  onClaimChange={(patch) => setInput((i) => ({ ...i, ...patch }))}
                />
              </div>
            )}
          </div>
        )}

        <Check id="tf-age65" checked={input.isAge65OrOlder} onChange={(v) => set('isAge65OrOlder', v)}>
          I am 65 or older
        </Check>

        <fieldset>
          <legend className={labelCls}>Thai income this year (optional)</legend>
          <p className={hintCls}>It uses part of the same tax-free room.</p>
          <div className="mt-3 grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <MoneyField id="tf-salary" label="Thai salary" value={input.thaiIncome.annualSalary} onChange={(n) => setThai('annualSalary', n)} />
            <MoneyField
              id="tf-sso"
              label="Social security paid"
              value={input.thaiIncome.socialSecurityPaid}
              onChange={(n) => setThai('socialSecurityPaid', n)}
            />
            <MoneyField
              id="tf-other"
              label="Other Thai income"
              value={input.thaiIncome.otherThaiIncome}
              onChange={(n) => setThai('otherThaiIncome', n)}
              hint="No expense deduction is applied to it here."
            />
          </div>
        </fieldset>
      </form>

      <section aria-labelledby="tf-result-heading" aria-live="polite">
        <h2 id="tf-result-heading" className="sr-only">
          Your result
        </h2>
        {!result ? (
          <p className="border-2 border-dashed border-ink/25 p-4 text-sm text-ink-soft">
            Enter your days in Thailand to see how much you can bring in without Thai tax.
          </p>
        ) : result.kind === 'no_limit' ? (
          <div className="relative border-2 border-desk" data-testid="tf-result">
            <ResultCell
              label={`Tax-free amount, ${RULES_TAX_YEAR}`}
              value="No limit"
              note={result.ifClaimFailsThb !== undefined ? 'based on your own treaty claim' : undefined}
              className="pr-28"
            />
            <p className="border-t-2 border-desk px-4 py-3 text-sm leading-relaxed text-ink-soft">{result.reason}</p>
            {result.ifClaimFailsThb !== undefined && (
              <p className="border-t-2 border-desk px-4 py-3 text-sm leading-relaxed text-ink" data-testid="tf-claim-fallback">
                If the Revenue Department does not accept the claim, the most you can bring in with no Thai tax is{' '}
                <strong className="font-mono tabular-nums">{thb(result.ifClaimFailsThb)}</strong>.
              </p>
            )}
            <Stamp className="absolute right-3 top-3">Estimate</Stamp>
          </div>
        ) : (
          <>
            <FieldLabel>Most you can bring in with no Thai tax, tax year {RULES_TAX_YEAR}</FieldLabel>
            <div className="relative border-2 border-desk" data-testid="tf-result">
              <ResultCell
                label="Tax-free amount"
                value={thb(result.maxTaxFreeThb)}
                testId="tf-max"
                note={
                  result.maxTaxFreeThb > 0
                    ? 'on top of any savings or pre-2024 money, which is not taxed'
                    : `your Thai income already uses the tax-free room (tax on it: ${thb(result.taxOnThaiIncomeOnlyThb)})`
                }
                className="pr-28"
              />
              <Stamp className="absolute right-3 top-3">Estimate</Stamp>
              {result.breakdown.length > 0 && (
                <ul className="border-t-2 border-desk px-4 py-2">
                  {result.breakdown.map((l) => (
                    <li key={l.label} className="form-line text-sm">
                      <span className="text-ink-soft">{l.label}</span>
                      <span>{l.amountThb < 0 ? `−${thb(-l.amountThb)}` : thb(l.amountThb)}</span>
                    </li>
                  ))}
                  <li className="form-total text-sm">
                    <span>Tax-free amount</span>
                    <span>{thb(result.maxTaxFreeThb)}</span>
                  </li>
                </ul>
              )}
            </div>
            <SourceTicket year={RULES_TAX_YEAR} className="mt-2" />

            <div className="mt-6">
              <FieldLabel as="h3">If you bring in more</FieldLabel>
              <table className="sheet-table text-sm">
                <thead>
                  <tr>
                    <th scope="col">Brought in</th>
                    <th scope="col" className="!text-right">
                      Thai tax on it
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.above.map((a) => (
                    <tr key={a.extraThb}>
                      <td className="font-mono tabular-nums">{thb(result.maxTaxFreeThb + a.extraThb)}</td>
                      <td className="figure">{thb(a.additionalTaxThb)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {result.treatyUnclear && (
              <p className="note mt-6" data-testid="tf-treaty-unclear">
                The treaty does not clearly settle this pension, so it is counted as taxable to be cautious. If you have
                checked the treaty and it exempts the pension, tick the box under the treaty note and name the article.
              </p>
            )}
            {pensionDetailsMissing && (
              <p className="note mt-6">Choose the paying country and pension type: a tax treaty may exempt the pension or raise the limit.</p>
            )}
          </>
        )}

        <div className="note mt-6 text-sm">
          <h3>What this assumes</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>The money is income earned in {RULES_TAX_YEAR}. Savings, the original amount of an investment, and income earned before 2024 are not taxed when brought in.</li>
            <li>
              Only the personal allowance, social security and, if 65+, the 65+ exemption are counted. A spouse, children,
              parents, insurance or fund contributions raise the limit; the{' '}
              <Link to="/annual-tax/" className={inlineLink}>
                Annual Tax Calculator
              </Link>{' '}
              includes them.
            </li>
            <li>
              No tax due does not always mean no return to file. See{' '}
              <Link to="/articles/expat-guide-filing-thai-taxes/" className={inlineLink}>
                filing Thai taxes as an expat
              </Link>
              .
            </li>
            <li>
              To check several transfers, mixed savings and income, or earlier years, use the{' '}
              <Link to="/foreign-income-tax-calculator/" className={inlineLink}>
                foreign income calculator
              </Link>
              .
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};

export default TaxFreeRemittanceCalculator;
