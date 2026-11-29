import { describe, it, expect, vi } from 'vitest';
import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ForeignIncomeStep from '../ForeignIncomeStep';
import {
  FreelancerFormData,
  ForeignIncomeEntry,
  createDefaultFreelancerFormData,
} from '../../../types/freelancerForm';

vi.mock('../../../services/exchangeRateService', () => ({ getExchangeRate: vi.fn(() => new Promise(() => {})) }));

const pensionEntry = (overrides: Partial<ForeignIncomeEntry> = {}): ForeignIncomeEntry => ({
  id: 'p1',
  amount: 10_000,
  currency: 'GBP',
  amountThb: 330_000,
  dateEarned: '2026-03-01',
  dateRemitted: '2026-04-01',
  foreignTaxPaid: 0,
  description: 'Civil service pension',
  country: 'United Kingdom',
  isPension: true,
  pensionType: 'government_service',
  ...overrides,
});

let latest: FreelancerFormData;
const Harness: React.FC<{ entry: ForeignIncomeEntry }> = ({ entry }) => {
  const [formData, setFormData] = useState<FreelancerFormData>({
    ...createDefaultFreelancerFormData(),
    isThaiResident: true,
    daysInThailand: 200,
    hasForeignIncome: true,
    foreignIncomeEntries: [entry],
  });
  latest = formData;
  return <ForeignIncomeStep formData={formData} setFormData={setFormData} nextStep={() => {}} />;
};

const openEntry = () => fireEvent.click(screen.getByText('#1'));

describe('ForeignIncomeStep — pension treaty notice (dta-pensions.json)', () => {
  it('shows a UK government pension as not taxed, and the Thai-national answer flips it', () => {
    render(<Harness entry={pensionEntry()} />);
    openEntry();
    expect(screen.getByText(/Not taxed in Thailand · Article 19\(2\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('I am a Thai national'));
    expect(latest.isThaiNational).toBe(true);
    expect(screen.getByText(/Taxable in Thailand · Article 19\(2\)/)).toBeInTheDocument();
  });

  it('shows a Canadian employer pension as not taxed (the old message said every non-listed pension was taxable)', () => {
    render(<Harness entry={pensionEntry({ country: 'Canada', pensionType: 'private_occupational' })} />);
    openEntry();
    expect(screen.getByText(/Not taxed in Thailand · Article XVIII/)).toBeInTheDocument();
    expect(screen.queryByText(/is not DTA-exempt/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText('I am a Thai national')).not.toBeInTheDocument();
  });

  it('labels an unclear case as counted as taxable', () => {
    render(<Harness entry={pensionEntry({ country: 'Germany', pensionType: 'social_security' })} />);
    openEntry();
    expect(screen.getByText(/Treaty unclear: counted as taxable/)).toBeInTheDocument();
  });

  it('says whether the 40(1) expense deduction applies to a taxable pension (foreign-pension-expense-deduction)', () => {
    render(<Harness entry={pensionEntry({ pensionType: 'private_occupational' })} />);
    openEntry();
    expect(screen.getByTestId('p1-pension-expense')).toHaveTextContent(/50% expense deduction applies/);
  });

  it('says a state pension gets no expense deduction because its category is unclear', () => {
    render(<Harness entry={pensionEntry({ pensionType: 'aged_state_pension' })} />);
    openEntry();
    expect(screen.getByTestId('p1-pension-expense')).toHaveTextContent(/no expense deduction is applied/);
  });

  it('shows no expense line for a treaty-exempt pension', () => {
    render(<Harness entry={pensionEntry()} />);
    openEntry();
    expect(screen.queryByTestId('p1-pension-expense')).not.toBeInTheDocument();
  });

  it('labels an unreviewed treaty country as counted as taxable', () => {
    render(<Harness entry={pensionEntry({ country: 'France' })} />);
    openEntry();
    expect(screen.getByText(/Treaty not reviewed: counted as taxable/)).toBeInTheDocument();
  });

  it('lets the user claim a treaty exemption for an unclear pension once they name the article', () => {
    render(<Harness entry={pensionEntry({ country: 'Germany', pensionType: 'social_security' })} />);
    openEntry();
    fireEvent.click(screen.getByLabelText(/My treaty makes this pension taxable only in Germany/));
    expect(latest.foreignIncomeEntries[0].treatyExemptionClaimed).toBe(true);
    expect(screen.getByText(/Enter the article to apply the claim/)).toBeInTheDocument();
    expect(screen.getByText('This income is taxable in Thailand')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Treaty article you rely on'), { target: { value: 'Art. 18(2)' } });
    expect(latest.foreignIncomeEntries[0].treatyClaimArticle).toBe('Art. 18(2)');
    expect(screen.getByText(/Treaty exemption you claimed \(Art\. 18\(2\)\): not checked by this site/)).toBeInTheDocument();
  });

  it('does not offer the claim when the treaty exempts or taxes the pension', () => {
    render(<Harness entry={pensionEntry()} />);
    openEntry();
    expect(screen.queryByTestId('p1-treaty-claim')).not.toBeInTheDocument();
  });
});
