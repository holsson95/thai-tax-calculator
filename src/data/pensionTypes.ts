import type { PensionType } from '../types/freelancerForm';

/** Pension sub-types offered in both calculators. Treaty treatment per type: dtaCountries.ts PENSION_TREATIES. */
export const PENSION_TYPE_OPTIONS: { value: PensionType; label: string; description: string }[] = [
  {
    value: 'government_service',
    label: 'Government / military service pension',
    description: 'Paid for your own past work for a government, public authority or armed forces (e.g. civil service, military).',
  },
  {
    value: 'social_security',
    label: 'Social security payment',
    description: 'Social security or national insurance benefit (e.g. US Social Security, Canada CPP, German statutory pension).',
  },
  {
    value: 'aged_state_pension',
    label: 'Age / state pension',
    description: 'Age-based state pension (e.g. UK State Pension, Australian Age Pension, Canada OAS).',
  },
  {
    value: 'private_occupational',
    label: 'Private / employer pension',
    description: 'Employer or occupational pension, superannuation or pension fund from past work.',
  },
  { value: 'annuity', label: 'Annuity', description: 'Regular payments from a private annuity contract.' },
  { value: 'other_pension', label: 'Other pension', description: 'Retirement income that fits none of the above.' },
];
