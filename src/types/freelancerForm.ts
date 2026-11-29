import { TaxFormData } from './taxForm';
import type { TreatyClaimFields } from '../data/treatyClaim';

/**
 * Income types per Thailand Revenue Code sections
 */
export type IncomeType =
  | 'salary_40_1'
  | 'liberal_profession_40_6'
  | 'contractor_40_7'
  | 'business_sales_40_8'
  | 'rental_40_5'
  | 'dividend'
  | 'other';

/**
 * Expense deduction method selection
 */
export type ExpenseMethod = 'auto_compare' | 'force_actual' | 'force_flat';

/**
 * Visa type for tax treatment determination
 * LTR visa holders have special tax benefits:
 * - wealthy_global, wealthy_pensioner, work_from_thailand: Foreign income exempt
 * - highly_skilled: 17% flat rate on Thai employment income
 */
export type VisaType =
  | 'regular'
  | 'ltr_wealthy_global'
  | 'ltr_wealthy_pensioner'
  | 'ltr_work_from_thailand'
  | 'ltr_highly_skilled'
  | 'thailand_privilege'
  | 'other';

/**
 * Pension income type for DTA exemption classification
 * Some pension types are fully exempt from Thai tax under specific DTA articles
 */
export type PensionType =
  | 'government_service'   // Pension for government / military service
  | 'social_security'      // Social security or national insurance benefit
  | 'private_occupational' // Employer / occupational pension, superannuation
  | 'aged_state_pension'   // Age-based state pension
  | 'annuity'              // Private annuity
  | 'other_pension';       // Anything else (never matches a treaty rule)
// How each type is treated per treaty: src/data/dtaCountries.ts PENSION_TREATIES.

/**
 * Foreign income entry with remittance tracking
 * Per 2024+ rules: foreign income taxable if earned on/after 2024-01-01 and remitted to Thailand
 */
export interface ForeignIncomeEntry extends TreatyClaimFields {
  id: string;
  amount: number;
  currency: string;
  amountThb: number; // Converted to THB
  dateEarned: string; // YYYY-MM-DD
  dateRemitted: string | null; // YYYY-MM-DD, null if not remitted
  foreignTaxPaid: number; // In THB — used in credit calculations
  foreignTaxPaidOriginal?: number; // Amount in original currency (for display/input)
  foreignTaxPaidCurrency?: string; // Currency of tax paid (defaults to entry.currency)
  description: string;
  country: string;
  isPension?: boolean;       // True if this is pension income
  pensionType?: PensionType; // Pension sub-type for DTA exemption determination
  /**
   * Only asked when the income was earned in an earlier year than the tax year
   * being calculated: were you in Thailand 180+ days in that year? Missing is
   * treated as 'unsure' (counted as taxable, to be cautious).
   * tax-data/2026/foreign-income.json#residency-tested-in-year-earned
   */
  residentInYearEarned?: 'yes' | 'no' | 'unsure';
  // treatyExemptionClaimed / treatyClaimArticle (TreatyClaimFields): only for a pension whose
  // treaty result is unclear or not reviewed. See src/data/treatyClaim.ts.
}

/**
 * Thai income entry with source tracking
 */
/**
 * What a Section 40(5) rental entry is renting out. Decides the flat-rate
 * expense deduction (30% / 20% / 15% / 10%) and whether the income is VAT-exempt
 * rental of immovable property. Missing means 'building' (the app's behaviour
 * before this field existed).
 */
export type RentalPropertyKind = 'building' | 'agricultural_land' | 'other_land' | 'vehicle' | 'other_property';

export interface ThaiIncomeEntry {
  id: string;
  grossAmount: number;
  incomeType: IncomeType;
  /** Only used when incomeType is 'rental_40_5'. */
  rentalPropertyKind?: RentalPropertyKind;
  withholdingAmount: number;
  monthReceived: number; // 1-12, used for PND94 calculation
  payerName: string;
  description: string;
}

/**
 * Expense entry for actual expense tracking
 */
export interface ExpenseEntry {
  id: string;
  category: ExpenseCategory;
  amount: number;
  hasReceipt: boolean;
  description: string;
  relatedIncomeType?: IncomeType; // Optional link to specific income
}

/**
 * Expense categories for business/freelance expenses
 */
export type ExpenseCategory =
  | 'office_supplies'
  | 'equipment'
  | 'software'
  | 'travel'
  | 'communication'
  | 'professional_services'
  | 'rent'
  | 'utilities'
  | 'marketing'
  | 'insurance'
  | 'other';

/**
 * Extended form data for freelancer tax calculation
 * Extends base TaxFormData with freelancer-specific fields
 */
export interface FreelancerFormData extends Omit<TaxFormData, 'annualIncome'> {
  // Residency determination
  daysInThailand: number;
  isThaiResident: boolean; // Computed: daysInThailand >= 180
  visaType: VisaType; // Visa type for LTR tax benefits
  /**
   * Thai nationality. Several treaties' government-pension exemptions do not
   * apply to a Thai national living in Thailand (e.g. UK/AU/US/SE/AT); see
   * tax-data/2026/dta-pensions.json. Missing = not a Thai national.
   */
  isThaiNational?: boolean;

  // Foreign income tracking
  hasForeignIncome: boolean;
  foreignIncomeEntries: ForeignIncomeEntry[];

  // Thai income (multiple sources replacing single annualIncome)
  thaiIncomeEntries: ThaiIncomeEntry[];

  // Expense deduction method
  expenseMethod: ExpenseMethod;
  actualExpenses: ExpenseEntry[];

  // Computed obligation flags (set during calculation)
  pnd94Required?: boolean;
  pnd94Amount?: number;
  pnd94DueDate?: string;
  vatRegistrationRequired?: boolean;
  vatTurnover?: number;
}

/**
 * PND94 obligation check result
 */
/**
 * How the PND94 half-year tax estimate was built (RD PND94 guide method; see
 * calculatePND94Estimate in src/utils/obligationChecks.ts).
 */
export interface PND94Estimate {
  /** Jan–Jun 40(5)-(8) income before anything is taken off. */
  halfYearIncome: number;
  /** 65+ income exemption used against it (up to 190,000). */
  seniorExemption: number;
  /** halfYearIncome minus seniorExemption. */
  assessableIncome: number;
  /** Flat-rate expense deduction on the assessable part. */
  expenseDeduction: number;
  /** Half-year allowances (personal, spouse, children, parents). */
  allowances: number;
  /** Taxed at the ordinary progressive rates. */
  netIncome: number;
  netIncomeTax: number;
  /** 0.5% of assessable income when it is 120,000 or more, else 0. */
  grossIncomeTax: number;
  /** The greater of netIncomeTax and grossIncomeTax, rounded. */
  provisionalTax: number;
}

export interface PND94Result {
  required: boolean;
  halfYearIncome: number;
  threshold: number;
  provisionalTax: number;
  dueDate: string;
  /** Present when computed by checkPND94Obligation. */
  estimate?: PND94Estimate;
}

/**
 * VAT registration check result
 */
export interface VATResult {
  required: boolean;
  turnover: number;
  threshold: number;
  mustRegisterWithinDays: number;
}

/**
 * Expense comparison result for auto-compare mode
 */
export interface ExpenseComparisonResult {
  flatRateDeduction: number;
  actualDeduction: number;
  recommended: 'flat' | 'actual';
  taxSavings: number;
  flatBreakdown: FlatRateBreakdown[];
  actualBreakdown: ActualExpenseBreakdown[];
}

/**
 * Breakdown of flat-rate deduction by income type
 */
export interface FlatRateBreakdown {
  incomeType: IncomeType;
  grossAmount: number;
  rate: number;
  deduction: number;
}

/**
 * Breakdown of actual expenses by category
 */
export interface ActualExpenseBreakdown {
  category: ExpenseCategory;
  amount: number;
  hasReceipts: boolean;
}

/**
 * Foreign income taxability result
 */
export interface ForeignIncomeTaxability {
  entry: ForeignIncomeEntry;
  isTaxable: boolean;
  reason: string;
  taxableAmount: number;
  foreignTaxCredit: number;
  // DTA information
  hasDTA: boolean | null; // null if country unknown
  dtaCreditAllowed: boolean; // false if no DTA and credit blocked
  dtaCreditDisallowed: number; // amount of credit blocked due to no DTA
  // Pension DTA exemption
  dtaPensionExempt?: boolean;   // true if fully exempt under DTA pension article
  dtaExemptionArticle?: string; // e.g. "Article 19(2)"
  /** True when left out because the user claimed a treaty exemption this site has not checked. */
  userTreatyClaim?: boolean;
}

/**
 * Extended tax calculation result for freelancers
 */
export interface FreelancerTaxResult {
  // Base calculation
  grossIncome: number;
  thaiIncomeTotal: number;
  foreignIncomeTotal: number;
  taxableForeignIncome: number;

  // Deductions
  expenseDeduction: number;
  expenseMethod: ExpenseMethod;
  totalAllowances: number;
  totalDeductions: number;
  /** Social security, insurance, fund and donation deductions after all caps. */
  deductionBreakdown: {
    socialSecurity: number;
    lifeInsurance: number;
    healthInsurance: number;
    pensionFund: number;
    providentFund: number;
    rmf: number;
    ssf: number;
    donations: number;
  };

  // Tax computation
  taxableIncome: number;
  grossTaxBeforeCredits: number;
  withholdingCredits: number;
  foreignTaxCredits: number;
  netTaxPayable: number;
  effectiveRate: number;

  // Obligations
  pnd94: PND94Result;
  vat: VATResult;

  // Detailed breakdowns
  expenseComparison?: ExpenseComparisonResult;
  foreignIncomeTaxability: ForeignIncomeTaxability[];
  /** Taxable foreign employment pensions added to the Section 40(1) base for the 50% / 100,000 deduction. */
  foreignPensionInSalaryDeduction: number;
  incomeByType: Map<IncomeType, number>;

  // LTR visa benefits
  ltrBenefitApplied: boolean;
  ltrFlatRateTax?: number; // Tax calculated at 17% flat rate for LTR Highly Skilled
  ltrForeignIncomeExempt: boolean; // True if foreign income is exempt due to LTR visa

  /** Annual minimum tax (0.5% of non-employment income) — 0 when it does not apply. */
  minimumTax: number;
  /** True when the minimum tax replaced the ordinary progressive tax. */
  minimumTaxApplied: boolean;
}

/**
 * Props interface for freelancer step components
 */
export interface FreelancerStepProps {
  formData: FreelancerFormData;
  setFormData: (data: FreelancerFormData) => void;
  nextStep: (updatedFormData?: FreelancerFormData) => void;
  prevStep?: () => void;
  showValidationErrors?: boolean;
}

/**
 * Creates default FreelancerFormData
 */
export function createDefaultFreelancerFormData(): FreelancerFormData {
  return {
    // Employment (from base)
    employmentType: 'freelancer',

    // Residency
    daysInThailand: 0,
    isThaiResident: false,
    visaType: 'regular',

    // Foreign income
    hasForeignIncome: false,
    foreignIncomeEntries: [],

    // Thai income
    thaiIncomeEntries: [],

    // Social security
    includeSocialSecurity: false,
    socialSecurityContribution: 0,

    // Marital status
    maritalStatus: '',
    spouseHasNoIncome: false,
    isAge65OrOlder: false,

    // Dependents
    children: [],
    childrenEligibilityConfirmed: false,
    numberOfParents: 0,
    parentsEligibilityConfirmed: false,

    // Deductions
    hasLifeInsurance: false,
    lifeInsurance: 0,
    hasHealthInsurance: false,
    healthInsurance: 0,
    hasPensionFund: false,
    pensionFund: 0,
    hasProvidentFund: false,
    providentFund: 0,
    hasRMF: false,
    rmf: 0,
    hasSSF: false,
    ssf: 0,
    hasDonations: false,
    donations: 0,

    // Withholding
    taxWithheld: 0,

    // Expenses
    expenseMethod: 'auto_compare',
    actualExpenses: [],
  };
}

/**
 * Generates a unique ID for list entries
 */
export function generateEntryId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
