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

  it('labels an unreviewed treaty country as counted as taxable', () => {
    render(<Harness entry={pensionEntry({ country: 'France' })} />);
    openEntry();
    expect(screen.getByText(/Treaty not reviewed: counted as taxable/)).toBeInTheDocument();
  });
});
