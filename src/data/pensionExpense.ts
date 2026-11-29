import type { PensionType } from '../types/freelancerForm';
import type { ClassifiedPensionType } from './dtaCountries';

/**
 * Which Section 40 category a foreign pension falls in, and so whether it gets the
 * 40(1) standard expense deduction (50%, one 100,000 THB cap shared with Thai salary).
 *
 * Source: tax-data/2026/foreign-income.json#foreign-pension-expense-deduction
 * (RD PND90 guide 2024 pp. 7-8; RD foreign-sourced income declaration, 2026 edition).
 *  - Pensions for past employment are listed in Section 40(1) ("salary, wage, ... pension").
 *  - Annuities "from wills, other juristic act, court order" are Section 40(3): no flat deduction.
 *  - Foreign state / social-security pensions: no RD text classifies them, so they get no deduction
 *    here (the cautious choice) and the UI says the classification is unclear.
 */
export type PensionExpenseCategory =
  | 'section_40_1_standard_deduction'
  | 'section_40_3_no_flat_deduction'
  | 'unclear';

export const PENSION_EXPENSE_REGISTRY_ID = 'foreign-pension-expense-deduction';

export const PENSION_EXPENSE_CATEGORY: Record<ClassifiedPensionType, PensionExpenseCategory> = {
  government_service: 'section_40_1_standard_deduction',
  private_occupational: 'section_40_1_standard_deduction',
  social_security: 'unclear',
  aged_state_pension: 'unclear',
  annuity: 'section_40_3_no_flat_deduction',
};

/** 'other_pension' or a missing type is unclear. */
export function getPensionExpenseCategory(pensionType: PensionType | undefined): PensionExpenseCategory {
  if (!pensionType || pensionType === 'other_pension') return 'unclear';
  return PENSION_EXPENSE_CATEGORY[pensionType];
}

/** True when the pension counts as Section 40(1) income for the 50% / 100,000 THB deduction. */
export function getsSalaryExpenseDeduction(pensionType: PensionType | undefined): boolean {
  return getPensionExpenseCategory(pensionType) === 'section_40_1_standard_deduction';
}

/** One-line explanation for the UI. */
export function pensionExpenseNote(pensionType: PensionType | undefined): string {
  switch (getPensionExpenseCategory(pensionType)) {
    case 'section_40_1_standard_deduction':
      return 'As a pension for past employment it is Section 40(1) income: the 50% expense deduction applies, with one 100,000 THB cap shared with any Thai salary.';
    case 'section_40_3_no_flat_deduction':
      return 'An annuity is Section 40(3) income, which has no flat expense deduction.';
    default:
      return 'The Revenue Department has not said whether this kind of pension is Section 40(1) income, so no expense deduction is applied. If it is, the 50% deduction (max 100,000 THB) would lower your tax.';
  }
}
