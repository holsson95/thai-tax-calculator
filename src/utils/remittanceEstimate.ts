/**
 * Foreign income / remittance tax ESTIMATE (Thai personal income tax).
 *
 * Pure functions, no UI. Every tax rule used here comes from
 * src/config/taxRules.ts; the reasoning for each per-remittance decision cites
 * a registry rule id in tax-data/2026/foreign-income.json, which in turn cites
 * Revenue Department Order Por. 161/2566 (as amended by Por. 162/2566) and the
 * RD Legal Affairs Division Q&A on Section 41 paragraph 2 (Jan 2024).
 *
 * This is an estimate for information only. Where the rules leave a question
 * open (mixed money, residency in past years, LTR exemption scope, foreign tax
 * credits) the estimate takes the cautious (higher) figure and raises a
 * complexity flag rather than deciding the point.
 */
import { TAX_RULES, RULES_TAX_YEAR } from '../config/taxRules';
import { REMITTANCE_CALCULATOR_CONFIG } from '../config/remittanceCalculator';
import { calculateThaiTax, getTaxByBracket, TaxByBracketLine } from './tax';
import { calculateStandardDeduction } from './taxCalculations';
import { getsSalaryExpenseDeduction } from '../data/pensionExpense';
import { getDTAStatusByCode, getPensionTreatyResult, PensionTreatyResult } from '../data/dtaCountries';
import type { PensionType } from '../types/freelancerForm';
import { TREATY_CLAIM_REGISTRY_ID, TreatyClaimFields, treatyClaimApplies, treatyClaimNote } from '../data/treatyClaim';

export type RemittanceKind = 'income' | 'capital' | 'mixed';
export type ForeignIncomeType =
  | 'employment'
  | 'pension'
  | 'dividends_interest'
  | 'capital_gains'
  | 'rental'
  | 'other';
export type YesNoUnsure = 'yes' | 'no' | 'unsure';
export type YearEarned = 'pre2024' | number;

export type RemittanceVisaType =
  | 'regular'
  | 'ltr_wealthy_global'
  | 'ltr_wealthy_pensioner'
  | 'ltr_work_from_thailand'
  | 'ltr_highly_skilled'
  | 'retirement'
  | 'dtv'
  | 'thailand_privilege'
  | 'other';

export interface RemittanceInput extends TreatyClaimFields {
  id: string;
  /** Amount brought into Thailand, in THB at the exchange rate on the transfer date. */
  amountThb: number;
  yearEarned: YearEarned;
  kind: RemittanceKind;
  incomeType: ForeignIncomeType;
  /** Only used when kind === 'mixed': the part that is income or gain, if known. */
  incomePortionThb?: number;
  /** Ignored when yearEarned is the current tax year (days entered decide it). */
  residentInYearEarned: YesNoUnsure;
  /** Only for incomeType 'pension': ISO 3166-1 alpha-2 code of the country paying it. */
  pensionCountry?: string;
  /** Only for incomeType 'pension': decides the treaty article (tax-data/2026/dta-pensions.json). */
  pensionType?: PensionType;
  // treatyExemptionClaimed / treatyClaimArticle (TreatyClaimFields): only for a pension whose
  // treaty result is unclear or not reviewed. See src/data/treatyClaim.ts.
}

export interface ThaiIncomeInput {
  /** Annual Thai employment income, Section 40(1). */
  annualSalary: number;
  socialSecurityPaid: number;
  /** Any other Thai-source income; no expense deduction is applied to it in this estimate. */
  otherThaiIncome: number;
}

export interface RemittanceEstimateInput {
  daysInThailand: number;
  visaType: RemittanceVisaType;
  /** ISO 3166-1 alpha-2 code, e.g. 'US'. Empty string if not given. */
  nationality: string;
  foreignIncomeTypes: ForeignIncomeType[];
  remittances: RemittanceInput[];
  thaiIncome: ThaiIncomeInput;
  foreignTaxPaidThb: number;
  /**
   * Taxpayer is 65 or older: up to 190,000 THB of income is exempt (RD PND90 guide 2024, PDF p. 8;
   * tax-data/2026/allowances.json#senior-allowance). Added 2026-11-29. Missing means no.
   */
  isAge65OrOlder?: boolean;
}

/**
 * claimed_exempt: a pension the user says their treaty exempts, which this site has not checked
 * (src/data/treatyClaim.ts). Not counted, but shown apart from 'not_assessable'.
 */
export type RemittanceStatus = 'assessable' | 'not_assessable' | 'uncertain' | 'claimed_exempt';

export interface RemittanceAssessment {
  id: string;
  amountThb: number;
  assessableThb: number;
  status: RemittanceStatus;
  reason: string;
  /** Registry id in tax-data/2026/foreign-income.json backing the reason. */
  ruleId: string;
}

export type ComplexityFlagId =
  | 'ltr'
  | 'pre2024_mixed_with_new_income'
  | 'mixed_funds'
  | 'capital_gains'
  | 'rental'
  | 'us_citizen'
  | 'large_remittance'
  | 'multiple_income_types'
  | 'residency_uncertain'
  | 'foreign_tax_paid'
  | 'pension_treaty'
  | 'treaty_claimed';

export interface ComplexityFlag {
  id: ComplexityFlagId;
  title: string;
  detail: string;
}

export interface Assumption {
  id: string;
  text: string;
}

export interface RemittanceEstimateResult {
  taxYear: number;
  residency: { daysInThailand: number; isResident: boolean; thresholdDays: number };
  remittances: RemittanceAssessment[];
  totalRemittedThb: number;
  foreignAssessableThb: number;
  thaiAssessableAfterExpensesThb: number;
  /**
   * Extra Section 40(1) expense deduction from assessable foreign employment pensions: the 50% /
   * 100,000 THB deduction on (salary + those pensions) minus the one on salary alone
   * (tax-data/2026/foreign-income.json#foreign-pension-expense-deduction).
   */
  foreignPensionExpenseDeductionThb: number;
  allowancesAndDeductionsThb: number;
  /** The 65+ income exemption actually used: up to 190,000 THB, never more than the income. 0 if under 65. */
  seniorExemptionThb: number;
  taxableIncomeThb: number;
  estimatedTaxThb: number;
  bracketBreakdown: TaxByBracketLine[];
  taxOnThaiIncomeOnlyThb: number;
  additionalTaxFromRemittancesThb: number;
  /** Estimated tax if an LTR foreign-income exemption applies; null when the visa is not in an exempt category. */
  estimatedTaxIfLtrExemptionAppliesThb: number | null;
  /** Estimated tax if every user-claimed treaty exemption fails; null when no claim applied. */
  estimatedTaxIfTreatyClaimsFailThb: number | null;
  flags: ComplexityFlag[];
  assumptions: Assumption[];
  gracePeriodIsLaw: boolean;
}

const LTR_VISAS: RemittanceVisaType[] = [
  'ltr_wealthy_global',
  'ltr_wealthy_pensioner',
  'ltr_work_from_thailand',
  'ltr_highly_skilled',
];

const money = (n: number | undefined): number => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0);

export function isResidentForDays(days: number): boolean {
  return money(days) >= TAX_RULES.residencyDays.value;
}

function isLtrForeignIncomeExemptVisa(visa: RemittanceVisaType): boolean {
  return (TAX_RULES.ltrForeignIncomeExemptVisas.value as readonly string[]).includes(visa);
}

/** Treaty result for a pension transfer, or null when it is not a pension or lacks country/type. */
export function pensionTreatyFor(r: RemittanceInput, isThaiNational: boolean): PensionTreatyResult | null {
  if (r.incomeType !== 'pension' || !r.pensionCountry || !r.pensionType) return null;
  const country = getDTAStatusByCode(r.pensionCountry);
  if (!country) return null;
  return getPensionTreatyResult(country.name, r.pensionType, { isThaiNational });
}

/**
 * Decide how much of one transfer is assessable foreign income.
 * Order of checks follows the RD Q&A: earned before 2024 → not assessable;
 * not resident in the year earned → not assessable; capital → not assessable;
 * then income / mixed.
 */
export function assessRemittance(
  r: RemittanceInput,
  daysInThailandThisYear: number,
  options: { isThaiNational?: boolean } = {}
): RemittanceAssessment {
  const amountThb = money(r.amountThb);
  const out = (status: RemittanceStatus, assessableThb: number, reason: string, ruleId: string): RemittanceAssessment => ({
    id: r.id,
    amountThb,
    assessableThb,
    status,
    reason,
    ruleId,
  });

  if (r.yearEarned === 'pre2024') {
    return out(
      'not_assessable',
      0,
      'Earned before 1 January 2024. Por. 162/2566 excludes this income from the remittance rule.',
      'por161-text'
    );
  }

  const residentWhenEarned: YesNoUnsure =
    r.yearEarned === RULES_TAX_YEAR
      ? isResidentForDays(daysInThailandThisYear)
        ? 'yes'
        : 'no'
      : r.residentInYearEarned;

  if (residentWhenEarned === 'no') {
    return out(
      'not_assessable',
      0,
      `Earned in a year you were in Thailand fewer than ${TAX_RULES.residencyDays.value} days. Per the Revenue Department Q&A, foreign income from a non-resident year is not taxed when brought in.`,
      'residency-tested-in-year-earned'
    );
  }

  if (r.kind === 'capital') {
    return out(
      'not_assessable',
      0,
      'Savings or capital (principal) is not assessable income. Only interest, dividends or gains on it are.',
      'remitted-principal-not-assessable'
    );
  }

  // Pension the treaty makes taxable only in the paying country (added 2026-11-28).
  // For a 'mixed' transfer the income part is that exempt pension, so none of it is assessable.
  const pension = pensionTreatyFor(r, options.isThaiNational ?? false);
  if (pension?.status === 'exempt' && pension.registryId) {
    return out('not_assessable', 0, pension.note, pension.registryId);
  }

  // The user says their treaty exempts a pension the site leaves open (added 2026-11-29).
  if (pension && treatyClaimApplies(pension, r)) {
    return out('claimed_exempt', 0, treatyClaimNote(pension.country, r.treatyClaimArticle!), TREATY_CLAIM_REGISTRY_ID);
  }

  if (r.kind === 'mixed') {
    const stated = r.incomePortionThb !== undefined && Number.isFinite(r.incomePortionThb);
    const portion = stated ? Math.min(money(r.incomePortionThb), amountThb) : amountThb;
    return out(
      'uncertain',
      portion,
      stated
        ? 'Mixed capital and income: only the income/gain part you entered is counted. The Revenue Department leaves the split for you to support from your records.'
        : 'Mixed capital and income with no split entered: the whole amount is counted to be cautious. The Revenue Department gives no ordering rule; the split depends on your records.',
      'mixed-funds-no-ordering-rule'
    );
  }

  if (residentWhenEarned === 'unsure') {
    return out(
      'uncertain',
      amountThb,
      `Counted as taxable to be cautious: you are not sure whether you were in Thailand ${TAX_RULES.residencyDays.value}+ days in the year it was earned.`,
      'residency-tested-in-year-earned'
    );
  }

  if (pension && pension.registryId && (pension.status === 'unclear' || pension.lostToThaiNationality)) {
    return out('uncertain', amountThb, pension.note, pension.registryId);
  }

  return out(
    'assessable',
    amountThb,
    r.incomeType === 'capital_gains'
      ? 'Realised gain earned from 2024 while resident: assessable in the year brought into Thailand (gain only, not the full sale proceeds).'
      : 'Earned from 2024 in a year you were resident: assessable in the year it is brought into Thailand.',
    r.incomeType === 'capital_gains' ? 'capital-gains-computation' : 'por161-text'
  );
}

function buildFlags(input: RemittanceEstimateInput, totalRemitted: number): ComplexityFlag[] {
  const flags: ComplexityFlag[] = [];
  const add = (id: ComplexityFlagId, title: string, detail: string) => {
    if (!flags.some((f) => f.id === id)) flags.push({ id, title, detail });
  };

  const types = new Set<ForeignIncomeType>([
    ...input.foreignIncomeTypes,
    ...input.remittances.filter((r) => money(r.amountThb) > 0).map((r) => r.incomeType),
  ]);

  if (LTR_VISAS.includes(input.visaType)) {
    add(
      'ltr',
      'Long-Term Resident (LTR) visa',
      isLtrForeignIncomeExemptVisa(input.visaType)
        ? 'Your LTR category may exempt foreign income under Royal Decree No. 743. Whether it covers your income and remittances depends on your circumstances, so the main estimate does not apply it.'
        : 'LTR Highly-Skilled Professionals may get a 17% flat rate on qualifying Thai employment income, but no foreign-income exemption. Not applied in this estimate.'
    );
  }

  const hasPre2024 = input.remittances.some((r) => r.yearEarned === 'pre2024' && money(r.amountThb) > 0);
  const hasNewIncome = input.remittances.some(
    (r) => r.yearEarned !== 'pre2024' && r.kind !== 'capital' && money(r.amountThb) > 0
  );
  if (hasPre2024 && hasNewIncome) {
    add(
      'pre2024_mixed_with_new_income',
      'Pre-2024 savings and newer income',
      'You are bringing in both pre-2024 money and income earned from 2024. If they sit in the same account, you may need records showing which part each transfer came from.'
    );
  }

  if (input.remittances.some((r) => r.kind === 'mixed' && money(r.amountThb) > 0)) {
    add(
      'mixed_funds',
      'Mixed capital and income',
      'The Revenue Department says you must assess from the facts which part of a transfer is income and which is capital. There is no fixed ordering rule.'
    );
  }

  if (types.has('capital_gains')) {
    add('capital_gains', 'Capital gains', 'Gains are computed per transaction as sale price minus cost. Cost records and currency matter.');
  }
  if (types.has('rental')) {
    add('rental', 'Foreign rental income', 'Rental income may have expense deductions and foreign tax that affect the Thai figure.');
  }
  if (input.nationality.toUpperCase() === 'US') {
    add(
      'us_citizen',
      'US citizen',
      'US citizens file US returns on worldwide income regardless of residence. The US–Thailand tax treaty and foreign tax credits may apply in both directions.'
    );
  }
  if (totalRemitted > REMITTANCE_CALCULATOR_CONFIG.largeRemittanceFlagThb) {
    add(
      'large_remittance',
      `Remittances over ฿${REMITTANCE_CALCULATOR_CONFIG.largeRemittanceFlagThb.toLocaleString('en-US')}`,
      'Larger transfers are more likely to be reviewed. Planning the timing and source of transfers can matter.'
    );
  }
  if (types.size >= 2) {
    add('multiple_income_types', 'Several income types', 'Different income types can be treated differently for deductions and foreign tax credits.');
  }
  const residencyUnsure = input.remittances.some(
    (r) =>
      money(r.amountThb) > 0 &&
      r.kind !== 'capital' &&
      r.yearEarned !== 'pre2024' &&
      r.yearEarned !== RULES_TAX_YEAR &&
      r.residentInYearEarned === 'unsure'
  );
  if (residencyUnsure) {
    add(
      'residency_uncertain',
      'Residency in an earlier year is unclear',
      `Whether money from an earlier year is taxable depends on whether you spent ${TAX_RULES.residencyDays.value}+ days in Thailand in that year.`
    );
  }
  const pensionTransfers = input.remittances.filter(
    (r) => r.incomeType === 'pension' && r.kind !== 'capital' && money(r.amountThb) > 0
  );
  const pensionOpen = pensionTransfers.some((r) => {
    const p = pensionTreatyFor(r, isThaiNational(input));
    if (p && treatyClaimApplies(p, r)) return false;
    return !p || p.status === 'unclear' || p.status === 'not_reviewed';
  });
  if (pensionOpen) {
    add(
      'pension_treaty',
      'Pension and tax treaty',
      'Some treaties make certain pensions taxable only in the country paying them. For at least one pension, the paying country or type is missing, this site has not reviewed that treaty, or the treaty is unclear, so it is counted as taxable. If you are sure your treaty exempts it, you can mark it exempt and name the article.'
    );
  }
  if (pensionTransfers.some((r) => treatyClaimApplies(pensionTreatyFor(r, isThaiNational(input)), r))) {
    add(
      'treaty_claimed',
      'Treaty exemption you claimed',
      'At least one pension is left out because you said your tax treaty exempts it. This site has not checked that claim. If the Revenue Department does not accept it, the tax would be higher (shown below the estimate).'
    );
  }

  if (money(input.foreignTaxPaidThb) > 0) {
    add(
      'foreign_tax_paid',
      'Foreign tax already paid',
      'A foreign tax credit under a double tax agreement may reduce Thai tax. It is not applied in this estimate.'
    );
  }

  return flags;
}

/** Nationality 'TH' turns off the treaty exemptions that exclude Thai nationals. */
const isThaiNational = (input: RemittanceEstimateInput): boolean => input.nationality.toUpperCase() === 'TH';

export function estimateRemittanceTax(input: RemittanceEstimateInput): RemittanceEstimateResult {
  const result = estimateCore(input);
  if (!result.remittances.some((a) => a.status === 'claimed_exempt')) return result;
  // Same input with every treaty claim withdrawn: the tax if the Revenue Department rejects them.
  const withoutClaims = estimateCore({
    ...input,
    remittances: input.remittances.map((r) => ({ ...r, treatyExemptionClaimed: false })),
  });
  return { ...result, estimatedTaxIfTreatyClaimsFailThb: withoutClaims.estimatedTaxThb };
}

function estimateCore(input: RemittanceEstimateInput): RemittanceEstimateResult {
  const isResident = isResidentForDays(input.daysInThailand);
  const assessed = input.remittances.map((r) =>
    assessRemittance(r, input.daysInThailand, { isThaiNational: isThaiNational(input) })
  );
  const totalRemittedThb = assessed.reduce((s, a) => s + a.amountThb, 0);
  const foreignAssessableThb = assessed.reduce((s, a) => s + a.assessableThb, 0);

  const salary = money(input.thaiIncome.annualSalary);
  const thaiAssessableAfterExpensesThb =
    salary - (salary > 0 ? calculateStandardDeduction(salary) : 0) + money(input.thaiIncome.otherThaiIncome);

  const allowancesAndDeductionsThb =
    TAX_RULES.personalAllowance.value +
    Math.min(money(input.thaiIncome.socialSecurityPaid), TAX_RULES.maxSocialSecurity.value);

  // 65+ income exemption: up to 190,000 THB off total income, taken after the expense deduction
  // as the annual calculator does (calculateFreelancerAllowances). The RD guide does not fix the
  // order; for salary and pension income the tax is the same either way, as any difference falls
  // inside the 0% band (TAX_RULES.md, foreign pension expense deduction; ADVISOR_QUESTIONS.md §2.7).
  const seniorCap = input.isAge65OrOlder ? TAX_RULES.seniorExemption.value : 0;
  const seniorUsed = (incomeAfterExpenses: number) => Math.min(seniorCap, Math.max(0, incomeAfterExpenses));
  const taxable = (incomeAfterExpenses: number) =>
    Math.max(0, incomeAfterExpenses - seniorUsed(incomeAfterExpenses) - allowancesAndDeductionsThb);

  // Assessable pensions for past employment are Section 40(1) income: they share the salary's
  // single 50% / 100,000 THB expense deduction. Other foreign income gets none.
  const employmentPensionThb = assessed.reduce((s, a, i) => {
    const r = input.remittances[i];
    return r.incomeType === 'pension' && getsSalaryExpenseDeduction(r.pensionType) ? s + a.assessableThb : s;
  }, 0);
  const foreignPensionExpenseDeductionThb =
    employmentPensionThb > 0
      ? calculateStandardDeduction(salary + employmentPensionThb) - (salary > 0 ? calculateStandardDeduction(salary) : 0)
      : 0;

  const incomeAfterExpensesThb = thaiAssessableAfterExpensesThb + foreignAssessableThb - foreignPensionExpenseDeductionThb;
  const seniorExemptionThb = seniorUsed(incomeAfterExpensesThb);
  const taxableIncomeThb = taxable(incomeAfterExpensesThb);
  const estimatedTaxThb = calculateThaiTax(taxableIncomeThb);
  const taxOnThaiIncomeOnlyThb = calculateThaiTax(taxable(thaiAssessableAfterExpensesThb));

  const assumptions: Assumption[] = [
    {
      id: 'no-expense-deduction-on-foreign-income',
      text: REMITTANCE_CALCULATOR_CONFIG.applyThaiExpenseDeductionsToForeignIncome
        ? 'Thai flat-rate expense deductions are applied to foreign employment or freelance income.'
        : 'Pensions for past employment (government or employer) get the Section 40(1) expense deduction: 50%, with one 100,000 THB cap shared with your Thai salary. No expense deduction is applied to other foreign income, including state or social-security pensions, whose category the Revenue Department has not stated. If Thai deduction rules apply to that income, your tax could be lower. A qualified advisor can confirm.',
    },
    {
      id: 'only-personal-allowance',
      text: input.isAge65OrOlder
        ? 'Only the 65+ income exemption (up to 190,000 THB), the personal allowance and social security are deducted. Spouse, children, parents, insurance and fund deductions are not included; the Annual Tax Calculator covers them.'
        : 'Only the personal allowance and social security are deducted. Spouse, children, parents, insurance and fund deductions are not included; the Annual Tax Calculator covers them.',
    },
    ...(input.isAge65OrOlder
      ? [
          {
            id: 'senior-exemption-order',
            text: 'The 65+ exemption is taken after the expense deduction. The Revenue Department guide does not say which comes first; for salary and pension income the tax is the same either way.',
          },
        ]
      : []),
    {
      id: 'no-foreign-tax-credit',
      text: 'Foreign tax credits under a double tax agreement are not applied.',
    },
    {
      id: 'thb-at-transfer-date',
      text: 'Amounts should be in baht at the exchange rate on the date the money was brought into Thailand.',
    },
  ];

  return {
    taxYear: RULES_TAX_YEAR,
    residency: { daysInThailand: money(input.daysInThailand), isResident, thresholdDays: TAX_RULES.residencyDays.value },
    remittances: assessed,
    totalRemittedThb,
    foreignAssessableThb,
    thaiAssessableAfterExpensesThb,
    foreignPensionExpenseDeductionThb,
    allowancesAndDeductionsThb,
    seniorExemptionThb,
    taxableIncomeThb,
    estimatedTaxThb,
    bracketBreakdown: getTaxByBracket(taxableIncomeThb),
    taxOnThaiIncomeOnlyThb,
    additionalTaxFromRemittancesThb: estimatedTaxThb - taxOnThaiIncomeOnlyThb,
    estimatedTaxIfLtrExemptionAppliesThb: isLtrForeignIncomeExemptVisa(input.visaType) ? taxOnThaiIncomeOnlyThb : null,
    estimatedTaxIfTreatyClaimsFailThb: null,
    flags: buildFlags(input, totalRemittedThb),
    assumptions,
    gracePeriodIsLaw: TAX_RULES.proposedRemittanceGracePeriod.value,
  };
}
