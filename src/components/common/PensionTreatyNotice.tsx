import React from 'react';
import type { PensionTreatyResult } from '../../data/dtaCountries';
import { Check } from '../ui/form';
import type { PensionType } from '../../types/freelancerForm';
import { pensionExpenseNote } from '../../data/pensionExpense';
import { canClaimTreatyExemption, TreatyClaimFields } from '../../data/treatyClaim';

const HEADINGS: Record<PensionTreatyResult['status'], string> = {
  exempt: 'Not taxed in Thailand',
  taxable: 'Taxable in Thailand',
  unclear: 'Treaty unclear: counted as taxable',
  not_reviewed: 'Treaty not reviewed: counted as taxable',
};

/**
 * Shows how the paying country's tax treaty treats a pension (tax-data/2026/dta-pensions.json).
 * When the rule has a Thai-national exception and `onThaiNationalChange` is given, asks about it.
 */
const PensionTreatyNotice: React.FC<{
  result: PensionTreatyResult;
  isThaiNational?: boolean;
  onThaiNationalChange?: (value: boolean) => void;
  idPrefix: string;
  /** When given and the pension is taxable in Thailand, also says whether the 40(1) expense deduction applies. */
  pensionType?: PensionType;
  /** The user's own treaty claim. With `onClaimChange`, offered when the treaty result is unclear or not reviewed. */
  claim?: TreatyClaimFields;
  onClaimChange?: (patch: TreatyClaimFields) => void;
}> = ({ result, isThaiNational = false, onThaiNationalChange, idPrefix, pensionType, claim, onClaimChange }) => {
  const askNationality = result.thaiNationalException && onThaiNationalChange;
  const offerClaim = onClaimChange && canClaimTreatyExemption(result);
  const claimed = !!claim?.treatyExemptionClaimed;
  const articleMissing = claimed && !claim?.treatyClaimArticle?.trim();
  return (
    <div
      className={`p-3 ${result.status === 'exempt' ? 'border-2 border-desk' : 'border border-ink/25'}`}
      data-testid={`${idPrefix}-pension-treaty`}
    >
      <p className="text-sm font-medium text-ink">
        {HEADINGS[result.status]}
        {result.article ? ` · ${result.article}` : ''}
      </p>
      <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{result.note}</p>
      {pensionType && result.status !== 'exempt' && (
        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft" data-testid={`${idPrefix}-pension-expense`}>
          {pensionExpenseNote(pensionType)}
        </p>
      )}
      {askNationality && (
        <Check
          id={`${idPrefix}-thai-national`}
          className="mt-3 text-sm"
          checked={isThaiNational}
          onChange={onThaiNationalChange}
        >
          I am a Thai national
        </Check>
      )}
      {offerClaim && (
        <div className="mt-3 border-t border-ink/15 pt-3" data-testid={`${idPrefix}-treaty-claim`}>
          <Check
            id={`${idPrefix}-treaty-claim-check`}
            className="text-sm"
            checked={claimed}
            onChange={(v) => onClaimChange({ treatyExemptionClaimed: v })}
          >
            My treaty makes this pension taxable only in {result.country || 'the paying country'}
          </Check>
          <p className="mt-1 text-xs leading-relaxed text-ink-mute">
            Only tick this if you have checked the treaty, or an adviser has. It leaves the pension out of the Thai
            tax; this site has not checked the claim.
          </p>
          {claimed && (
            <div className="mt-2">
              <label htmlFor={`${idPrefix}-treaty-claim-article`} className="block text-xs font-medium text-ink-soft">
                Treaty article you rely on
              </label>
              <input
                id={`${idPrefix}-treaty-claim-article`}
                type="text"
                maxLength={60}
                className="field-input mt-1"
                placeholder="e.g. Art. 18(2)"
                value={claim?.treatyClaimArticle ?? ''}
                onChange={(e) => onClaimChange({ treatyClaimArticle: e.target.value })}
                aria-invalid={articleMissing}
                aria-describedby={`${idPrefix}-treaty-claim-hint`}
              />
              <p id={`${idPrefix}-treaty-claim-hint`} className="mt-1 text-xs text-ink-mute">
                {articleMissing ? 'Enter the article to apply the claim. Until then the pension is counted.' : 'Shown with the result so you can check it later.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PensionTreatyNotice;
