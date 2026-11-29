import React from 'react';
import type { PensionTreatyResult } from '../../data/dtaCountries';
import { Check } from '../ui/form';
import type { PensionType } from '../../types/freelancerForm';
import { pensionExpenseNote } from '../../data/pensionExpense';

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
}> = ({ result, isThaiNational = false, onThaiNationalChange, idPrefix, pensionType }) => {
  const askNationality = result.thaiNationalException && onThaiNationalChange;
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
    </div>
  );
};

export default PensionTreatyNotice;
