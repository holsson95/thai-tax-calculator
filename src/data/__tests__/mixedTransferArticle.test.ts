// The worked examples in the 'mixed-savings-income-transfers-thailand' article are typed into its
// text. Recompute each with the foreign income calculator's engine so the article cannot drift.
import { describe, it, expect } from 'vitest';
import { getArticleBySlug } from '../articles';
import { estimateRemittanceTax, RemittanceInput } from '../../utils/remittanceEstimate';

const article = getArticleBySlug('mixed-savings-income-transfers-thailand')!;
const text = article.content;
const fmt = (n: number) => n.toLocaleString('en-US');

const taxOn = (r: Omit<RemittanceInput, 'id' | 'yearEarned' | 'residentInYearEarned'>, isAge65OrOlder = false) => {
  const res = estimateRemittanceTax({
    daysInThailand: 200,
    visaType: 'regular',
    nationality: 'GB',
    foreignIncomeTypes: [r.incomeType],
    remittances: [{ id: 'x', yearEarned: 2026, residentInYearEarned: 'yes', ...r }],
    thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 },
    foreignTaxPaidThb: 0,
    isAge65OrOlder,
  });
  return { counted: res.remittances[0].assessableThb, tax: res.additionalTaxFromRemittancesThb };
};

/** The table row starting with `label` has these cells after it. */
const row = (label: string) => {
  const line = text.split('\n').find((l) => l.startsWith(`| ${label}`));
  expect(line, label).toBeDefined();
  return line!.split('|').slice(2, -1).map((c) => c.trim());
};

describe('Example 1: pension and savings in one account', () => {
  const pension = {
    kind: 'mixed' as const,
    amountThb: 1_000_000,
    incomeType: 'pension' as const,
    pensionCountry: 'GB',
    pensionType: 'private_occupational' as const,
  };
  const cases: [string, number | undefined][] = [
    ['Income first', 600_000],
    ['Pro rata', Math.floor((600_000 / 2_600_000) * 1_000_000)],
    ['Savings first', 0],
    ['No split shown', undefined],
  ];
  for (const [label, portion] of cases) {
    it(label, () => {
      const under = taxOn({ ...pension, incomePortionThb: portion });
      const over = taxOn({ ...pension, incomePortionThb: portion }, true);
      expect(row(label)).toEqual([fmt(under.counted), fmt(under.tax), fmt(over.tax)]);
    });
  }

  it('the worked arithmetic matches', () => {
    expect(text).toContain('600,000 − 100,000 − 60,000 = 440,000 taxable');
    expect(taxOn({ ...pension, incomePortionThb: 600_000 }).tax).toBe(7_500 + 14_000);
  });
});

describe('Example 2: selling shares', () => {
  const sale = { kind: 'mixed' as const, amountThb: 2_000_000, incomeType: 'capital_gains' as const };
  it('gain only vs whole proceeds', () => {
    const gain = taxOn({ ...sale, incomePortionThb: 500_000 });
    const whole = taxOn(sale);
    expect(row('The purchase cost')).toEqual([fmt(gain.counted), fmt(gain.tax)]);
    expect(row('No record of the cost')).toEqual([`up to ${fmt(whole.counted)}`, `up to ${fmt(whole.tax)}`]);
    expect(text).toContain(`worth ${fmt(whole.tax - gain.tax)} THB to her`);
  });
});

describe('Example 3: a fixed deposit', () => {
  const deposit = { kind: 'mixed' as const, amountThb: 1_040_000, incomeType: 'dividends_interest' as const };
  it('interest only vs the whole amount', () => {
    expect(taxOn({ ...deposit, incomePortionThb: 40_000 }).tax).toBe(0);
    expect(text).toContain(`the tax would be ${fmt(taxOn(deposit).tax)} THB`);
  });
});
