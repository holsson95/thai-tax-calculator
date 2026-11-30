// Content, metadata and structured data for /tax-free-remittance-calculator/.
// Every FAQ answer cites a source id from src/data/sources.ts. The figures on the page are
// computed by src/utils/taxFreeRemittance.ts from the foreign income calculator's engine.
import type { CalcFaq } from './foreignIncomeCalculatorContent';

const SITE_URL = 'https://mythaitaxes.com';

export const TAX_FREE_REMITTANCE_PATH = '/tax-free-remittance-calculator/';

export const TAX_FREE_REMITTANCE_META = {
  title: 'How Much Can I Bring Into Thailand Tax-Free? | My Thai Taxes',
  description:
    'Find the most pension or foreign income you can bring into Thailand this year with no Thai tax. Applies the 65+ exemption, pension deduction and tax treaties.',
  canonicalUrl: `${SITE_URL}${TAX_FREE_REMITTANCE_PATH}`,
  /** Link preview; source scripts/brand/og-tax-free.html. */
  ogImage: `${SITE_URL}/og-tax-free.png`,
  ogImageAlt:
    'How much can I bring into Thailand tax-free? Example tax-free amounts for 2026: UK workplace pension 310,000 THB under 65 and 500,000 THB at 65+.',
};

export const TAX_FREE_REMITTANCE_FAQS: CalcFaq[] = [
  {
    question: 'Why can I bring in more of a workplace pension than a state pension?',
    answer:
      'The Revenue Department lists pensions for past employment under Section 40(1), the same category as salary, which gets a 50% expense deduction capped at 100,000 THB. It has not said whether foreign state or social-security pensions fall in that category, so this calculator gives them no deduction, to be cautious.',
    sourceId: 'rd-pnd90-guide-2024',
    relatedArticleSlug: 'foreign-pension-income-thailand-tax',
  },
  {
    question: 'Is money above the limit taxed at a flat rate?',
    answer:
      'No. Thai personal income tax is progressive: income above the tax-free amount is taxed at 5% up to 300,000 THB of taxable income, then 10%, 15% and higher bands. The table under the result shows the tax at a few amounts above the limit.',
    sourceId: 'rd-pit-rates',
  },
  {
    question: 'Can I bring in savings on top of the tax-free amount?',
    answer:
      'Yes. Savings and the original amount you invested are not assessable income, and income earned before 1 January 2024 is outside the remittance rule. Only the income or gain part of a transfer counts. Keep records that show where each transfer came from.',
    sourceId: 'rd-section-41-qna',
    relatedArticleSlug: 'mixed-savings-income-transfers-thailand',
  },
  {
    question: 'Do I pay Thai tax on income brought in from a year I was not resident?',
    answer:
      'Per the Revenue Department Q&A, foreign income earned in a year you spent fewer than 180 days in Thailand is not taxed when you bring it in later. This calculator assumes the money was earned this year; use the foreign income calculator for earlier years.',
    sourceId: 'rd-section-41-qna',
  },
];

export const TAX_FREE_REMITTANCE_SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Thailand Tax-Free Remittance Calculator',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    url: TAX_FREE_REMITTANCE_META.canonicalUrl,
    description: TAX_FREE_REMITTANCE_META.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
      'Largest amount of foreign income or pension you can bring in with no Thai tax',
      'Tax treaty pension rules for nine countries',
      '65+ income exemption and the employment-pension expense deduction',
      'Thai tax on amounts above the limit',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: TAX_FREE_REMITTANCE_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  },
];
