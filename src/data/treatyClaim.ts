import type { PensionTreatyResult } from './dtaCountries';

/**
 * A pension the user says their tax treaty exempts in Thailand (added 2026-11-29).
 *
 * The site only decides a treaty pension question when it has read the treaty and the text settles
 * it (tax-data/2026/dta-pensions.json). For the rest, the 'unclear' and 'not_reviewed' results,
 * the user may mark the pension exempt and name the treaty article they rely on. The calculators
 * then leave it out of Thai tax, label it as the user's own claim that this site has not checked,
 * and show the tax if the claim fails. Not offered when the site's answer is 'exempt' (nothing to
 * claim) or 'taxable' (the site has read the treaty and it does not exempt the pension).
 *
 * Documented in TAX_RULES.md ("2026-11-29 User-claimed treaty exemption") and
 * tax-data/2026/foreign-income.json#user-claimed-pension-treaty-exemption.
 */
export const TREATY_CLAIM_REGISTRY_ID = 'user-claimed-pension-treaty-exemption';

/** The fields a pension line carries for the claim, in both calculators. */
export interface TreatyClaimFields {
  treatyExemptionClaimed?: boolean;
  /** The treaty article the user relies on, e.g. "Art. 18(2)". Required for the claim to apply. */
  treatyClaimArticle?: string;
}

/** True when the site leaves the treaty question open, so the user may claim the exemption. */
export function canClaimTreatyExemption(result: PensionTreatyResult | null | undefined): boolean {
  return !!result && (result.status === 'unclear' || result.status === 'not_reviewed');
}

/** True when the claim is allowed, ticked, and names an article. */
export function treatyClaimApplies(
  result: PensionTreatyResult | null | undefined,
  fields: TreatyClaimFields
): boolean {
  return canClaimTreatyExemption(result) && !!fields.treatyExemptionClaimed && !!fields.treatyClaimArticle?.trim();
}

/** Reason shown on the line when the claim applies. */
export function treatyClaimNote(country: string, article: string): string {
  return `Not counted: you said the ${country}–Thailand treaty (${article.trim()}) makes this pension taxable only in ${country}. This site has not checked that claim. Keep the treaty text and your pension documents in case the Revenue Department asks.`;
}
