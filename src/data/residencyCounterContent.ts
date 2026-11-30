// Content, metadata and structured data for /180-day-residency-counter/.
// Every FAQ answer cites a source id from src/data/sources.ts. How part days (arrival and
// departure days) are counted is NOT in any source found (TAX_RULES.md, 2026-11-29): the
// answers say so instead of stating a rule.
import type { CalcFaq } from './foreignIncomeCalculatorContent';

const SITE_URL = 'https://mythaitaxes.com';

export const RESIDENCY_COUNTER_PATH = '/180-day-residency-counter/';

export const RESIDENCY_COUNTER_META = {
  title: 'Thailand 180-Day Tax Residency Counter | My Thai Taxes',
  description:
    'Add your trips to count your days in Thailand this year, see if you reach the 180-day tax residency test, and how many days you have left.',
  canonicalUrl: `${SITE_URL}${RESIDENCY_COUNTER_PATH}`,
  /** Link preview; source scripts/brand/og-residency.html. */
  ogImage: `${SITE_URL}/og-residency.png`,
  ogImageAlt:
    'Am I a Thai tax resident this year? Example: stays of 147 and 61 days add up to 208 days in 2026, a Thai tax resident from 2 November.',
};

export const RESIDENCY_COUNTER_FAQS: CalcFaq[] = [
  {
    question: 'Do days from separate trips add up?',
    answer:
      'Yes. Section 41 of the Revenue Code makes anyone staying in Thailand "for a period or periods aggregating 180 days or more" in a tax year a resident, so every stay in the year counts towards the same total. Section 39 defines the tax year as the calendar year, so the count starts again on 1 January.',
    sourceId: 'rd-section-41',
    relatedArticleSlug: 'understanding-thai-tax-residency',
  },
  {
    question: 'Do my arrival and departure days count?',
    answer:
      'The Revenue Code does not say how a part day is counted, and we have not found Revenue Department guidance on it. This counter therefore shows two counts: every day you were in Thailand at any time (the cautious one), and whole days only. If the two fall on different sides of 180, the result says so; keep your stays well away from 180 days or ask a tax advisor.',
    sourceId: 'rd-section-41',
  },
  {
    question: 'Does my visa type change the count?',
    answer:
      'The Section 41 test is about days spent in Thailand; it does not mention visa type. A retirement, marriage, DTV or tourist visa holder is counted the same way.',
    sourceId: 'rd-section-41',
  },
  {
    question: 'What does being under 180 days mean for my foreign income?',
    answer:
      'Per the Revenue Department Q&A, foreign income earned in a year you were in Thailand for fewer than 180 days is not taxed when you bring it into Thailand, in that year or later. Keep the count for each year, as it decides how that year\'s income is treated.',
    sourceId: 'rd-section-41-qna',
    relatedArticleSlug: 'foreign-income-thailand-tax',
  },
];

export const RESIDENCY_COUNTER_SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Thailand 180-Day Tax Residency Counter',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    url: RESIDENCY_COUNTER_META.canonicalUrl,
    description: RESIDENCY_COUNTER_META.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
      'Counts days in Thailand per calendar year across any number of trips',
      'Shows the count with and without arrival and departure days',
      'Days left before reaching 180 and the date 180 days is reached',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: RESIDENCY_COUNTER_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  },
];
