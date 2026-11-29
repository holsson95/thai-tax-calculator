import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CalculatorFrame from '../components/calculator/CalculatorFrame';
import { QuestionSheet } from '../components/calculator/reference';
import TaxFreeRemittanceCalculator from '../components/taxFree/TaxFreeRemittanceCalculator';
import { PAGE_LAST_UPDATED } from '../config/contentDates';
import { RULES_TAX_YEAR } from '../config/taxRules';
import { getSourceById } from '../data/sources';
import { getArticleBySlug } from '../data/articles';
import {
  TAX_FREE_REMITTANCE_FAQS,
  TAX_FREE_REMITTANCE_META,
  TAX_FREE_REMITTANCE_SCHEMA,
} from '../data/taxFreeRemittanceContent';
import { findTaxFreeRemittance, TaxFreeInput } from '../utils/taxFreeRemittance';

const inlineLink = 'font-semibold text-desk underline decoration-desk/40 underline-offset-2 hover:decoration-desk';
const thb = (n: number) => `฿${Math.round(n).toLocaleString('en-US')}`;

const NO_THAI_INCOME: TaxFreeInput['thaiIncome'] = { annualSalary: 0, socialSecurityPaid: 0, otherThaiIncome: 0 };
const example = (o: Partial<TaxFreeInput>): TaxFreeInput => ({
  daysInThailand: 200,
  isAge65OrOlder: false,
  nationality: '',
  incomeType: 'pension',
  pensionCountry: 'GB',
  pensionType: 'private_occupational',
  thaiIncome: NO_THAI_INCOME,
  ...o,
});

/** Common cases, computed with the same function as the calculator so the table never drifts. */
const EXAMPLES: { label: string; under65: TaxFreeInput; over65: TaxFreeInput }[] = [
  {
    label: 'UK workplace pension',
    under65: example({}),
    over65: example({ isAge65OrOlder: true }),
  },
  {
    label: 'UK State Pension',
    under65: example({ pensionType: 'aged_state_pension' }),
    over65: example({ pensionType: 'aged_state_pension', isAge65OrOlder: true }),
  },
  {
    label: 'Dividends or interest',
    under65: example({ incomeType: 'dividends_interest', pensionCountry: undefined, pensionType: undefined }),
    over65: example({ incomeType: 'dividends_interest', pensionCountry: undefined, pensionType: undefined, isAge65OrOlder: true }),
  },
  {
    label: 'US Social Security',
    under65: example({ pensionCountry: 'US', pensionType: 'social_security' }),
    over65: example({ pensionCountry: 'US', pensionType: 'social_security', isAge65OrOlder: true }),
  },
];

const cell = (i: TaxFreeInput) => {
  const r = findTaxFreeRemittance(i);
  return r.kind === 'no_limit' ? 'No limit (treaty)' : thb(r.maxTaxFreeThb);
};

const ExamplesSheet: React.FC = () => (
  <section aria-labelledby="tf-examples" className="on-paper bg-paper-white text-ink shadow-sheet-sm lg:sticky lg:top-6">
    <div className="border-b-2 border-desk px-5 py-4 sm:px-6">
      <h2 id="tf-examples" className="display text-xl">
        Tax-free amounts at a glance, {RULES_TAX_YEAR}
      </h2>
    </div>
    <p className="px-5 pt-4 text-[15px] leading-relaxed text-ink-soft sm:px-6">
      A single Thai tax resident with no Thai income and no other deductions, bringing in income earned this year:
    </p>
    <div className="overflow-x-auto px-5 pt-4 sm:px-6">
      <table className="sheet-table" data-testid="tf-examples-table">
        <thead>
          <tr>
            <th scope="col">Income</th>
            <th scope="col" className="!text-right">
              Under 65
            </th>
            <th scope="col" className="!text-right">
              65 or older
            </th>
          </tr>
        </thead>
        <tbody>
          {EXAMPLES.map((e) => (
            <tr key={e.label}>
              <td>{e.label}</td>
              <td className="figure">{cell(e.under65)}</td>
              <td className="figure">{cell(e.over65)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="space-y-2 px-5 py-4 text-sm leading-relaxed text-ink-soft sm:px-6">
      <p>
        How it adds up: the first 150,000 THB of taxable income is taxed at 0%, everyone gets a 60,000 THB personal
        allowance, people aged 65 or older have up to 190,000 THB of income exempt, and a pension for past employment
        gets a 50% expense deduction capped at 100,000 THB. A UK workplace pension at 65+ therefore reaches
        150,000 + 60,000 + 190,000 + 100,000 = 500,000 THB.
      </p>
      <p>
        The calculation is the same one the{' '}
        <Link to="/foreign-income-tax-calculator/" className={inlineLink}>
          foreign income calculator
        </Link>{' '}
        uses; see the{' '}
        <Link to="/methodology/" className={inlineLink}>
          methodology
        </Link>{' '}
        for its sources.
      </p>
    </div>
  </section>
);

const faqItems = TAX_FREE_REMITTANCE_FAQS.map((f) => {
  const source = f.sourceId ? getSourceById(f.sourceId) : undefined;
  const article = f.relatedArticleSlug ? getArticleBySlug(f.relatedArticleSlug) : undefined;
  return {
    q: f.question,
    a: (
      <>
        {f.answer}
        {(source || article) && (
          <span className="mt-2 block text-[13px] text-ink-mute">
            {source && (
              <>
                Source:{' '}
                <a href={source.url} className={inlineLink} target="_blank" rel="noopener noreferrer">
                  {source.organization}: {source.title}
                </a>
              </>
            )}
            {source && article && ' · '}
            {article && (
              <>
                Read more:{' '}
                <Link to={`/articles/${article.slug}/`} className={inlineLink}>
                  {article.title}
                </Link>
              </>
            )}
          </span>
        )}
      </>
    ),
  };
});

const Reference: React.FC = () => (
  <>
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
      <ExamplesSheet />
      <QuestionSheet items={faqItems} />
    </div>
    <p className="mt-10 max-w-prose text-xs leading-relaxed text-ink-mute">
      This calculator gives estimates for information only and is not tax advice. Thai tax rules and their interpretation can
      change; speak to a qualified tax advisor about your situation.
    </p>
  </>
);

const TaxFreeRemittancePage: React.FC = () => (
  <>
    <Helmet>
      <title>{TAX_FREE_REMITTANCE_META.title}</title>
      <meta name="description" content={TAX_FREE_REMITTANCE_META.description} />
      <link rel="canonical" href={TAX_FREE_REMITTANCE_META.canonicalUrl} />
      <meta property="og:title" content={TAX_FREE_REMITTANCE_META.title} />
      <meta property="og:description" content={TAX_FREE_REMITTANCE_META.description} />
      <meta property="og:url" content={TAX_FREE_REMITTANCE_META.canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={TAX_FREE_REMITTANCE_META.ogImage} />
      <meta property="og:image:alt" content={TAX_FREE_REMITTANCE_META.ogImageAlt} />
      <meta name="twitter:image" content={TAX_FREE_REMITTANCE_META.ogImage} />
      {TAX_FREE_REMITTANCE_SCHEMA.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
    <CalculatorFrame
      title="How Much Can I Bring Into Thailand Tax-Free?"
      crumb="Tax-free remittance"
      updated={PAGE_LAST_UPDATED.taxFreeRemittance}
      paper="sky"
      tab={`Tax-free remittance · tax year ${RULES_TAX_YEAR}`}
      intro={
        <>
          Find the most foreign income or pension you can bring into Thailand in {RULES_TAX_YEAR} without paying Thai tax. It
          applies the tax treaty for your pension, the 65+ exemption, the expense deduction on employment pensions and any
          Thai income you have. It runs in your browser; nothing is sent to us.
        </>
      }
      reference={<Reference />}
    >
      <TaxFreeRemittanceCalculator />
    </CalculatorFrame>
  </>
);

export default TaxFreeRemittancePage;
