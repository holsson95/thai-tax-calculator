import { describe, it, expect } from 'vitest';
import { findTaxFreeRemittance, TaxFreeInput } from '../taxFreeRemittance';

const input = (o: Partial<TaxFreeInput> = {}): TaxFreeInput => ({
  daysInThailand: 200,
  isAge65OrOlder: false,
  nationality: 'GB',
  incomeType: 'pension',
  pensionCountry: 'GB',
  pensionType: 'private_occupational',
  thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 },
  ...o,
});

const limit = (o: Partial<TaxFreeInput> = {}) => {
  const r = findTaxFreeRemittance(input(o));
  if (r.kind !== 'limit') throw new Error(`expected a limit, got ${r.kind}`);
  return r;
};

// Worked by hand: 0% band 150,000 + personal allowance 60,000, plus the 40(1) expense deduction
// on an employment pension (50%, max 100,000) and the 65+ exemption (190,000).
describe('tax-free amount, single person with no Thai income', () => {
  it('UK workplace pension, under 65: 310,000 (X - 100,000 - 60,000 = 150,000)', () => {
    expect(limit().maxTaxFreeThb).toBe(310_000);
  });

  it('UK workplace pension, 65+: 500,000', () => {
    expect(limit({ isAge65OrOlder: true }).maxTaxFreeThb).toBe(500_000);
  });

  it('UK State Pension (no expense deduction), under 65: 210,000; 65+: 400,000', () => {
    expect(limit({ pensionType: 'aged_state_pension' }).maxTaxFreeThb).toBe(210_000);
    expect(limit({ pensionType: 'aged_state_pension', isAge65OrOlder: true }).maxTaxFreeThb).toBe(400_000);
  });

  it('shows the full 100,000 expense deduction at the limit', () => {
    const r = limit();
    expect(r.breakdown.find((l) => l.label.startsWith('Expense deduction'))?.amountThb).toBe(100_000);
  });

  it('dividends or other income get no expense deduction: 210,000', () => {
    expect(limit({ incomeType: 'dividends_interest', pensionCountry: undefined, pensionType: undefined }).maxTaxFreeThb).toBe(210_000);
  });

  it('the breakdown adds up to the limit', () => {
    for (const o of [{}, { isAge65OrOlder: true }, { pensionType: 'aged_state_pension' as const }]) {
      const r = limit(o);
      expect(r.breakdown.reduce((s, l) => s + l.amountThb, 0)).toBe(r.maxTaxFreeThb);
    }
  });

  it('one baht more adds tax', () => {
    const r = limit();
    expect(r.above[0].additionalTaxThb).toBeGreaterThan(0);
    // 100,000 more at 5% after the deduction cap
    expect(r.above[0]).toEqual({ extraThb: 100_000, additionalTaxThb: 5_000 });
  });
});

describe('with Thai income', () => {
  it('Thai salary uses part of the room, and the pension shares its deduction cap', () => {
    // Salary 200,000: its deduction is 100,000, so the pension gets none. Thai income after
    // expenses 100,000; room = 60,000 + 150,000 - 100,000 = 110,000.
    const r = limit({ thaiIncome: { annualSalary: 200_000, socialSecurityPaid: 0, otherThaiIncome: 0 } });
    expect(r.maxTaxFreeThb).toBe(110_000);
    expect(r.breakdown.reduce((s, l) => s + l.amountThb, 0)).toBe(110_000);
  });

  it('when Thai income already reaches the 5% band, the limit is 0', () => {
    const r = limit({ thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 400_000 } });
    expect(r.maxTaxFreeThb).toBe(0);
    expect(r.taxOnThaiIncomeOnlyThb).toBeGreaterThan(0);
    expect(r.breakdown).toEqual([]);
  });

  it('social security paid adds to the room', () => {
    const r = limit({ thaiIncome: { annualSalary: 0, socialSecurityPaid: 9_000, otherThaiIncome: 0 } });
    expect(r.maxTaxFreeThb).toBe(319_000);
  });
});

describe('no limit', () => {
  it('a treaty-exempt pension is not taxed in Thailand', () => {
    const r = findTaxFreeRemittance(input({ pensionType: 'government_service' }));
    expect(r.kind).toBe('no_limit');
    if (r.kind === 'no_limit') expect(r.reason).toMatch(/taxable only in United Kingdom/);
  });

  it('a non-resident this year is not taxed on income earned this year', () => {
    expect(findTaxFreeRemittance(input({ daysInThailand: 100 })).kind).toBe('no_limit');
  });

  it('a Thai national loses the UK government pension exemption', () => {
    expect(findTaxFreeRemittance(input({ pensionType: 'government_service', nationality: 'TH' })).kind).toBe('limit');
  });
});

it('flags an unclear treaty answer (counted to be cautious)', () => {
  expect(limit({ pensionCountry: 'DE', pensionType: 'aged_state_pension' }).treatyUnclear).toBe(true);
  expect(limit().treatyUnclear).toBe(false);
});

describe('user-claimed treaty exemption', () => {
  const de = { pensionCountry: 'DE', pensionType: 'aged_state_pension' as const };

  it('a claim with an article gives no limit, and keeps the limit if the claim fails', () => {
    const r = findTaxFreeRemittance(input({ ...de, treatyExemptionClaimed: true, treatyClaimArticle: 'Art. 18' }));
    expect(r.kind).toBe('no_limit');
    if (r.kind === 'no_limit') {
      expect(r.reason).toMatch(/has not checked that claim/);
      expect(r.ifClaimFailsThb).toBe(210_000);
    }
  });

  it('a claim without an article is ignored', () => {
    expect(findTaxFreeRemittance(input({ ...de, treatyExemptionClaimed: true, treatyClaimArticle: ' ' })).kind).toBe('limit');
  });

  it('a claim cannot override a treaty answer the site has checked', () => {
    expect(limit({ treatyExemptionClaimed: true, treatyClaimArticle: 'Art. 18' }).maxTaxFreeThb).toBe(310_000);
  });

  it('a treaty-exempt pension has no fallback figure', () => {
    const r = findTaxFreeRemittance(input({ pensionType: 'government_service' }));
    expect(r.kind === 'no_limit' && r.ifClaimFailsThb).toBeUndefined();
  });
});
