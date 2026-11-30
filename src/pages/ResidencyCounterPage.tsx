import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CalculatorFrame from '../components/calculator/CalculatorFrame';
import { QuestionSheet } from '../components/calculator/reference';
import ResidencyCounter from '../components/residency/ResidencyCounter';
import { PAGE_LAST_UPDATED } from '../config/contentDates';
import { RULES_TAX_YEAR } from '../config/taxRules';
import { getSourceById } from '../data/sources';
import { getArticleBySlug } from '../data/articles';
import { RESIDENCY_COUNTER_FAQS, RESIDENCY_COUNTER_META, RESIDENCY_COUNTER_SCHEMA } from '../data/residencyCounterContent';
import { countResidencyDays, ResidencyStatus, Trip } from '../utils/residencyDays';

const inlineLink = 'font-semibold text-desk underline decoration-desk/40 underline-offset-2 hover:decoration-desk';
const Y = RULES_TAX_YEAR;
const P = Y - 1;

const STATUS_LABEL: Record<ResidencyStatus, string> = {
  resident: 'Resident',
  non_resident: 'Not resident',
  depends_on_counting: 'Too close to call',
};

const trips = (...t: [string, string?][]): Trip[] => t.map(([arrival, departure], i) => ({ id: String(i), arrival, departure }));

/** Worked examples, counted with the same function as the counter so the table never drifts. */
export const RESIDENCY_EXAMPLES: { label: string; stays: string; trips: Trip[] }[] = [
  {
    label: 'Winter in Thailand',
    stays: `1 Nov ${P} – 15 Apr, then from 1 Nov`,
    trips: trips([`${P}-11-01`, `${Y}-04-15`], [`${Y}-11-01`]),
  },
  {
    label: 'Two long stays',
    stays: '5 Jan – 31 May and 1 Oct – 30 Nov',
    trips: trips([`${Y}-01-05`, `${Y}-05-31`], [`${Y}-10-01`, `${Y}-11-30`]),
  },
  {
    label: 'Just over the line',
    stays: '1 Jan – 29 Jun',
    trips: trips([`${Y}-01-01`, `${Y}-06-29`]),
  },
  {
    label: 'A border run',
    stays: '1 Feb – 30 Apr, back the same day, to 31 Jul',
    trips: trips([`${Y}-02-01`, `${Y}-04-30`], [`${Y}-04-30`, `${Y}-07-31`]),
  },
];

const exampleCount = (label: string) => countResidencyDays(RESIDENCY_EXAMPLES.find((e) => e.label === label)!.trips, Y);
const justOver = exampleCount('Just over the line');
const borderRun = exampleCount('A border run');

const ExamplesSheet: React.FC = () => (
  <section aria-labelledby="rc-examples" className="on-paper bg-paper-white text-ink shadow-sheet-sm lg:sticky lg:top-6">
    <div className="border-b-2 border-desk px-5 py-4 sm:px-6">
      <h2 id="rc-examples" className="display text-xl">
        Worked examples, {Y}
      </h2>
    </div>
    <div className="overflow-x-auto px-5 pt-4 sm:px-6">
      <table className="sheet-table" data-testid="rc-examples-table">
        <thead>
          <tr>
            <th scope="col">Stays</th>
            <th scope="col" className="!text-right">
              Every day
            </th>
            <th scope="col" className="!text-right">
              Whole days
            </th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          {RESIDENCY_EXAMPLES.map((e) => {
            const r = countResidencyDays(e.trips, Y);
            return (
              <tr key={e.label}>
                <td>
                  <span className="font-semibold">{e.label}</span>
                  <span className="block text-[13px] text-ink-soft">{e.stays}</span>
                </td>
                <td className="figure">{r.anyPart}</td>
                <td className="figure">{r.fullOnly}</td>
                <td>{STATUS_LABEL[r.status]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    <div className="space-y-2 px-5 py-4 text-sm leading-relaxed text-ink-soft sm:px-6">
      <p>
        "Just over the line" is {justOver.anyPart} days if the arrival and departure days count, but {justOver.fullOnly} if
        only whole days count. In the border run, leaving and coming back the same day still counts that day, but a
        whole-day count drops to {borderRun.fullOnly}. Both are too close to rely on.
      </p>
      <p>
        For what changes once you pass 180 days, read{' '}
        <Link to="/articles/understanding-thai-tax-residency/" className={inlineLink}>
          Am I a Thai tax resident?
        </Link>
      </p>
    </div>
  </section>
);

const faqItems = RESIDENCY_COUNTER_FAQS.map((f) => {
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
      This counter is for information only and is not tax advice. How part days are counted is not set out in the law;
      speak to a qualified tax advisor if your count is close to 180 days.
    </p>
  </>
);

const ResidencyCounterPage: React.FC = () => (
  <>
    <Helmet>
      <title>{RESIDENCY_COUNTER_META.title}</title>
      <meta name="description" content={RESIDENCY_COUNTER_META.description} />
      <link rel="canonical" href={RESIDENCY_COUNTER_META.canonicalUrl} />
      <meta property="og:title" content={RESIDENCY_COUNTER_META.title} />
      <meta property="og:description" content={RESIDENCY_COUNTER_META.description} />
      <meta property="og:url" content={RESIDENCY_COUNTER_META.canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={RESIDENCY_COUNTER_META.ogImage} />
      <meta property="og:image:alt" content={RESIDENCY_COUNTER_META.ogImageAlt} />
      <meta name="twitter:image" content={RESIDENCY_COUNTER_META.ogImage} />
      {RESIDENCY_COUNTER_SCHEMA.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
    <CalculatorFrame
      title="Thailand 180-Day Residency Counter"
      crumb="180-day counter"
      updated={PAGE_LAST_UPDATED.residencyCounter}
      paper="sky"
      tab={`180-day counter · tax year ${Y}`}
      intro={
        <>
          Add the dates of your stays to count your days in Thailand in a calendar year. You are a Thai tax resident for the
          year once the total reaches 180, and that decides whether foreign income you bring in can be taxed. It runs in your
          browser; nothing is sent to us.
        </>
      }
      reference={<Reference />}
    >
      <ResidencyCounter />
    </CalculatorFrame>
  </>
);

export default ResidencyCounterPage;
