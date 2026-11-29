import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { calculateFreelancerTax } from '../taxCalculations';
import { estimateRemittanceTax, RemittanceInput, RemittanceEstimateInput } from '../remittanceEstimate';
import {
  ForeignIncomeEntry,
  FreelancerFormData,
  PensionType,
  ThaiIncomeEntry,
  createDefaultFreelancerFormData,
} from '../../types/freelancerForm';
import {
  PENSION_EXPENSE_CATEGORY,
  PENSION_EXPENSE_REGISTRY_ID,
  getPensionExpenseCategory,
} from '../../data/pensionExpense';
import { CLASSIFIED_PENSION_TYPES } from '../../data/dtaCountries';
import { TAX_RULES, RULES_TAX_YEAR } from '../../config/taxRules';

// Applied 2026-11-29: a taxable foreign pension for past employment is Section 40(1) income and
// shares the salary's single 50% / 100,000 THB expense deduction
// (tax-data/2026/foreign-income.json#foreign-pension-expense-deduction). Before this, foreign
// income got no expense deduction in either calculator.

const CAP = TAX_RULES.maxStandardDeduction.value;

describe('PENSION_EXPENSE_CATEGORY agrees with the registry', () => {
  const registry: { rules: { id: string; value: Record<string, string> }[] } = JSON.parse(
    readFileSync(resolve(__dirname, `../../../tax-data/${RULES_TAX_YEAR}/foreign-income.json`), 'utf-8')
  );
  const rule = registry.rules.find((r) => r.id === PENSION_EXPENSE_REGISTRY_ID)!;

  it.each(CLASSIFIED_PENSION_TYPES)('%s', (type) => {
    expect(PENSION_EXPENSE_CATEGORY[type]).toBe(rule.value[type]);
  });

  it('other_pension and a missing type are unclear', () => {
    expect(getPensionExpenseCategory('other_pension')).toBe('unclear');
    expect(getPensionExpenseCategory(undefined)).toBe('unclear');
  });
});

// ---- Annual calculator ----

const pension = (overrides: Partial<ForeignIncomeEntry> = {}): ForeignIncomeEntry => ({
  id: 'p1',
  amount: 10_000,
  currency: 'GBP',
  amountThb: 400_000,
  dateEarned: '2026-01-01',
  dateRemitted: '2026-03-01',
  foreignTaxPaid: 0,
  description: 'Pension',
  country: 'United Kingdom',
  isPension: true,
  pensionType: 'private_occupational',
  ...overrides,
});

const salary = (grossAmount: number): ThaiIncomeEntry => ({
  id: 's1',
  grossAmount,
  incomeType: 'salary_40_1',
  withholdingAmount: 0,
  monthReceived: 12,
  payerName: 'Thai employer',
  description: 'Salary',
});

const annual = (entries: ForeignIncomeEntry[], thai: ThaiIncomeEntry[] = []) => {
  const formData: FreelancerFormData = {
    ...createDefaultFreelancerFormData(),
    isThaiResident: true,
    daysInThailand: 200,
    hasForeignIncome: true,
    foreignIncomeEntries: entries,
    thaiIncomeEntries: thai,
    expenseMethod: 'force_flat',
  };
  return calculateFreelancerTax(formData);
};

describe('annual calculator — expense deduction on foreign pensions', () => {
  it.each<PensionType>(['private_occupational', 'government_service'])(
    'a taxable %s pension gets 50%%',
    (pensionType) => {
      // A UK government pension is treaty-exempt, so use a non-DTA country for it.
      const country = pensionType === 'government_service' ? 'Brazil' : 'United Kingdom';
      const r = annual([pension({ pensionType, country, amountThb: 150_000 })]);
      expect(r.taxableForeignIncome).toBe(150_000);
      expect(r.expenseDeduction).toBe(75_000);
      expect(r.foreignPensionInSalaryDeduction).toBe(150_000);
    }
  );

  it('is capped at 100,000', () => {
    expect(annual([pension({ amountThb: 900_000 })]).expenseDeduction).toBe(CAP);
  });

  it('shares one cap with Thai salary: no extra deduction once salary uses it', () => {
    const salaryOnly = annual([], [salary(300_000)]);
    const both = annual([pension({ amountThb: 400_000 })], [salary(300_000)]);
    expect(salaryOnly.expenseDeduction).toBe(CAP);
    expect(both.expenseDeduction).toBe(CAP);
  });

  it('fills the rest of the cap when salary leaves room', () => {
    // 50% of (100,000 + 60,000) = 80,000
    expect(annual([pension({ amountThb: 60_000 })], [salary(100_000)]).expenseDeduction).toBe(80_000);
  });

  it.each<PensionType>(['social_security', 'aged_state_pension', 'annuity', 'other_pension'])(
    'a %s gets no deduction (unchanged)',
    (pensionType) => {
      const r = annual([pension({ pensionType, amountThb: 400_000 })]);
      expect(r.taxableForeignIncome).toBe(400_000);
      expect(r.expenseDeduction).toBe(0);
      expect(r.foreignPensionInSalaryDeduction).toBe(0);
    }
  );

  it('a treaty-exempt pension adds nothing to the deduction', () => {
    const r = annual([pension({ pensionType: 'government_service', amountThb: 400_000 })]);
    expect(r.taxableForeignIncome).toBe(0);
    expect(r.expenseDeduction).toBe(0);
  });

  it('a pension that is not a pension entry (plain foreign income) gets nothing', () => {
    const r = annual([pension({ isPension: false, pensionType: undefined })]);
    expect(r.expenseDeduction).toBe(0);
  });

  it('lowers taxable income by the deduction', () => {
    const withDeduction = annual([pension({ amountThb: 400_000 })]);
    const stateOnly = annual([pension({ pensionType: 'aged_state_pension', amountThb: 400_000 })]);
    expect(stateOnly.taxableIncome - withDeduction.taxableIncome).toBe(CAP);
  });
});

// ---- Remittance calculator ----

const remit = (overrides: Partial<RemittanceInput> = {}): RemittanceInput => ({
  id: 'r1',
  amountThb: 400_000,
  yearEarned: RULES_TAX_YEAR,
  kind: 'income',
  incomeType: 'pension',
  residentInYearEarned: 'yes',
  pensionCountry: 'GB',
  pensionType: 'private_occupational',
  ...overrides,
});

const estimate = (remittances: RemittanceInput[], annualSalary = 0) =>
  estimateRemittanceTax({
    daysInThailand: 200,
    visaType: 'regular',
    nationality: 'GB',
    foreignIncomeTypes: ['pension'],
    remittances,
    thaiIncome: { annualSalary, socialSecurityPaid: 0, otherThaiIncome: 0 },
    foreignTaxPaidThb: 0,
  } as RemittanceEstimateInput);

describe('remittance calculator — expense deduction on foreign pensions', () => {
  it('an assessable employment pension gets 50%, capped', () => {
    expect(estimate([remit({ amountThb: 150_000 })]).foreignPensionExpenseDeductionThb).toBe(75_000);
    expect(estimate([remit({ amountThb: 900_000 })]).foreignPensionExpenseDeductionThb).toBe(CAP);
  });

  it('reduces taxable income by that amount', () => {
    const r = estimate([remit()]);
    expect(r.taxableIncomeThb).toBe(r.foreignAssessableThb - CAP - TAX_RULES.personalAllowance.value);
  });

  it('shares the cap with Thai salary', () => {
    expect(estimate([remit()], 300_000).foreignPensionExpenseDeductionThb).toBe(0);
    // salary 100,000 uses 50,000; pension 60,000 adds 30,000
    expect(estimate([remit({ amountThb: 60_000 })], 100_000).foreignPensionExpenseDeductionThb).toBe(30_000);
  });

  it.each<PensionType | undefined>(['social_security', 'aged_state_pension', 'annuity', 'other_pension', undefined])(
    'a pension of type %s gets no deduction',
    (pensionType) => {
      expect(estimate([remit({ pensionType })]).foreignPensionExpenseDeductionThb).toBe(0);
    }
  );

  it('a treaty-exempt pension gets no deduction', () => {
    const r = estimate([remit({ pensionType: 'government_service' })]);
    expect(r.foreignAssessableThb).toBe(0);
    expect(r.foreignPensionExpenseDeductionThb).toBe(0);
  });

  it('employment income is not a pension and still gets none', () => {
    expect(estimate([remit({ incomeType: 'employment', pensionType: undefined })]).foreignPensionExpenseDeductionThb).toBe(0);
  });

  it('the Thai-income-only tax is unchanged by the pension deduction', () => {
    const r = estimate([remit()], 100_000);
    const noPension = estimate([], 100_000);
    expect(r.taxOnThaiIncomeOnlyThb).toBe(noPension.taxOnThaiIncomeOnlyThb);
  });
});
