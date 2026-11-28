import type { PensionType } from '../types/freelancerForm';

/**
 * Thailand Double Tax Agreement (DTA) country database
 *
 * 61 countries are marked hasDTA: true. Checked name by name on 2026-11-25
 * against the RD's live table (rd.go.th/english/766.html, 'Last updated:
 * 19.10.2026', Status = In force): exactly 61 countries have a full "DTA".
 * The RD table's 62nd country, Saudi Arabia, has only a "DTA (Air Transport)"
 * agreement, which does not cover personal income tax, so it stays
 * hasDTA: false. See tax-data/2026/foreign-income.json#dta-country-list.
 * Source: Thai Revenue Department (rd.go.th/english/766.html)
 *
 * DTAs primarily use the CREDIT METHOD: taxes paid abroad can be
 * credited against Thai tax liability, limited to the Thai tax
 * on that income. DTA relief is NOT automatic — must be claimed.
 */

export interface DTACountry {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  hasDTA: boolean;
  notes?: string; // Special provisions or notes
}

/**
 * All countries with DTA agreements with Thailand
 */
export const DTA_COUNTRIES: DTACountry[] = [
  { code: 'AM', name: 'Armenia', hasDTA: true },
  { code: 'AU', name: 'Australia', hasDTA: true },
  { code: 'AT', name: 'Austria', hasDTA: true },
  { code: 'BH', name: 'Bahrain', hasDTA: true },
  { code: 'BD', name: 'Bangladesh', hasDTA: true },
  { code: 'BY', name: 'Belarus', hasDTA: true },
  { code: 'BE', name: 'Belgium', hasDTA: true },
  { code: 'BG', name: 'Bulgaria', hasDTA: true },
  { code: 'KH', name: 'Cambodia', hasDTA: true },
  { code: 'CA', name: 'Canada', hasDTA: true },
  { code: 'CL', name: 'Chile', hasDTA: true },
  { code: 'CN', name: 'China', hasDTA: true },
  { code: 'CY', name: 'Cyprus', hasDTA: true },
  { code: 'CZ', name: 'Czech Republic', hasDTA: true },
  { code: 'DK', name: 'Denmark', hasDTA: true },
  { code: 'EE', name: 'Estonia', hasDTA: true },
  { code: 'FI', name: 'Finland', hasDTA: true },
  { code: 'FR', name: 'France', hasDTA: true },
  { code: 'DE', name: 'Germany', hasDTA: true },
  { code: 'HK', name: 'Hong Kong', hasDTA: true },
  { code: 'HU', name: 'Hungary', hasDTA: true },
  { code: 'IN', name: 'India', hasDTA: true },
  { code: 'ID', name: 'Indonesia', hasDTA: true },
  { code: 'IE', name: 'Ireland', hasDTA: true },
  { code: 'IL', name: 'Israel', hasDTA: true },
  { code: 'IT', name: 'Italy', hasDTA: true },
  { code: 'JP', name: 'Japan', hasDTA: true },
  { code: 'KR', name: 'South Korea', hasDTA: true },
  { code: 'KW', name: 'Kuwait', hasDTA: true },
  { code: 'LA', name: 'Laos', hasDTA: true },
  { code: 'LU', name: 'Luxembourg', hasDTA: true },
  { code: 'MY', name: 'Malaysia', hasDTA: true },
  { code: 'MU', name: 'Mauritius', hasDTA: true },
  { code: 'MM', name: 'Myanmar', hasDTA: true },
  { code: 'NP', name: 'Nepal', hasDTA: true },
  { code: 'NL', name: 'Netherlands', hasDTA: true },
  { code: 'NZ', name: 'New Zealand', hasDTA: true },
  { code: 'NO', name: 'Norway', hasDTA: true },
  { code: 'OM', name: 'Oman', hasDTA: true },
  { code: 'PK', name: 'Pakistan', hasDTA: true },
  { code: 'PH', name: 'Philippines', hasDTA: true },
  { code: 'PL', name: 'Poland', hasDTA: true },
  { code: 'RO', name: 'Romania', hasDTA: true },
  { code: 'RU', name: 'Russia', hasDTA: true },
  { code: 'SC', name: 'Seychelles', hasDTA: true },
  { code: 'SG', name: 'Singapore', hasDTA: true },
  { code: 'SI', name: 'Slovenia', hasDTA: true },
  { code: 'ZA', name: 'South Africa', hasDTA: true },
  { code: 'ES', name: 'Spain', hasDTA: true },
  { code: 'LK', name: 'Sri Lanka', hasDTA: true },
  { code: 'SE', name: 'Sweden', hasDTA: true },
  { code: 'CH', name: 'Switzerland', hasDTA: true },
  { code: 'TW', name: 'Taiwan', hasDTA: true },
  { code: 'TJ', name: 'Tajikistan', hasDTA: true },
  { code: 'TR', name: 'Turkey', hasDTA: true },
  { code: 'UA', name: 'Ukraine', hasDTA: true },
  { code: 'AE', name: 'United Arab Emirates', hasDTA: true },
  { code: 'GB', name: 'United Kingdom', hasDTA: true },
  { code: 'US', name: 'United States', hasDTA: true, notes: 'US citizens are subject to citizenship-based taxation; consult a tax professional regarding FTC vs. FEIE.' },
  { code: 'UZ', name: 'Uzbekistan', hasDTA: true },
  { code: 'VN', name: 'Vietnam', hasDTA: true },
];

/**
 * Common countries WITHOUT a DTA with Thailand (for informational warnings)
 */
export const NON_DTA_COUNTRIES: DTACountry[] = [
  { code: 'BR', name: 'Brazil', hasDTA: false },
  { code: 'SA', name: 'Saudi Arabia', hasDTA: false },
  { code: 'MX', name: 'Mexico', hasDTA: false },
  { code: 'AR', name: 'Argentina', hasDTA: false },
  { code: 'NG', name: 'Nigeria', hasDTA: false },
  { code: 'KE', name: 'Kenya', hasDTA: false },
  { code: 'EG', name: 'Egypt', hasDTA: false },
  { code: 'QA', name: 'Qatar', hasDTA: false },
  { code: 'PT', name: 'Portugal', hasDTA: false },
  { code: 'GR', name: 'Greece', hasDTA: false },
];

/**
 * All countries combined, sorted alphabetically
 */
export const ALL_COUNTRIES: DTACountry[] = [
  ...DTA_COUNTRIES,
  ...NON_DTA_COUNTRIES,
].sort((a, b) => a.name.localeCompare(b.name));

/**
 * Look up DTA status for a country by name (case-insensitive)
 */
export function getDTAStatus(countryName: string): DTACountry | null {
  const normalized = countryName.trim().toLowerCase();
  return (
    ALL_COUNTRIES.find(c => c.name.toLowerCase() === normalized) || null
  );
}

/**
 * Look up DTA status for a country by ISO code
 */
export function getDTAStatusByCode(code: string): DTACountry | null {
  return ALL_COUNTRIES.find(c => c.code === code.toUpperCase()) || null;
}

/**
 * Check if a country name has a DTA with Thailand
 * Returns null if country is unknown
 */
export function hasDTAWithThailand(countryName: string): boolean | null {
  const country = getDTAStatus(countryName);
  if (!country) return null;
  return country.hasDTA;
}

/**
 * Search countries by partial name match
 */
export function searchCountries(query: string): DTACountry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return ALL_COUNTRIES;
  return ALL_COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(normalized)
  );
}

/**
 * DTA pension rules — how each reviewed treaty allocates the right to tax a
 * pension paid from that country to a Thai tax resident.
 *
 * Source of truth: tax-data/2026/dta-pensions.json (treaty text quoted per
 * article, read 2026-11-28 from the Revenue Department's official English
 * treaty PDFs). `treatment` values here MUST equal that registry's `value`
 * per pension type; src/data/__tests__/dtaPensions.test.ts enforces it.
 *
 * Only `exempt_in_thailand` takes income out of Thai tax. Every other
 * treatment leaves the pension taxable in Thailand when brought in; they
 * differ only in what the user is told (and whether foreign tax should exist).
 * `unclear` is counted as taxable, to be cautious, and says so.
 *
 * Changed 2026-11-28 (approved): before this, only 3 exemptions were known
 * (AU/UK government, US social security) and the Thai-national exception in
 * the AU/UK/US government-pension articles was not applied.
 */
export type PensionTreatment =
  | 'exempt_in_thailand'
  | 'thailand_only'
  | 'both_with_thai_credit'
  | 'no_treaty_article'
  | 'unclear';

/** Pension types a treaty rule is recorded for ('other_pension' never matches a rule). */
export type ClassifiedPensionType = Exclude<PensionType, 'other_pension'>;

export const CLASSIFIED_PENSION_TYPES: ClassifiedPensionType[] = [
  'government_service',
  'social_security',
  'aged_state_pension',
  'private_occupational',
  'annuity',
];

export interface PensionTreatyRule {
  treatment: PensionTreatment;
  /** Treaty article(s) the treatment rests on, e.g. "Article 19(2)". */
  article: string;
  /** Exemption does not apply when the recipient is a Thai national. */
  thaiNationalException?: boolean;
  /** Country-specific detail shown under the general explanation. */
  detail?: string;
}

export interface PensionTreaty {
  /** Must match DTACountry.name exactly. */
  country: string;
  /** Rule id in tax-data/2026/dta-pensions.json. */
  registryId: string;
  rules: Record<ClassifiedPensionType, PensionTreatyRule>;
}

const allTypes = (rule: PensionTreatyRule): Record<ClassifiedPensionType, PensionTreatyRule> => ({
  government_service: rule,
  social_security: rule,
  aged_state_pension: rule,
  private_occupational: rule,
  annuity: rule,
});

export const PENSION_TREATIES: PensionTreaty[] = [
  {
    country: 'United Kingdom',
    registryId: 'dta-pension-united-kingdom',
    rules: {
      ...allTypes({ treatment: 'no_treaty_article', article: 'Article 23(3)' }),
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 19(2)', thaiNationalException: true },
    },
  },
  {
    country: 'Australia',
    registryId: 'dta-pension-australia',
    rules: {
      ...allTypes({ treatment: 'thailand_only', article: 'Article 18' }),
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 19(2)', thaiNationalException: true },
    },
  },
  {
    country: 'United States',
    registryId: 'dta-pension-united-states',
    rules: {
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 21(2)', thaiNationalException: true },
      social_security: { treatment: 'exempt_in_thailand', article: 'Article 20(2)' },
      aged_state_pension: { treatment: 'exempt_in_thailand', article: 'Article 20(2)' },
      private_occupational: {
        treatment: 'thailand_only',
        article: 'Article 20(1)',
        detail: 'Whether IRA or 401(k) withdrawals count as pensions under Article 20(1) is not settled by the treaty text.',
      },
      annuity: { treatment: 'thailand_only', article: 'Article 20(3)' },
    },
  },
  {
    country: 'Canada',
    registryId: 'dta-pension-canada',
    rules: {
      government_service: { treatment: 'exempt_in_thailand', article: 'Article XVIII' },
      private_occupational: {
        treatment: 'exempt_in_thailand',
        article: 'Article XVIII',
        detail:
          'This covers pensions for past employment, such as an employer pension plan. RRSP or RRIF withdrawals are not clearly pensions for past employment; if yours is one, treat it as taxable.',
      },
      social_security: {
        treatment: 'unclear',
        article: 'Articles XVIII and XXI',
        detail:
          'The treaty does not say whether CPP or OAS payments are pensions "for past employment" (Canada-only) or other income (taxable in Thailand too).',
      },
      aged_state_pension: {
        treatment: 'unclear',
        article: 'Articles XVIII and XXI',
        detail:
          'The treaty does not say whether OAS is a pension "for past employment" (Canada-only) or other income (taxable in Thailand too).',
      },
      annuity: { treatment: 'both_with_thai_credit', article: 'Article XXI' },
    },
  },
  {
    country: 'Germany',
    registryId: 'dta-pension-germany',
    rules: {
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 18(2)' },
      social_security: {
        treatment: 'unclear',
        article: 'Article 18',
        detail:
          'The treaty does not settle whether the statutory pension (Deutsche Rentenversicherung) is paid "out of funds created by" the state, which would make it exempt in Thailand.',
      },
      aged_state_pension: {
        treatment: 'unclear',
        article: 'Article 18',
        detail:
          'The treaty does not settle whether the statutory pension (Deutsche Rentenversicherung) is paid "out of funds created by" the state, which would make it exempt in Thailand.',
      },
      private_occupational: {
        treatment: 'thailand_only',
        article: 'Article 18(1)',
        detail:
          'Germany may also tax it if a German employer deducted the payments as a business expense; Thailand then credits the German tax (Article 22(3)).',
      },
      annuity: { treatment: 'thailand_only', article: 'Article 18(1)' },
    },
  },
  {
    country: 'Norway',
    registryId: 'dta-pension-norway',
    rules: allTypes({ treatment: 'thailand_only', article: 'Article 18(1)' }),
  },
  {
    country: 'Poland',
    registryId: 'dta-pension-poland',
    rules: {
      ...allTypes({ treatment: 'no_treaty_article', article: 'Article 21 (as modified by the MLI)' }),
      government_service: { treatment: 'both_with_thai_credit', article: 'Article 18 and MLI Article 5(6)' },
    },
  },
  {
    country: 'Sweden',
    registryId: 'dta-pension-sweden',
    rules: {
      ...allTypes({ treatment: 'both_with_thai_credit', article: 'Articles 21 and 23(2)' }),
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 18(2)', thaiNationalException: true },
    },
  },
  {
    country: 'Austria',
    registryId: 'dta-pension-austria',
    rules: {
      government_service: { treatment: 'exempt_in_thailand', article: 'Article 19(3)', thaiNationalException: true },
      social_security: {
        treatment: 'unclear',
        article: 'Articles 18 and 19(3)',
        detail: 'The treaty does not settle whether the Austrian statutory pension is a government pension (exempt in Thailand) or an employment pension (taxable in Thailand).',
      },
      aged_state_pension: {
        treatment: 'unclear',
        article: 'Articles 18 and 19(3)',
        detail: 'The treaty does not settle whether the Austrian statutory pension is a government pension (exempt in Thailand) or an employment pension (taxable in Thailand).',
      },
      private_occupational: {
        treatment: 'thailand_only',
        article: 'Article 18',
        detail: 'Austria may also tax it if an Austrian employer bears the payments (Article 18(2)).',
      },
      annuity: { treatment: 'unclear', article: 'Article 18', detail: 'The treaty does not say how private annuities are treated.' },
    },
  },
];

export type PensionTreatyStatus = 'exempt' | 'taxable' | 'unclear' | 'not_reviewed';

export interface PensionTreatyResult {
  /** exempt: not taxed in Thailand. Every other status is counted as taxable in Thailand. */
  status: PensionTreatyStatus;
  country: string;
  treatment?: PensionTreatment;
  article?: string;
  registryId?: string;
  /** True when this exemption would apply but for the recipient being a Thai national. */
  lostToThaiNationality?: boolean;
  /** The rule has a Thai-national exception (ask the user about nationality). */
  thaiNationalException?: boolean;
  /** Plain-English explanation for the UI and result reasons. */
  note: string;
}

const findTreaty = (countryName: string): PensionTreaty | undefined => {
  const normalized = countryName.trim().toLowerCase();
  return PENSION_TREATIES.find((t) => t.country.toLowerCase() === normalized);
};

/**
 * How a pension from `countryName` of `pensionType` is treated in Thailand
 * for a Thai tax resident. Country names must match DTACountry.name.
 */
export function getPensionTreatyResult(
  countryName: string,
  pensionType: PensionType | string,
  options: { isThaiNational?: boolean } = {}
): PensionTreatyResult {
  const country = countryName.trim();
  const treaty = findTreaty(country);

  if (!treaty) {
    if (hasDTAWithThailand(country) === false) {
      return {
        status: 'taxable',
        country,
        note: `Thailand has no tax treaty with ${country}, so this pension is taxable in Thailand when brought in, and tax paid in ${country} cannot be credited.`,
      };
    }
    return {
      status: 'not_reviewed',
      country,
      note: `This site has not yet checked how the ${country || 'paying country'}–Thailand treaty treats pensions, so it is counted as taxable in Thailand. Some treaties make certain pensions (often government pensions) taxable only in the paying country; check the treaty's pension and government service articles.`,
    };
  }

  const rule = (treaty.rules as Record<string, PensionTreatyRule | undefined>)[pensionType];
  if (!rule) {
    return {
      status: 'unclear',
      country: treaty.country,
      registryId: treaty.registryId,
      note: `Choose the pension type that fits best to see how the ${treaty.country}–Thailand treaty treats it. Until then it is counted as taxable in Thailand.`,
    };
  }

  const base = {
    country: treaty.country,
    treatment: rule.treatment,
    article: rule.article,
    registryId: treaty.registryId,
    thaiNationalException: rule.thaiNationalException,
  };
  const detail = rule.detail ? ` ${rule.detail}` : '';
  const c = treaty.country;

  switch (rule.treatment) {
    case 'exempt_in_thailand':
      if (rule.thaiNationalException && options.isThaiNational) {
        return {
          ...base,
          status: 'taxable',
          lostToThaiNationality: true,
          note: `The ${c}–Thailand treaty (${rule.article}) makes this pension taxable only in ${c}, except when the recipient is a Thai national living in Thailand. As a Thai national it is taxable in Thailand when brought in, not in ${c}.${detail}`,
        };
      }
      return {
        ...base,
        status: 'exempt',
        note: `Under the ${c}–Thailand treaty (${rule.article}) this pension is taxable only in ${c}. It is not taxed in Thailand, even when brought in.${
          rule.thaiNationalException ? ' This does not apply if you are a Thai national.' : ''
        }${detail}`,
      };
    case 'thailand_only':
      return {
        ...base,
        status: 'taxable',
        note: `Under the ${c}–Thailand treaty (${rule.article}) this pension is taxable in your country of residence. As a Thai tax resident it is taxable in Thailand when brought in.${detail}`,
      };
    case 'both_with_thai_credit':
      return {
        ...base,
        status: 'taxable',
        note: `Under the ${c}–Thailand treaty (${rule.article}) both countries may tax this pension. It is taxable in Thailand when brought in, and tax paid in ${c} can be credited against the Thai tax on it.${detail}`,
      };
    case 'no_treaty_article':
      return {
        ...base,
        status: 'taxable',
        note: `The ${c}–Thailand treaty has no article that covers this pension, so it is taxable in Thailand when brought in. Tax paid in ${c} on it can be credited against the Thai tax on it (${rule.article}).${detail}`,
      };
    case 'unclear':
    default:
      return {
        ...base,
        status: 'unclear',
        note: `The ${c}–Thailand treaty (${rule.article}) does not clearly settle how this pension is taxed. It is counted as taxable in Thailand to be cautious; a tax adviser can confirm.${detail}`,
      };
  }
}

/** Kept for existing callers: the exemption record when the pension is exempt in Thailand, else null. */
export interface PensionDTAExemption {
  country: string;
  pensionType: string;
  dtaArticle: string;
  note: string;
  registryId: string;
}

export function getPensionDTAExemption(
  countryName: string,
  pensionType: string,
  options: { isThaiNational?: boolean } = {}
): PensionDTAExemption | null {
  const r = getPensionTreatyResult(countryName, pensionType, options);
  if (r.status !== 'exempt' || !r.article || !r.registryId) return null;
  return { country: r.country, pensionType, dtaArticle: r.article, note: r.note, registryId: r.registryId };
}
