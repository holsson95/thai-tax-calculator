/**
 * "How much can I bring in without Thai tax?" (added 2026-11-29).
 *
 * No tax rules of its own: it runs the foreign income calculator's engine (estimateRemittanceTax)
 * on a single transfer of income earned this year, and searches for the largest amount that adds
 * no tax on top of the tax on the user's Thai income. Every rule (residency, treaty pensions, the
 * 40(1) expense deduction, the 65+ exemption, allowances, brackets) therefore comes from the same
 * sourced code the main calculator uses, and the two always agree.
 */
import { RULES_TAX_YEAR, TAX_RULES } from '../config/taxRules';
import {
  estimateRemittanceTax,
  ForeignIncomeType,
  RemittanceEstimateInput,
  RemittanceEstimateResult,
  ThaiIncomeInput,
} from './remittanceEstimate';
import type { PensionType } from '../types/freelancerForm';
import type { TreatyClaimFields } from '../data/treatyClaim';

export interface TaxFreeInput extends TreatyClaimFields {
  daysInThailand: number;
  isAge65OrOlder: boolean;
  /** ISO code; 'TH' turns off treaty exemptions that exclude Thai nationals. */
  nationality: string;
  incomeType: ForeignIncomeType;
  pensionCountry?: string;
  pensionType?: PensionType;
  thaiIncome: ThaiIncomeInput;
}

export interface TaxFreeLine {
  label: string;
  amountThb: number;
}

export type TaxFreeResult =
  | {
      /** No limit: this income is not taxed in Thailand when brought in this year. */
      kind: 'no_limit';
      reason: string;
      /** Set when "no limit" rests only on the user's own treaty claim: the limit if that claim fails. */
      ifClaimFailsThb?: number;
    }
  | {
      kind: 'limit';
      /** Largest amount of this income that adds no Thai tax. 0 when Thai income already uses the room. */
      maxTaxFreeThb: number;
      /** How the limit adds up (sums to maxTaxFreeThb when it is above 0). */
      breakdown: TaxFreeLine[];
      /** Tax on your Thai income alone (unchanged by the transfer). */
      taxOnThaiIncomeOnlyThb: number;
      /** Extra Thai tax if you bring in more than the limit. */
      above: { extraThb: number; additionalTaxThb: number }[];
      /** The transfer is counted although the treaty answer is unclear (cautious). */
      treatyUnclear: boolean;
    };

/** Upper bound for the search: far above any amount that could still be tax-free. */
const SEARCH_CEILING_THB = 20_000_000;
export const ABOVE_STEPS_THB = [100_000, 250_000, 500_000];

function estimateFor(input: TaxFreeInput, amountThb: number): RemittanceEstimateResult {
  const estimateInput: RemittanceEstimateInput = {
    daysInThailand: input.daysInThailand,
    visaType: 'regular',
    nationality: input.nationality,
    foreignIncomeTypes: [input.incomeType],
    remittances: [
      {
        id: 'tax-free',
        amountThb,
        yearEarned: RULES_TAX_YEAR,
        kind: 'income',
        incomeType: input.incomeType,
        residentInYearEarned: 'yes',
        ...(input.incomeType === 'pension'
          ? {
              pensionCountry: input.pensionCountry,
              pensionType: input.pensionType,
              treatyExemptionClaimed: input.treatyExemptionClaimed,
              treatyClaimArticle: input.treatyClaimArticle,
            }
          : {}),
      },
    ],
    thaiIncome: input.thaiIncome,
    foreignTaxPaidThb: 0,
    isAge65OrOlder: input.isAge65OrOlder,
  };
  return estimateRemittanceTax(estimateInput);
}

const addsTax = (input: TaxFreeInput, amountThb: number) => estimateFor(input, amountThb).additionalTaxFromRemittancesThb > 0;

export function findTaxFreeRemittance(input: TaxFreeInput): TaxFreeResult {
  // Not assessable at all (non-resident this year, or a treaty-exempt pension): no limit.
  const probe = estimateFor(input, SEARCH_CEILING_THB);
  const assessed = probe.remittances[0];
  if (assessed.assessableThb === 0) {
    if (assessed.status === 'claimed_exempt') {
      const withoutClaim = findTaxFreeRemittance({ ...input, treatyExemptionClaimed: false });
      return {
        kind: 'no_limit',
        reason: assessed.reason,
        ifClaimFailsThb: withoutClaim.kind === 'limit' ? withoutClaim.maxTaxFreeThb : undefined,
      };
    }
    return { kind: 'no_limit', reason: assessed.reason };
  }

  // Largest whole-baht amount that adds no tax. Tax only rises with the amount, so bisect.
  let lo = 0;
  let hi = SEARCH_CEILING_THB;
  if (addsTax(input, 0)) hi = 0;
  while (lo < hi) {
    const mid = Math.floor((lo + hi + 1) / 2);
    if (addsTax(input, mid)) hi = mid - 1;
    else lo = mid;
  }
  const max = lo;
  const at = estimateFor(input, max);

  const breakdown: TaxFreeLine[] = [];
  if (max > 0) {
    const zeroBand = TAX_RULES.bracket0.value.upTo;
    if (at.foreignPensionExpenseDeductionThb > 0)
      breakdown.push({ label: 'Expense deduction on an employment pension (50%, max 100,000)', amountThb: at.foreignPensionExpenseDeductionThb });
    if (at.seniorExemptionThb > 0) breakdown.push({ label: 'Income exemption, age 65+', amountThb: at.seniorExemptionThb });
    breakdown.push({ label: 'Personal allowance and social security', amountThb: at.allowancesAndDeductionsThb });
    breakdown.push({ label: '0% tax band', amountThb: zeroBand });
    const thaiUses = at.thaiAssessableAfterExpensesThb;
    if (thaiUses > 0) breakdown.push({ label: 'Less: used by your Thai income', amountThb: -thaiUses });
  }

  return {
    kind: 'limit',
    maxTaxFreeThb: max,
    breakdown,
    taxOnThaiIncomeOnlyThb: at.taxOnThaiIncomeOnlyThb,
    above: ABOVE_STEPS_THB.map((extraThb) => ({
      extraThb,
      additionalTaxThb: estimateFor(input, max + extraThb).additionalTaxFromRemittancesThb,
    })),
    treatyUnclear: assessed.status === 'uncertain',
  };
}
