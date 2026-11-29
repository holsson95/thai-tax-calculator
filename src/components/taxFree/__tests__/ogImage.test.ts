// The link-preview image (public/og-tax-free.png) is rendered from scripts/brand/og-tax-free.html.
// Its figures are typed into that file, so check them against the calculator.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { RULES_TAX_YEAR } from '../../../config/taxRules';
import { findTaxFreeRemittance, TaxFreeInput } from '../../../utils/taxFreeRemittance';

const html = readFileSync(resolve(__dirname, '../../../../scripts/brand/og-tax-free.html'), 'utf8');

const base: TaxFreeInput = {
  daysInThailand: 200,
  isAge65OrOlder: false,
  nationality: '',
  incomeType: 'pension',
  pensionCountry: 'GB',
  pensionType: 'private_occupational',
  thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 },
};
const ROWS: Record<string, Partial<TaxFreeInput>> = {
  'UK workplace pension': {},
  'UK State Pension': { pensionType: 'aged_state_pension' },
  'Dividends or interest': { incomeType: 'dividends_interest', pensionCountry: undefined, pensionType: undefined },
  'US Social Security': { pensionCountry: 'US', pensionType: 'social_security' },
};
const shown = (i: TaxFreeInput) => {
  const r = findTaxFreeRemittance(i);
  return r.kind === 'no_limit' ? 'No limit' : `฿${r.maxTaxFreeThb.toLocaleString('en-US')}`;
};

describe('og-tax-free.html figures', () => {
  it(`is for tax year ${RULES_TAX_YEAR}`, () => {
    expect(html).toContain(`tax year ${RULES_TAX_YEAR}`);
  });

  for (const [label, o] of Object.entries(ROWS)) {
    it(label, () => {
      const row = html.match(new RegExp(`<tr data-example="${label}">(.*?)</tr>`))?.[1];
      expect(row).toBeDefined();
      const cells = [...row!.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => m[1]);
      expect(cells.slice(1)).toEqual([shown({ ...base, ...o }), shown({ ...base, ...o, isAge65OrOlder: true })]);
    });
  }
});
