import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  assessRemittance,
  estimateRemittanceTax,
  RemittanceEstimateInput,
  RemittanceInput,
} from '../remittanceEstimate';
import { isForeignIncomeTaxable } from '../foreignIncomeCalculations';
import { calculateFreelancerTax } from '../taxCalculations';
import { calculateThaiTax } from '../tax';
import { TAX_RULES, RULES_TAX_YEAR } from '../../config/taxRules';
import { getPensionTreatyResult } from '../../data/dtaCountries';
import { canClaimTreatyExemption, TREATY_CLAIM_REGISTRY_ID } from '../../data/treatyClaim';
import { ForeignIncomeEntry, createDefaultFreelancerFormData } from '../../types/freelancerForm';

// Added 2026-11-29 (user-approved): the 65+ income exemption in the foreign income calculator, and
// a user-claimed treaty exemption for pensions the site leaves open, in both calculators.
// See TAX_RULES.md "2026-11-29 65+ exemption in the foreign income calculator; user-claimed treaty exemption".

const SENIOR = TAX_RULES.seniorExemption.value;
const PA = TAX_RULES.personalAllowance.value;

const remit = (o: Partial<RemittanceInput> = {}): RemittanceInput => ({
  id: 'r1',
  amountThb: 400_000,
  yearEarned: RULES_TAX_YEAR,
  kind: 'income',
  incomeType: 'pension',
  residentInYearEarned: 'yes',
  pensionCountry: 'DE',
  pensionType: 'aged_state_pension', // German statutory pension: treaty unclear, no 40(1) deduction
  ...o,
});

const input = (o: Partial<RemittanceEstimateInput> = {}): RemittanceEstimateInput => ({
  daysInThailand: 200,
  visaType: 'retirement',
  nationality: 'DE',
  foreignIncomeTypes: ['pension'],
  remittances: [remit()],
  thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 },
  foreignTaxPaidThb: 0,
  ...o,
});

describe('registry', () => {
  const rules: { id: string }[] = JSON.parse(
    readFileSync(resolve(__dirname, `../../../tax-data/${RULES_TAX_YEAR}/foreign-income.json`), 'utf-8')
  ).rules;
  it('the treaty-claim rule id exists in tax-data', () => {
    expect(rules.map((r) => r.id)).toContain(TREATY_CLAIM_REGISTRY_ID);
  });
  it('the 65+ exemption is 190,000 THB', () => {
    expect(SENIOR).toBe(190_000);
  });
});

// ---- 65+ exemption, foreign income calculator ----

describe('foreign income calculator: 65+ income exemption', () => {
  it('takes up to 190,000 THB off income before the personal allowance', () => {
    const r = estimateRemittanceTax(input({ isAge65OrOlder: true }));
    expect(r.seniorExemptionThb).toBe(SENIOR);
    expect(r.taxableIncomeThb).toBe(400_000 - SENIOR - PA);
    expect(r.estimatedTaxThb).toBe(calculateThaiTax(400_000 - SENIOR - PA));
  });

  it('lowers the tax against the same case under 65', () => {
    const under = estimateRemittanceTax(input());
    const over = estimateRemittanceTax(input({ isAge65OrOlder: true }));
    expect(under.seniorExemptionThb).toBe(0);
    expect(under.taxableIncomeThb).toBe(400_000 - PA);
    expect(over.estimatedTaxThb).toBeLessThan(under.estimatedTaxThb);
  });

  it('missing age means no exemption (older saved sessions)', () => {
    const r = estimateRemittanceTax(input({ isAge65OrOlder: undefined }));
    expect(r.seniorExemptionThb).toBe(0);
  });

  it('is never more than the income', () => {
    const r = estimateRemittanceTax(input({ isAge65OrOlder: true, remittances: [remit({ amountThb: 120_000 })] }));
    expect(r.seniorExemptionThb).toBe(120_000);
    expect(r.taxableIncomeThb).toBe(0);
  });

  it('comes after the 40(1) expense deduction on an employment pension', () => {
    // UK private pension: taxable, 40(1). 600,000 - 100,000 - 190,000 - 60,000 = 250,000
    const r = estimateRemittanceTax(
      input({ isAge65OrOlder: true, nationality: 'GB', remittances: [remit({ amountThb: 600_000, pensionCountry: 'GB', pensionType: 'private_occupational' })] })
    );
    expect(r.foreignPensionExpenseDeductionThb).toBe(100_000);
    expect(r.taxableIncomeThb).toBe(250_000);
    expect(r.estimatedTaxThb).toBe(5_000);
  });

  it('also applies to the Thai-income-only tax, so tax due to remittances is not overstated', () => {
    const r = estimateRemittanceTax(
      input({ isAge65OrOlder: true, thaiIncome: { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 300_000 } })
    );
    expect(r.taxOnThaiIncomeOnlyThb).toBe(calculateThaiTax(300_000 - SENIOR - PA));
    expect(r.additionalTaxFromRemittancesThb).toBe(r.estimatedTaxThb - r.taxOnThaiIncomeOnlyThb);
  });

  it('matches the annual calculator for the same pension', () => {
    const remitted = estimateRemittanceTax(
      input({ isAge65OrOlder: true, nationality: 'GB', remittances: [remit({ amountThb: 600_000, pensionCountry: 'GB', pensionType: 'private_occupational' })] })
    );
    const annual = calculateFreelancerTax({
      ...createDefaultFreelancerFormData(),
      isThaiResident: true,
      daysInThailand: 200,
      isAge65OrOlder: true,
      hasForeignIncome: true,
      expenseMethod: 'force_flat',
      foreignIncomeEntries: [
        {
          id: 'p1', amount: 600_000, currency: 'THB', amountThb: 600_000, dateEarned: `${RULES_TAX_YEAR}-01-01`,
          dateRemitted: `${RULES_TAX_YEAR}-03-01`, foreignTaxPaid: 0, description: 'Pension', country: 'United Kingdom',
          isPension: true, pensionType: 'private_occupational',
        },
      ],
    });
    expect(remitted.taxableIncomeThb).toBe(annual.taxableIncome);
  });

  it('notes the order assumption only when 65+', () => {
    expect(estimateRemittanceTax(input({ isAge65OrOlder: true })).assumptions.map((a) => a.id)).toContain('senior-exemption-order');
    expect(estimateRemittanceTax(input()).assumptions.map((a) => a.id)).not.toContain('senior-exemption-order');
  });
});

// ---- User-claimed treaty exemption ----

describe('canClaimTreatyExemption', () => {
  it('only for unclear and not-reviewed treaty results', () => {
    expect(canClaimTreatyExemption(getPensionTreatyResult('Germany', 'aged_state_pension'))).toBe(true); // unclear
    expect(canClaimTreatyExemption(getPensionTreatyResult('France', 'aged_state_pension'))).toBe(true); // not reviewed
    expect(canClaimTreatyExemption(getPensionTreatyResult('Canada', 'private_occupational'))).toBe(false); // exempt
    expect(canClaimTreatyExemption(getPensionTreatyResult('Norway', 'private_occupational'))).toBe(false); // taxable
    expect(canClaimTreatyExemption(getPensionTreatyResult('Brazil', 'aged_state_pension'))).toBe(false); // no treaty
    expect(canClaimTreatyExemption(null)).toBe(false);
  });

  it('not when the exemption is lost to Thai nationality', () => {
    expect(
      canClaimTreatyExemption(getPensionTreatyResult('United Kingdom', 'government_service', { isThaiNational: true }))
    ).toBe(false);
  });
});

const claimed = (o: Partial<RemittanceInput> = {}) =>
  remit({ treatyExemptionClaimed: true, treatyClaimArticle: 'Art. 18(2)', ...o });

describe('foreign income calculator: treaty claim', () => {
  it('leaves a claimed pension out, as an unchecked claim', () => {
    const a = assessRemittance(claimed(), 200);
    expect(a.status).toBe('claimed_exempt');
    expect(a.assessableThb).toBe(0);
    expect(a.ruleId).toBe(TREATY_CLAIM_REGISTRY_ID);
    expect(a.reason).toMatch(/Art\. 18\(2\)/);
    expect(a.reason).toMatch(/has not checked/);
  });

  it('needs an article: without one the pension is still counted', () => {
    for (const article of [undefined, '', '   ']) {
      const a = assessRemittance(claimed({ treatyClaimArticle: article }), 200);
      expect(a.status).toBe('uncertain');
      expect(a.assessableThb).toBe(400_000);
    }
  });

  it('works for a treaty this site has not reviewed', () => {
    const a = assessRemittance(claimed({ pensionCountry: 'FR' }), 200);
    expect(a.status).toBe('claimed_exempt');
  });

  it('is ignored where the site has read the treaty and found the pension taxable', () => {
    const a = assessRemittance(claimed({ pensionCountry: 'NO', pensionType: 'private_occupational' }), 200);
    expect(a.status).toBe('assessable');
    expect(a.assessableThb).toBe(400_000);
  });

  it('is ignored for a Thai national who loses the treaty exemption', () => {
    const a = assessRemittance(claimed({ pensionCountry: 'GB', pensionType: 'government_service' }), 200, { isThaiNational: true });
    expect(a.assessableThb).toBe(400_000);
  });

  it('does not override the earlier checks (pre-2024 income, non-resident year)', () => {
    expect(assessRemittance(claimed({ yearEarned: 'pre2024' }), 200).ruleId).toBe('por161-text');
    expect(assessRemittance(claimed(), 100).ruleId).toBe('residency-tested-in-year-earned');
  });

  it('shows the tax if the claim fails, equal to the estimate without the claim', () => {
    const withClaim = estimateRemittanceTax(input({ remittances: [claimed()] }));
    const without = estimateRemittanceTax(input());
    expect(withClaim.estimatedTaxThb).toBe(0);
    expect(withClaim.estimatedTaxIfTreatyClaimsFailThb).toBe(without.estimatedTaxThb);
    expect(without.estimatedTaxIfTreatyClaimsFailThb).toBeNull();
  });

  it('raises the treaty_claimed flag instead of pension_treaty', () => {
    const flags = estimateRemittanceTax(input({ remittances: [claimed()] })).flags.map((f) => f.id);
    expect(flags).toContain('treaty_claimed');
    expect(flags).not.toContain('pension_treaty');
  });

  it('an unticked claim changes nothing', () => {
    const r = estimateRemittanceTax(input({ remittances: [claimed({ treatyExemptionClaimed: false })] }));
    expect(r.remittances[0].status).toBe('uncertain');
    expect(r.estimatedTaxIfTreatyClaimsFailThb).toBeNull();
  });
});

const entry = (o: Partial<ForeignIncomeEntry> = {}): ForeignIncomeEntry => ({
  id: 'p1',
  amount: 400_000,
  currency: 'THB',
  amountThb: 400_000,
  dateEarned: `${RULES_TAX_YEAR}-01-01`,
  dateRemitted: `${RULES_TAX_YEAR}-03-01`,
  foreignTaxPaid: 0,
  description: 'Rente',
  country: 'Germany',
  isPension: true,
  pensionType: 'aged_state_pension',
  treatyExemptionClaimed: true,
  treatyClaimArticle: 'Art. 18(2)',
  ...o,
});

describe('annual calculator: treaty claim', () => {
  it('leaves a claimed pension out and marks it as the user\'s claim', () => {
    const t = isForeignIncomeTaxable(entry(), true);
    expect(t.isTaxable).toBe(false);
    expect(t.taxableAmount).toBe(0);
    expect(t.userTreatyClaim).toBe(true);
    expect(t.dtaPensionExempt).toBeFalsy();
    expect(t.dtaExemptionArticle).toBe('Art. 18(2)');
    expect(t.reason).toMatch(/has not checked/);
  });

  it('without an article the pension is taxable', () => {
    const t = isForeignIncomeTaxable(entry({ treatyClaimArticle: '' }), true);
    expect(t.isTaxable).toBe(true);
    expect(t.userTreatyClaim).toBeFalsy();
  });

  it('is ignored where the treaty makes the pension taxable', () => {
    const t = isForeignIncomeTaxable(entry({ country: 'Norway', pensionType: 'private_occupational' }), true);
    expect(t.isTaxable).toBe(true);
  });

  it('lowers taxable foreign income in the full calculation', () => {
    const run = (e: ForeignIncomeEntry) =>
      calculateFreelancerTax({
        ...createDefaultFreelancerFormData(),
        isThaiResident: true,
        daysInThailand: 200,
        hasForeignIncome: true,
        expenseMethod: 'force_flat',
        foreignIncomeEntries: [e],
      });
    expect(run(entry()).taxableForeignIncome).toBe(0);
    expect(run(entry({ treatyExemptionClaimed: false })).taxableForeignIncome).toBe(400_000);
  });
});
