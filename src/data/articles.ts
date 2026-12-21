import { calculateThaiTax, getMarginalRate } from '../utils/tax';
import { getTaxExampleById } from './taxExamples';

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  publishedAt: string;
  updatedAt?: string;
  readTime: number;
  category: string;
  sources?: { label: string; url: string }[];
  /**
   * IDs of taxExamples entries (src/data/taxExamples.ts) that directly
   * demonstrate this article's point — curated per-article, not every
   * example that happens to share a topic. Omit when no example fits.
   */
  relatedExamples?: string[];
  /**
   * The calculator this article's readers most need. When set, the article
   * page shows it above the article and in the end-of-article box, instead
   * of the generic link to the annual calculator.
   */
  calculatorCta?: { heading: string; description: string; label: string; to: string };
}

/**
 * Worked example for the "ltr-visa-tax-benefits" article: tax an ordinary
 * resident would pay on ฿3,000,000 of taxable remitted income, computed by
 * the same engine the calculators use, so the article cannot drift from it.
 */
const ltrExample = (() => {
  const taxable = 3_000_000;
  const tax = calculateThaiTax(taxable);
  return { taxable, tax, effectiveRatePercent: (tax / taxable) * 100 };
})();

/** Shared box for articles about bringing foreign income into Thailand. */
const REMITTANCE_CALCULATOR_CTA: Article['calculatorCta'] = {
  heading: 'Bringing money into Thailand? Check what is taxable',
  description:
    'The foreign income calculator goes through each transfer: whether you were resident in the year it was earned, whether it was earned before 2024, and whether it is savings or income. It then estimates the Thai tax, with a bracket breakdown.',
  label: 'Open the foreign income calculator',
  to: '/foreign-income-tax-calculator/',
};

/**
 * Worked-example numbers for the "thai-tax-brackets-explained" article.
 *
 * For the five income levels/pairs that also appear as curated examples on
 * /tax-examples/, this pulls the actual TaxExample record from
 * src/data/taxExamples.ts — so the article and the examples page are reading
 * the SAME computed object, not two independent calls that merely happen to
 * agree today. If an example's income level or engine-computed numbers ever
 * change, this article changes with it automatically.
 *
 * ฿600,000 and ฿2,000,000 have no corresponding curated TaxExample (the
 * curated set covers 400k/1M/5M plus the threshold pair — see TAX_EXAMPLES.md),
 * so those two are computed directly via the same calculateThaiTax /
 * getMarginalRate engine calls instead. Still can't drift from the
 * calculator; just not backed by a shared example object.
 */
function requireExample(id: string) {
  const example = getTaxExampleById(id);
  if (!example) {
    throw new Error(`articles.ts: expected taxExamples entry "${id}" to exist`);
  }
  return {
    taxableIncome: example.taxableIncome,
    tax: example.taxOwed,
    marginalRatePercent: example.marginalRatePercent,
    effectiveRatePercent: example.effectiveRatePercent,
  };
}

function bracketRateRow(taxableIncome: number) {
  const tax = calculateThaiTax(taxableIncome);
  return {
    taxableIncome,
    tax,
    marginalRatePercent: getMarginalRate(taxableIncome) * 100,
    effectiveRatePercent: (tax / taxableIncome) * 100,
  };
}

const row400k = requireExample('lower-income-employee');
const row1M = requireExample('middle-income-employee');
const row5M = requireExample('high-income-employee');
const rowBelowThreshold = requireExample('bracket-threshold-below');
const rowAboveThreshold = requireExample('bracket-threshold-above');
// No curated taxExamples entry for these two — see comment above.
const row600k = bracketRateRow(600000);
const row2M = bracketRateRow(2000000);
const thb = (n: number) => `฿${Math.round(n).toLocaleString('en-US')}`;
const pct = (n: number) => `${n.toFixed(2)}%`;

export const articles: Article[] = [
  {
    slug: 'how-to-use-the-thai-tax-calculator',
    title: 'How to Use the Thai Tax Calculator',
    excerpt: 'A complete guide to calculating your annual tax or monthly withholding, downloading a personal filing packet, and keeping records for future reference.',
    content: `
## What This Calculator Does

The Thai Tax Calculator is a free tool designed to help individuals living and working in Thailand estimate their personal income tax liability and understand what they owe — or may get back — at the end of the tax year.

It supports four employment types commonly found among expats, freelancers, and local residents:

- **Salaried employees** — employed full-time under a Thai employment contract
- **Freelancers and self-employed individuals** — earning income from multiple clients or sources
- **Sole proprietors** — running a registered business under their own name
- **Company owners and directors** — drawing a salary and/or dividends from a Thai company

---

## The Two Calculators

### Annual Tax Calculator

This is the main tool. It walks you through a step-by-step form to calculate your total tax liability for a full calendar year. The questions cover:

- Your employment type and total annual income
- Marital status and spouse income
- Dependents (children, including adopted children, and parents)
- Deductions you're entitled to claim — including life and health insurance premiums, social security contributions, provident fund or RMF/SSF contributions, and charitable donations
- Tax already withheld from your salary or invoices throughout the year
- For freelancers and non-residents: foreign income, tax residency, and any applicable double tax agreements

At the end, you'll see a full breakdown of your taxable income, applicable deductions, tax bracket calculations, total tax owed, and whether you're due a refund or have a remaining balance to pay.

### Monthly Withholding Estimator

This lighter tool helps you check whether the right amount of tax is being deducted from your monthly paycheck. It's useful for:

- Verifying your employer's withholding is correct
- Estimating the impact of a salary change or bonus on your monthly tax
- Planning your cash flow throughout the year

It supports both fixed monthly salaries and variable income, and accounts for bonuses and other payments.

---

## Deductions and Allowances Covered

Both calculators apply Thailand's standard personal income tax allowances:

| Allowance | Amount |
|---|---|
| Personal allowance | 60,000 THB |
| Spouse allowance (no income) | 60,000 THB |
| Age 65+ income exemption | 190,000 THB |
| Child allowance | 30,000 THB per child (adopted children count only while you claim 3 children or fewer in total) |
| 2nd and later legitimate child born 2018 or later | Additional 30,000 THB |
| Parent allowance | 30,000 THB per parent, up to 4 |
| Social security contributions | Up to 10,500 THB (2026) |
| Life insurance premiums | Up to 100,000 THB |
| Health insurance premiums | Up to 25,000 THB |
| Provident fund | Up to 15% of wages, max 500,000 THB |
| Government Pension Fund | Up to 500,000 THB |
| Retirement Mutual Fund (RMF) | Up to 30% of income, max 500,000 THB |
| Super Savings Fund (SSF) | Up to 30% of income, max 200,000 THB |
| All four retirement funds together | Max 500,000 THB |
| Charitable donations | Up to 10% of income after all other deductions |

For salaried employees, a standard employment income deduction of 50% (up to 100,000 THB) is applied automatically. Freelancers get the flat-rate deduction for each income type (or their actual expenses, if higher), and the calculator also applies the Revenue Department's minimum tax of 0.5% on non-salary income when that comes to 5,000 THB or more. It also tells freelancers whether they need to file the PND 94 half-year return or register for VAT.

---

## Downloading Your Filing Packet

After completing the Annual Tax Calculator, you can download a **personal filing packet** as a PDF.

This document is designed to support your annual tax filing — either when completing the PND 90 or PND 91 form yourself, or when working with an accountant or tax agent. It is not an official filing document, but a personal summary and reference tool.

### What the PDF Includes

The filing packet is organized into clearly labeled sections:

1. **Cover summary** — A one-page overview showing your employment type, total income, total tax owed or refund amount, and effective tax rate for the year.
2. **Income breakdown** — A detailed record of all income sources entered, including salary, freelance income, dividends, and any foreign income declared.
3. **Allowances and deductions** — Every allowance and deduction applied to your calculation, with amounts, so you can verify entries and reference them during filing.
4. **Tax calculation** — A step-by-step view of how your tax was calculated, including the progression through Thailand's tax brackets and total withholding already paid.
5. **Supporting documents checklist** — A personalized checklist of the documents you'll likely need to gather before filing — such as employer withholding certificates (50 tawi), insurance receipts, and fund statements. The checklist adjusts based on your specific situation.
6. **Preparer notes** *(freelancers and sole proprietors only)* — Notes on common considerations for self-employed filers, including expense deduction method choices and the PND 94 half-year return.

### How to Use the PDF for Record Keeping

The filing packet is useful beyond just the filing moment:

- **Keep a copy for your records.** Thailand's Revenue Department can audit returns for up to 5 years. Having a clear record of what you declared and why supports your position in the event of any queries.
- **Share with an accountant.** If you use a tax agent or accountant to file on your behalf, the packet gives them a clear picture of your situation before they prepare the official forms.
- **Track year-over-year changes.** Saving packets from each year makes it easy to compare your income, deductions, and tax position over time.
- **Reference during filing.** The checklist page tells you which physical documents to locate before you sit down to file, reducing last-minute scrambling.

---

## Who This Tool Is For

This calculator is intended for:

- **Expats and foreign nationals** living in Thailand who need to understand their filing obligations
- **Freelancers and digital nomads** who earn income from multiple sources and want to estimate what they owe
- **Salaried employees** who want to verify their employer's withholding or plan for year-end
- **Business owners** drawing income from a Thai company
- **Anyone new to the Thai tax system** who wants a clear, guided explanation of how it applies to their situation

---

## Important Notes

This tool provides estimates based on information you enter and standard Thai personal income tax rules. It is intended for general guidance only and does not constitute professional tax advice. For complex situations — particularly those involving foreign income, double tax agreements, or business structures — consider consulting a licensed Thai tax advisor or accountant.

Tax laws can change. Always verify current rates and thresholds with the Thai Revenue Department or a qualified professional before filing.

For the full step-by-step math the calculator runs behind the scenes — gross income through to tax owed — see the [Methodology](/methodology/) page.
    `,
    publishedAt: '2026-02-22',
    readTime: 7,
    category: 'Guide',
    sources: [
      { label: 'Thai Revenue Department (rd.go.th)', url: 'https://www.rd.go.th/english/index-eng.html' },
    ],
    relatedExamples: ['calculator-walkthrough'],
  },
  {
    slug: 'understanding-thai-tax-residency',
    title: 'Am I a Thai Tax Resident? The 180-Day Rule, Explained With Examples',
    excerpt: "Thailand's 180-day residency test, worked day-count examples, why your visa type doesn't decide it, and what changes once you cross the threshold.",
    content: `
Thai tax residency comes down to one test: how many days did you actually spend in Thailand during the calendar year? Not your visa type, not your nationality, not where your money is. This article walks through that test, shows how the day count works with real examples, and explains why the answer matters.

For the broader 2026 system this rule fits into — brackets, foreign income, and filing — see [Thailand Personal Income Tax 2026: The Complete Overview](/thailand-tax-2026/).

## The 180-Day Rule

Under **Section 41 of the Thai Revenue Code**, anyone who stays in Thailand for a period or periods adding up to 180 days or more during a tax year is a Thai tax resident for that year. The same Revenue Code section defines "tax year" as the calendar year — January 1 through December 31, not a 12-month period from your arrival date.

Two things follow directly from the statute's wording:

- **The days can be spread across multiple trips.** The law says "a period or periods aggregating" 180 days — it does not require one unbroken stay. Time in Thailand from separate visits in the same calendar year all adds together.
- **The count resets every January 1.** Residency is determined year by year. Days from last year don't carry over, and neither does anything after December 31.

## How the Day Count Actually Works

Every day you count needs to fall inside the same calendar year (Section 39: "Tax year means calendar year"). Beyond that, the Revenue Code doesn't say how a day of arrival or departure is counted, and we have not found Revenue Department guidance on it. The cautious approach is to count any day you were in Thailand, even briefly, as a full day toward the 180-day total.

If your total is close to 180, the difference matters. The [180-day residency counter](/180-day-residency-counter/) adds up your stays and shows two counts: every day you were in Thailand, and whole days only. When they fall on different sides of 180, it tells you the result is too close to call.

## Worked Examples

These examples apply the statutory rule directly — no edge cases beyond what Section 41 states.

**Example A — One continuous stay.** Someone arrives on January 1 and leaves on August 15 without leaving the country in between: roughly 227 days in a single stretch. That's well past 180 days on its own, so this person is a Thai tax resident for that calendar year.

**Example B — Multiple trips, non-consecutive.** Someone spends March and April in Thailand (61 days), leaves, then returns for July–December (184 days). Total: 245 days across two separate stays. Because the law aggregates "a period or periods," these two trips add together — the gap between them doesn't reset anything. This person is a resident.

**Example C — Crossing the threshold mid-year.** Someone arrives on 1 January 2026 and leaves on 3 July, then spends the rest of the year outside Thailand. That is 184 days counting the arrival and departure days, or 182 counting whole days only, so they pass 180 either way. Once the running total reaches 180, residency for that calendar year is already determined; leaving afterward doesn't undo it. This person is a Thai tax resident for 2026, even though they spent the second half of it elsewhere. Had they left on 30 June instead, the counts would be 181 and 179: too close to call.

**Example D — The visa-length trap.** A visitor holds a visa that allows stays of up to 180 days per entry, and makes three separate entries during one calendar year — 70, 60, and 65 days — totaling 195 days in Thailand for the year. Staying under the per-entry limit each time doesn't matter: the 180-day tax-residency test looks at cumulative days in the calendar year, not at any single visa's stay allowance. This person crosses the tax-residency threshold even though no individual visit came close to it.

## Your Visa Doesn't Decide Your Tax Residency

This is the most common misconception about the 180-day rule, and it's worth stating plainly: **Section 41 determines tax residency by physical presence alone — not by nationality, visa category, or immigration status.**

It doesn't matter whether you're in Thailand on a retirement visa, a DTV, Thailand Privilege (Elite), a work permit, or a tourist visa. None of those change how the 180-day test is applied. A visa's own rules (how long you can stay per entry, when you must report to immigration, and so on) are immigration matters, separate from the tax-residency question. If you've spent 180+ days in Thailand in a calendar year, you meet the tax-residency test regardless of what your visa says — and if you haven't, holding a long-stay visa doesn't make you a tax resident either.

The one narrow exception worth knowing about: certain [LTR visa categories](/articles/ltr-visa-tax-benefits) carry specific foreign-income tax exemptions written into a separate decree. That's a targeted exemption for qualifying LTR holders — it doesn't change how residency itself is determined, and it doesn't extend to other visa types.

## Why Residency Actually Matters

Residency status decides what income Thailand can tax:

- **Non-residents** (under 180 days) are taxed only on Thai-sourced income — money earned from work, business, or assets inside Thailand.
- **Thai tax residents** (180+ days) are taxed on Thai-sourced income *and*, since 1 January 2024, on foreign-sourced income they remit to Thailand.

That second point is a separate rule from residency itself, so it's worth being precise about the relationship: **residency is the gate.** The 2024+ foreign-income rule only applies to you at all if you're a Thai tax resident for the year in question. Non-residents were never taxed on foreign income, before or after 2024, regardless of remittance.

Under Revenue Department Order Por. 161/2566 (effective 1 January 2024), a Thai tax resident's foreign-sourced income earned on or after that date is assessable when remitted to Thailand — in the same year it was earned or any later year. This closed an older rule under which foreign income escaped Thai tax entirely if you waited to remit it in a later calendar year. Income earned before 1 January 2024 continues to follow the old same-year-remittance rule.

This article only covers that rule at the level needed to understand why residency matters. For the full mechanics — what counts as a remittance, capital versus income, documentation — see [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules).

Whether you need to file a return, and at what income threshold, depends on your residency status and income type — see [Thai Tax Return for Expats: PND 90/91 Guide](/articles/expat-guide-filing-thai-taxes) for the specific numbers. If a tax treaty between Thailand and your home country affects your situation, [Double Tax Agreements](/articles/double-tax-agreements-thailand) covers that separately.

## Once You Know Your Residency Status

The examples above are for working out whether you cross the 180-day line. To count your own stays, use the [180-day residency counter](/180-day-residency-counter/). Once you know your residency status, the [Annual Tax Calculator](/annual-tax/) estimates your Thai tax and shows how residency affects the treatment of your foreign income.

## FAQs

### Do the 180 days need to be consecutive?

No. Section 41 counts "a period or periods aggregating" 180 days, so separate trips in the same calendar year add together toward the total — see Example B above.

### Does my visa determine whether I'm a Thai tax resident?

No. Tax residency is based solely on how many days you physically spent in Thailand during the calendar year, regardless of visa type, nationality, or immigration status. See "Your Visa Doesn't Decide Your Tax Residency" above.

### What happens once I reach 180 days during the year?

Once your cumulative days in Thailand for that calendar year reach 180, you're a Thai tax resident for the entire year — leaving the country afterward doesn't change your residency status for that year. See Example C above.

### How does residency affect foreign income?

Only Thai tax residents can be taxed on foreign-sourced income, and only when it's remitted to Thailand. Non-residents are never taxed on foreign income. For residents, foreign income earned on or after 1 January 2024 is taxable when remitted, in any year — see [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules) for the full explanation.
    `,
    publishedAt: '2024-01-15',
    updatedAt: '2026-11-29',
    readTime: 7,
    category: 'Tax Basics',
    sources: [
      { label: 'Thai Revenue Department — Revenue Code Section 41 (Tax Residency)', url: 'https://www.rd.go.th/english/37749.html' },
      { label: 'Mahanakorn Partners Group — Overview of Orders Por. 161/2566 and Por. 162/2566 (secondary source on the 2024+ foreign-income remittance rule)', url: 'https://mahanakornpartners.com/comprehensive-overview-of-order-no-por-161-2566-and-no-por-162-2566-on-personal-income-tax-for-foreign-sourced-income/' },
    ]
  },
  {
    slug: 'maximizing-tax-deductions-thailand',
    title: 'Thailand Tax Deductions 2026: Full Guide for Expats',
    excerpt: 'Every personal allowance, deduction, and credit that lowers your Thai income tax bill — amounts and eligibility rules for 2026, explained simply.',
    content: `
## Personal Allowances

Thailand offers several personal allowances that reduce your taxable income:

### Standard Allowances:
- **Personal Allowance:** 60,000 THB
- **Spouse Allowance:** 60,000 THB (if spouse has no income)
- **Child Allowance:** 30,000 THB per child, plus another 30,000 THB for the 2nd and later legitimate child (by birth order) born in 2018 or later. Adopted children count too, but only while you claim 3 children or fewer in total, and they don't get the extra 30,000 THB
- **Parent Allowance:** 30,000 THB per parent aged 60+ with income under 30,000 THB a year (your own and your spouse's, so up to 4)
- **Age 65+:** the first 190,000 THB of your income is exempt

## Common Deductions

### Social Security
Contributions to Thai social security are deductible up to the maximum contribution amount: 10,500 THB for 2026 (9,000 THB in 2024–2025).

### Life Insurance
Life insurance premiums are deductible up to 100,000 THB annually.

### Health Insurance
Health insurance premiums are deductible up to 25,000 THB annually. Life and health insurance together can't exceed 100,000 THB.

### Retirement Funds
- **SSF (Super Savings Fund):** Up to 30% of income, max 200,000 THB
- **RMF (Retirement Mutual Fund):** Up to 30% of income, max 500,000 THB
- **Provident Fund:** Up to 15% of wages, max 500,000 THB
- **Government Pension Fund:** Up to 500,000 THB
- **Combined limit:** all four together can't exceed 500,000 THB

### Charitable Donations
Donations to approved charities are deductible up to 10% of your income after all the other deductions and allowances.

### Housing Loan Interest
Interest on housing loans is deductible up to 100,000 THB annually. (Our calculator doesn't include this deduction yet, so if you have one, your tax will be lower than its estimate.)

## Tips for Maximizing Deductions

1. **Plan Early:** Many deductions require purchases before year-end
2. **Keep Documentation:** Maintain receipts and certificates
3. **Understand Limits:** Some deductions have combined caps
4. **Consider Timing:** Some investments have minimum holding periods
    `,
    publishedAt: '2024-02-01',
    readTime: 7,
    category: 'Deductions',
    sources: [
      { label: 'Thai Revenue Department — Deductions & Allowances', url: 'https://www.rd.go.th/english/index-eng.html' },
    ],
    relatedExamples: ['deductions-impact'],
  },
  {
    slug: 'thai-tax-brackets-explained',
    title: 'Thai Tax Brackets 2026: What You Pay at Each Income Level',
    excerpt: "Thailand's 2025/2026 tax brackets with worked examples at five income levels — see the real difference between your tax bracket and your effective tax rate.",
    content: `
Being "in the 25% bracket" does not mean 25% of your income goes to tax — that's one of the most common misunderstandings about how Thai income tax works. Thailand's personal income tax is progressive, which means each bracket's rate applies only to the slice of income that falls inside it, not to your entire income. The rate for your top slice is your **marginal rate**. What you actually pay overall, as a share of your income, is your **effective rate** — and it's never higher than your marginal rate, usually significantly lower.

This article shows both numbers side by side, at real income levels, so the difference is concrete rather than abstract.

## Thailand's 2025/2026 Tax Brackets

These brackets apply to **taxable income** — income after allowances and deductions, not your gross salary (more on that below).

| Taxable Income (THB) | Tax Rate |
|---------------------|----------|
| 0 – 150,000 | 0% (exempt) |
| 150,001 – 300,000 | 5% |
| 300,001 – 500,000 | 10% |
| 500,001 – 750,000 | 15% |
| 750,001 – 1,000,000 | 20% |
| 1,000,001 – 2,000,000 | 25% |
| 2,000,001 – 5,000,000 | 30% |
| Over 5,000,000 | 35% |

This table matches the bracket data used by this site's calculator. Our source for it is Sherrings, a Thailand-focused tax advisory (see Sources below), which reports these thresholds and rates as effective since the 2017 tax year — we treat that as a strong secondary source, not a primary government citation. We could not locate a working, current Thai Revenue Department page to confirm it directly: the Department's own English-language bracket page is outdated and still shows pre-2017 figures, so we don't cite it here.

## From Gross Income to Taxable Income

The brackets above don't apply to your salary directly. Taxable income is what's left after:

- **Expense deductions** — a standard deduction for employment income, or actual/flat-rate deductions for freelance and business income
- **Personal and family allowances** — for yourself, a spouse, children, and dependent parents
- **Other deductions** — social security contributions, insurance premiums, retirement fund contributions, and similar items you qualify for

So someone earning ฿1,000,000 gross does not start their bracket calculation at ฿1,000,000 — their taxable income is whatever remains after their own eligible allowances and deductions. How much lower that is depends entirely on individual circumstances (marital status, dependents, insurance premiums, retirement contributions, and so on) — there's no single "typical" reduction. For the specific amounts and eligibility rules, see [Thailand Tax Deductions 2026: Full Guide for Expats](/articles/maximizing-tax-deductions-thailand). Everything below uses taxable income directly, so you can see the bracket mechanics clearly — for your own gross-to-taxable calculation, use the calculator linked at the end of this article.

## Worked Example: ฿600,000 Taxable Income

Here's how ฿600,000 of taxable income moves through the brackets:

| Bracket | Amount in this bracket | Rate | Tax on this slice |
|---|---|---|---|
| 0 – 150,000 | 150,000 | 0% | 0 THB |
| 150,001 – 300,000 | 150,000 | 5% | 7,500 THB |
| 300,001 – 500,000 | 200,000 | 10% | 20,000 THB |
| 500,001 – 600,000 | 100,000 | 15% | 15,000 THB |

**Total tax: ${thb(row600k.tax)}**
**Marginal rate: ${row600k.marginalRatePercent}%** (the rate on the last slice of income)
**Effective rate: ${pct(row600k.effectiveRatePercent)}** (${thb(row600k.tax)} ÷ 600,000)

Notice the gap: this person's marginal rate is ${row600k.marginalRatePercent}%, but they're only handing over ${pct(row600k.effectiveRatePercent)} of their taxable income overall — because most of it was taxed at 0%, 5%, and 10% before the 15% rate ever applied.

## Marginal Rate vs. Effective Rate: Five Income Levels

The gap between marginal and effective rate grows wider as income rises. Here's the same calculation run at five taxable-income levels:

| Taxable income | Estimated tax | Marginal rate | Effective rate |
|---|---:|---:|---:|
| ${thb(row400k.taxableIncome)} | ${thb(row400k.tax)} | ${row400k.marginalRatePercent}% | ${pct(row400k.effectiveRatePercent)} |
| ${thb(row600k.taxableIncome)} | ${thb(row600k.tax)} | ${row600k.marginalRatePercent}% | ${pct(row600k.effectiveRatePercent)} |
| ${thb(row1M.taxableIncome)} | ${thb(row1M.tax)} | ${row1M.marginalRatePercent}% | ${pct(row1M.effectiveRatePercent)} |
| ${thb(row2M.taxableIncome)} | ${thb(row2M.tax)} | ${row2M.marginalRatePercent}% | ${pct(row2M.effectiveRatePercent)} |
| ${thb(row5M.taxableIncome)} | ${thb(row5M.tax)} | ${row5M.marginalRatePercent}% | ${pct(row5M.effectiveRatePercent)} |

Even at ${thb(row5M.taxableIncome)} of taxable income — deep into the 30% bracket — the effective rate is only ${pct(row5M.effectiveRatePercent)}, because every bracket below still applies at its own, lower rate. These are estimates based on taxable income alone, using only the brackets above (no other credits or special cases applied). See more worked examples, including the full gross-income-to-tax flow, on the [Thailand Income Tax Examples](/tax-examples/) page.

## Does Crossing a Bracket Tax Your Whole Income at the Higher Rate?

No — and this is worth showing directly, because it's the source of most "should I turn down this bonus?" anxiety.

Compare ฿999,000 of taxable income to ฿1,001,000 — just ฿2,000 apart, but on opposite sides of the ฿1,000,000 line between the 20% and 25% brackets:

- **฿999,000 taxable income:** tax = ${thb(rowBelowThreshold.tax)} (effective rate ${pct(rowBelowThreshold.effectiveRatePercent)})
- **฿1,001,000 taxable income:** tax = ${thb(rowAboveThreshold.tax)} (effective rate ${pct(rowAboveThreshold.effectiveRatePercent)})

Earning ฿2,000 more costs ${thb(rowAboveThreshold.tax - rowBelowThreshold.tax)} more in tax — not ฿500 (25% of ฿2,000), and nowhere close to pushing the whole ฿1,001,000 into the 25% bracket. That's because only the ฿1,000 above the ฿1,000,000 threshold is taxed at the new 25% rate; the ฿1,000 below it is still taxed at 20%. Crossing into a higher bracket only ever affects the income above the threshold — never the income you'd already earned before it.

## Why Your Tax Bracket Isn't Your Tax Rate

Your "tax bracket" is really just a label for the highest-taxed slice of your income — it tells you the rate that applies to the top portion of what you earn, not the rate applied to your income as a whole. In the examples above, someone with ${thb(row2M.taxableIncome)} of taxable income is "in the ${row2M.marginalRatePercent}% bracket," but their real, blended tax burden is ${pct(row2M.effectiveRatePercent)}. That's the number that matters for budgeting what you actually take home, and it's always lower than your bracket rate for anyone above the first bracket.

## Calculate Your Own Thai Income Tax

Every example above starts from taxable income, not gross salary — your own taxable income depends on your allowances, deductions, and income type. The [Annual Tax Calculator](/annual-tax/) walks through your actual numbers and shows your effective tax rate along with a full bracket-by-bracket breakdown, so you can see exactly which bracket — and which rate — your own income reaches. See [How to Use the Thai Tax Calculator](/articles/how-to-use-the-thai-tax-calculator) for a full walkthrough, or the [Methodology](/methodology/) page for the full gross-to-tax calculation this article's bracket step fits into.

## FAQs

### What's the difference between my marginal tax rate and my effective tax rate?

Your marginal rate is the tax rate on your last (highest) slice of taxable income — it's what "your bracket" refers to. Your effective rate is your total tax divided by your total taxable income, blending every bracket rate that applied along the way. Effective rate is always lower than marginal rate for anyone earning above the first bracket, as shown in the table above.

### Does getting a raise or bonus push my entire salary into a higher tax bracket?

No. A raise or bonus that crosses into a higher bracket only increases the rate on the portion of income above that threshold — everything you were already earning below it keeps being taxed at the same rates as before. See the ฿999,000 vs. ฿1,001,000 example above for the exact numbers.

### Have Thailand's income tax brackets changed for 2026?

As of our last review (September 2026), we haven't found any indication that these brackets have changed — they've applied unchanged since the 2017 tax year, per the secondary source cited below. We don't have a 2026-dated primary government confirmation that no amendment has occurred, so treat this as our best current understanding rather than a guarantee, and check with the Revenue Department or a licensed Thai tax advisor before filing.
    `,
    publishedAt: '2024-02-15',
    updatedAt: '2026-09-07',
    readTime: 6,
    category: 'Tax Basics',
    sources: [
      { label: 'Sherrings — Thailand Personal Income Tax Rates (secondary source; the Revenue Department\'s own English bracket page is outdated and not cited)', url: 'https://sherrings.com/personal-income-tax-rates-thailand.html' },
    ],
    relatedExamples: ['lower-income-employee', 'middle-income-employee', 'high-income-employee'],
  },
  {
    slug: 'expat-guide-filing-thai-taxes',
    title: 'Thai Tax Return for Expats: PND 90/91 Guide',
    excerpt: 'A step-by-step guide for expats on filing a Thai annual tax return using PND 90 or PND 91 — including deadlines, required documents, and how to file online.',
    content: `
## Who Must File?

You must file a Thai tax return if:
- You are a Thai tax resident (180+ days in Thailand)
- Your annual income exceeds 120,000 THB (single) or 220,000 THB (married)
- You have Thai-sourced income subject to tax

## Filing Deadline

The deadline for filing your annual tax return is **March 31** of the following year. For example, 2024 income must be filed by March 31, 2025.

Online filing via the RD Smart Tax app may extend this deadline by 8 days.

## Required Documents

1. **Tax Certificates (Withholding Tax Certificates)**
   - From your employer (Form 50 Tawi)
   - From banks (interest income)
   - From other payers
2. **Personal Documents**
   - Thai ID or passport
   - Tax ID number
3. **Supporting Documents**
   - Marriage certificate (for spouse allowance)
   - Birth certificates (for child allowance)
   - Insurance premium receipts
   - Donation receipts

## Filing Methods

### Online (Recommended)
- RD Smart Tax app
- E-filing via rd.go.th
- Faster processing and longer deadline

### In Person
- Visit your local Revenue Department office
- Bring all original documents
- Submit before March 31

## Common Mistakes to Avoid

1. Missing the deadline
2. Forgetting to claim allowances
3. Not reporting all income sources
4. Incorrect calculations
5. Missing required attachments
    `,
    publishedAt: '2024-03-01',
    readTime: 6,
    category: 'Filing',
    sources: [
      { label: 'Thai Revenue Department — Filing & Forms (PND 90/91)', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'foreign-income-thailand-tax',
    title: 'What Counts as Foreign Income in Thailand — and When Does It Become Taxable?',
    excerpt: 'What foreign income actually means under Thai tax law — employment, investment, rental, and business income — and how residency, the 2024 remittance rule, and specific exemptions decide what you owe.',
    content: `
"Foreign income" is not simply money sitting in a foreign bank account — whether Thailand can tax it depends on three separate questions: where the income was sourced, whether you're a Thai tax resident, and when it was earned versus when it was remitted to Thailand. This article walks through those three questions at a conceptual level. It doesn't replace personalized tax advice for your specific situation.

For the broader 2026 system this fits into — brackets, residency, and filing — see [Thailand Personal Income Tax 2026: The Complete Overview](/thailand-tax-2026/).

## Which Article Do I Need?

This topic spans several pages on this site, each covering a different part of it:

- **Trying to work out whether you're a Thai tax resident?** See [Am I a Thai Tax Resident? The 180-Day Rule, Explained With Examples](/articles/understanding-thai-tax-residency).
- **Trying to understand the 2024+ remittance rule in detail — what counts as a remittance, capital vs. income, practical timing examples?** See [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules).
- **Bringing money into Thailand and want to know what is taxable?** Use the [foreign income calculator](/foreign-income-tax-calculator/). It checks each transfer for the earned date, residency in the year earned, and savings vs. income.
- **Want to estimate your whole year's tax?** Use the [Annual Tax Calculator](/annual-tax/).

This page is the conceptual starting point: what foreign income is, what types exist, and at a high level when it becomes a Thai tax question.

## What Counts as Foreign Income?

"Foreign-sourced" income means the income itself was generated outside Thailand — as opposed to "Thai-sourced" income, generated from work, assets, or business activity inside Thailand. The distinction matters because it's the first of the three questions above, before residency or remittance timing even come into play.

| Type | Example of foreign-sourced income | Example of Thai-sourced income |
|---|---|---|
| Employment | Salary for work performed outside Thailand for a foreign employer | Salary for employment services performed in Thailand |
| Investment | Dividends or interest from foreign investments | Dividends or interest from Thai investments |
| Rental | Rent from property located outside Thailand | Rent from property located in Thailand |
| Business | Income from a business carried on outside Thailand | Income from business activities carried on in Thailand |

These examples illustrate the general concept, not an exhaustive legal test. Sourcing can depend on specific facts — for example, where the work was physically performed, where a company is managed, or how a particular treaty defines a type of income — and some situations are genuinely fact-specific rather than a simple lookup. If your situation is not a clear-cut case, that's a reason to get advice on your specific facts rather than to assume a category applies.

**Employment income needs special care.** The employer's country alone does not necessarily determine the source of employment income — where the work is physically performed can matter. Someone who works remotely from Thailand for a foreign employer is not automatically earning "foreign income" just because the paycheck comes from abroad; income for services performed in Thailand can be Thai-sourced even when the employer is not. This is one of the most common misconceptions about foreign income.

## Quick Test: Is This Foreign-Sourced Income?

The table below is a practical orientation tool for common situations — not a substitute for applying the full rules to your own facts, and not a database of every possible scenario.

| Scenario | Category | What to check next |
|---|---|---|
| Dividends or interest from a foreign brokerage account | Generally foreign-sourced | Once foreign-sourced, whether it's taxable depends on residency and remittance — see below |
| Rent from a property located outside Thailand | Generally foreign-sourced | Same as above |
| Interest from a Thai bank account | Generally Thai-sourced | Taxable in Thailand regardless of residency or remittance — the 2024+ rule doesn't apply, because it was never foreign income |
| Salary from a foreign employer, work performed physically in Thailand | Fact-specific | Where the work was performed can matter more than where the employer is based — see the employment income note above |
| Savings accumulated before you became a Thai tax resident | Not necessarily income — capital/income distinction matters | This isn't a sourcing question at all; see the capital vs. income point below and the [remittance rules article](/articles/transferring-money-to-thailand-tax-rules) |
| Foreign pension income | Treaty-specific | Depends on the pension type and the specific DTA — see the exceptions section below |
| Foreign income earned before 1 January 2024, remitted in a later year | Foreign-sourced, but the old timing rule applies | See "What Changed on 1 January 2024" below |
| Income from a business carried on outside Thailand | Generally foreign-sourced | Same as the first two rows — residency and remittance decide taxability from there |

### The Three Questions

Once you have a sense of whether income is foreign-sourced, three questions decide whether Thailand can tax it:

1. **Where did the income come from?** Foreign-sourced or Thai-sourced — the table above is a starting point.
2. **Were you a Thai tax resident when it mattered?** The foreign-income remittance rules only apply to Thai tax residents. See [Am I a Thai Tax Resident?](/articles/understanding-thai-tax-residency)
3. **When was it earned, and when was it remitted?** The 1 January 2024 dividing line decides which timing rule applies. See [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules)

## Why Thai Tax Residency Matters

Foreign income only becomes a Thai tax question at all if you're a Thai tax resident. Under **Section 41 of the Thai Revenue Code**, a person who stays in Thailand for 180 days or more in a calendar year is treated as a Thai tax resident for that year. Physical presence is the relevant test for this rule — it is not the only thing that can matter for every possible tax question, but it is what determines residency under Section 41, regardless of visa type or nationality.

Non-residents are taxed only on Thai-sourced income, never on foreign income, regardless of remittance. For the full 180-day test, worked day-count examples, and why visa type doesn't decide residency, see [Am I a Thai Tax Resident?](/articles/understanding-thai-tax-residency)

## What Changed on 1 January 2024

**Before 1 January 2024**, foreign-sourced income of a Thai tax resident generally became subject to Thai tax only when it was remitted to Thailand in the same calendar year it was earned. Income earned one year and brought into Thailand the following year escaped this rule entirely.

**From 1 January 2024**, under **Por. 161/2566**, foreign-sourced income earned by a Thai tax resident on or after that date can be subject to Thai tax when remitted to Thailand — even if the remittance happens in a later year. A clarifying order, Por. 162/2566, confirms that income earned before 1 January 2024 keeps the old same-year-remittance treatment, even if it's remitted in 2024 or later.

In short: the earned date decides which rule applies, and remittance is still what triggers the tax. Whether the current English legal terminology for Por. 161/2566 is best described as an "Order" or a "Circular" varies between sources; this article uses the instrument number rather than guessing at a label.

For what actually counts as a "remittance," how capital is distinguished from income, and worked timing examples, see [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules) — that article covers the mechanics in full; this one only needs the rule itself.

## Exceptions Worth Knowing About

A blanket "some exemptions apply" isn't useful on its own, so here are the specific ones this project has verified:

- **Qualifying LTR visa holders.** The Wealthy Global Citizen, Wealthy Pensioner, and Work-from-Thailand Professional LTR visa categories are exempt from Thai tax on foreign-sourced income that is remitted to Thailand, subject to maintaining the visa's BOI-prescribed qualifications. This is specific to these three LTR categories — it does not extend to other visa types, and it applies to remitted income, not to foreign income regardless of remittance.
- **Certain treaty pension provisions.** Some pensions are taxable only in the country paying them, under the pension article of the relevant Double Tax Agreement — but this is not uniform. Under the US-Thailand treaty, for example, government and social-security pensions are taxable only in the source country, while ordinary private pensions are taxable only in the country of residence (Thailand, for a Thai resident) — the opposite treatment. Canada's treaty makes even private employment pensions taxable only in Canada, while Norway's makes every pension, government ones included, taxable only in Thailand. Several treaties also drop the government-pension exemption for Thai nationals. Whether a given pension is exempt depends on the pension type, the specific treaty and sometimes your nationality. See [How Foreign Pensions Are Taxed in Thailand](/articles/foreign-pension-income-thailand-tax) for country- and pension-type-specific detail.
- **Capital, as distinct from income.** Money that is capital rather than income was never subject to income tax in the first place — this isn't an exemption, it's a different concept. Savings accumulated before you became a Thai tax resident, for instance, are capital. Whether a specific amount is capital or income can require factual analysis and documentation; the [remittance rules article](/articles/transferring-money-to-thailand-tax-rules) covers this distinction in more depth.

## Foreign Tax Credits

Where a Double Tax Agreement between Thailand and the source country applies, foreign tax already paid on the same income may reduce the Thai tax owed on it, subject to that treaty's specific rules and limitations — you generally shouldn't end up paying full tax on the same income twice, though the mechanism and limits vary by treaty rather than working identically for every country. Under the US-Thailand treaty, for example, the credit is capped at the lesser of the foreign tax actually paid and the Thai tax attributable to that same income. That specific formula is a feature of that treaty's text, not a rule that automatically applies the same way under every DTA Thailand has. See [Thai Double Tax Treaties: Protecting Expats](/articles/double-tax-agreements-thailand) for how DTAs and foreign tax credits work in general.

## If You Answered...

- **"I don't know whether I'm a Thai tax resident."** → [Am I a Thai Tax Resident?](/articles/understanding-thai-tax-residency)
- **"I know it's foreign income, but I'm confused about bringing it into Thailand."** → [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules)
- **"I paid tax overseas and want to know about credits."** → [Thai Double Tax Treaties: Protecting Expats](/articles/double-tax-agreements-thailand)
- **"I want to know whether my transfers are taxable."** → [Foreign income calculator](/foreign-income-tax-calculator/)
- **"I want to estimate my full-year Thai tax."** → [Annual Tax Calculator](/annual-tax/)

## Worked Example: LTR vs. an Ordinary Visa

Two Thai tax residents each remit foreign pension income. One holds a qualifying LTR Wealthy Pensioner visa and is exempt on that remitted income. The other holds an ordinary long-stay visa (for example, a retirement visa) with no such exemption, and the general residency-and-remittance rules apply. The exemption follows from the specific LTR visa category — not from being a long-term resident or retiree in general, and not from holding any particular non-LTR visa.

## Using the Calculators

For money you bring into Thailand, start with the [foreign income calculator](/foreign-income-tax-calculator/). You list each transfer and it asks the questions this page describes (when the money was earned, whether you were resident that year, and whether it is savings or income), then estimates the Thai tax with a bracket breakdown.

Once you know which of your income is foreign-sourced and have a sense of whether the rules above apply to it, the [Annual Tax Calculator](/annual-tax/) can estimate your Thai tax position. It accepts foreign-income entries with the country, date earned, date remitted, and foreign tax paid, and applies the 2024+ earned-date rule, DTA foreign tax credit logic, and the LTR exemption where applicable, automatically. Both calculators ask for the paying country and pension type of a pension and apply the treaty rules for the nine treaties covered in [How Foreign Pensions Are Taxed in Thailand](/articles/foreign-pension-income-thailand-tax) (UK, US, Australia, Canada, Germany, Norway, Poland, Sweden, Austria). For other countries, and for the few cases those treaties leave unsettled, they count the pension as taxable and say so. The calculators compute tax on what you tell them is income — they don't determine for you whether a particular transfer is capital or income. That judgment call is yours to make first.
    `,
    publishedAt: '2024-03-15',
    updatedAt: '2026-11-28',
    readTime: 7,
    calculatorCta: REMITTANCE_CALCULATOR_CTA,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Revenue Code Section 41 (Tax Residency)', url: 'https://www.rd.go.th/english/37749.html' },
      { label: 'Mahanakorn Partners Group — Overview of Orders Por. 161/2566 and Por. 162/2566', url: 'https://mahanakornpartners.com/comprehensive-overview-of-order-no-por-161-2566-and-no-por-162-2566-on-personal-income-tax-for-foreign-sourced-income/' },
      { label: 'Thai Revenue Department — Q&A on foreign income under Section 41 paragraph 2 (Thai)', url: 'https://www.rd.go.th/fileadmin/user_upload/porphor/PIT_Sec41_Paragraph2_QnA.pdf' },
      { label: 'Royal Decree No. 743 B.E. 2565 — LTR Visa Tax Provisions', url: 'https://ltr.boi.go.th/documents/Royal%20Decree%20issued%20under%20the%20Revenue%20Code%20No.743%20(EN).pdf' },
      { label: 'US–Thailand Double Taxation Convention (treaty text)', url: 'https://www.irs.gov/pub/irs-trty/thailand.pdf' },
    ],
    relatedExamples: ['foreign-income-remittance-timing'],
  },
  {
    slug: 'social-security-contributions-thailand',
    title: 'Thai Social Security Contributions Explained',
    excerpt: 'Everything you need to know about Thai social security contributions — how much you pay, what benefits you receive, and how it interacts with your income tax.',
    content: `
## Overview

Thailand's social security system provides coverage for employees in companies with one or more employees. Contributions are shared between employer and employee.

## Contribution Rates

| Party | Contribution Rate | Maximum Monthly Contribution |
|-------|------------------|------------------------------|
| Employee | 5% | 875 THB |
| Employer | 5% | 875 THB |
| Government | 2.75% | - |

The maximum wage base for contributions is 17,500 THB per month.

## 2026 Changes

Starting January 2026, the social security contribution ceiling increased significantly:

|  Max   | Before 2026 | From 2026 |
|--|-------------|-----------|
| Maximum wage base | 15,000 THB | 17,500 THB |
| Maximum employee contribution | 750 THB/month | 875 THB/month |
| Maximum annual deduction | 9,000 THB | 10,500 THB |

### What This Means for You

- **Higher earners pay more:** If you earn over 15,000 THB/month, your contributions increased
- **Better benefits:** Higher contributions support improved social security coverage
- **Tax deduction increased:** You can now deduct up to 10,500 THB annually instead of 9,000 THB

## Coverage Benefits

### Medical Care
- Outpatient and inpatient treatment
- Dental care (limited)
- Maternity benefits

### Disability
- Monthly payments for work-related disabilities
- Non-work related disability coverage

### Death Benefits
- Funeral grant
- Survivor benefits

### Unemployment
- 30-50% of salary for up to 6 months
- Requires minimum contribution period

### Retirement
- Monthly pension after age 55
- Requires minimum 180 months of contributions

## Tax Treatment

Social security contributions are:
- Deductible from your taxable income
- Limited to actual contributions (max 10,500 THB a year from 2026; 9,000 THB in 2024 and 2025)

## For Expats

- Mandatory for employees of Thai companies
- Exemptions may apply under bilateral agreements
- Benefits continue after leaving employment (subject to conditions)
    `,
    publishedAt: '2025-01-15',
    readTime: 6,
    category: 'Employment',
    sources: [
      { label: 'Social Security Office of Thailand (sso.go.th)', url: 'https://www.sso.go.th/' },
      { label: 'Thai Revenue Department — Social Security Deduction', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'freelancer-tax-guide-thailand',
    title: 'Thai Tax Guide for Freelancers',
    excerpt: 'Complete guide to Thai tax as a freelancer — income types, deductions, withholding tax, PND filing deadlines, and tips for staying compliant in Thailand.',
    content: `
## Freelancing in Thailand

Whether you're a digital nomad, consultant, or independent professional, understanding your tax obligations is essential for compliance and financial planning.

For the broader 2026 system this guide fits into — brackets, residency, foreign income, and filing — see [Thailand Personal Income Tax 2026: The Complete Overview](/thailand-tax-2026/).

## Income Categories for Freelancers

Thai tax law classifies income into categories under Section 40 of the Revenue Code. As a freelancer, your income likely falls under one of these:

### Section 40(2) - Employment-like Services
- Contract work resembling employment
- Fees for services with specific deliverables

### Section 40(6) - Liberal Professions
- Lawyers, accountants, engineers, architects, fine artists, and the medical professions
- Flat-rate deduction: 30% (60% for the medical professions)
- Performers and athletes are not 40(6); their fees are business income under 40(8)

### Section 40(7) - Contractors
- Construction and installation work where you supply the essential materials
- Flat-rate deduction: 60%

### Section 40(8) - Business Income
- Trading, selling goods
- General services and consulting
- Flat-rate deduction: 60%

## Expense Deductions

You have two options for expense deductions:

### Flat-Rate Method
- Simple, no documentation required
- Fixed percentage based on income type
- Best for those with low actual expenses

### Actual Expense Method
- Requires detailed records and receipts
- Better if actual expenses exceed flat rate
- Must maintain proper accounting

## Filing Requirements

### PND90 (Annual Return)
- Due by March 31 (or April 8 online)
- Required if income exceeds 60,000 THB (single) or 120,000 THB (married)
- Minimum tax: if your non-salary income is 1,000,000 THB or more, you pay at least 0.5% of it, even if your deductions bring the normal tax lower

### PND94 (Mid-Year Return)
- Due by September 30
- Required for income received January-June exceeding thresholds
- Acts as prepayment toward annual tax

## Tips for Freelancers

1. **Track Everything:** Keep receipts and records for all business expenses
2. **Set Aside Tax Money:** Reserve 10-20% of income for taxes
3. **Understand Withholding:** Clients may withhold 3% tax at source
4. **Consider Registration:** Formal business registration may offer benefits
    `,
    publishedAt: '2024-04-15',
    readTime: 8,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — Revenue Code Section 40', url: 'https://www.rd.go.th/english/index-eng.html' },
    ],
    relatedExamples: ['freelancer-business-income'],
  },
  {
    slug: 'flat-rate-vs-actual-expenses',
    title: 'Flat-Rate vs Actual Expenses: Which Is Better?',
    excerpt: 'Learn how to choose between Thailand\'s flat-rate and actual expense deduction methods to legally minimise your tax bill as a freelancer or sole proprietor.',
    content: `
## Understanding Your Options

Thai tax law allows self-employed individuals and freelancers to choose between two expense deduction methods. Choosing wisely can significantly reduce your tax bill.

## Flat-Rate Deduction

### How It Works
The government allows a fixed percentage deduction based on your income type, no questions asked.

### Flat-Rate Percentages by Income Type

| Income Type | Section | Flat Rate |
|------------|---------|-----------|
| Liberal Professions (medical) | 40(6) | 60% |
| Liberal Professions (legal, accounting, engineering, architecture, fine arts) | 40(6) | 30% |
| Contractors (supplying materials) | 40(7) | 60% |
| Business/Trading | 40(8) | 60% |
| Rental: houses, buildings, vehicles | 40(5) | 30% |
| Rental: agricultural land | 40(5) | 20% |
| Rental: other land | 40(5) | 15% |
| Rental: other property | 40(5) | 10% |

### Pros:
- Simple, no documentation needed
- Guaranteed deduction percentage
- Less administrative burden

### Cons:
- May be lower than actual expenses
- One-size-fits-all approach
- Can't claim specific high expenses

## Actual Expense Deduction

### How It Works
Deduct your real business expenses with proper documentation.

### Eligible Expenses:
- Office rent and utilities
- Equipment and supplies
- Professional services (accounting, legal)
- Travel for business purposes
- Marketing and advertising
- Software and subscriptions
- Internet and phone (business portion)

### Pros:
- Potentially higher deductions
- Reflects true business costs
- Fair for high-expense businesses

### Cons:
- Requires meticulous record-keeping
- Subject to audit scrutiny
- More time-consuming

## How to Choose

### Use Flat-Rate When:
- Your actual expenses are below the flat rate
- You have poor expense documentation
- You want simplicity over optimization
- You're just starting out

### Use Actual Expenses When:
- Your expenses exceed the flat rate
- You have good accounting systems
- You have significant equipment costs
- You rent expensive office space

## Example Comparison

**Scenario:** A single accountant (Section 40(6), 30% flat rate) earning 1,000,000 THB, with 450,000 THB of documented expenses and no deductions other than the 60,000 THB personal allowance.

| Method | Deduction | Taxable Income | Tax |
|--------|-----------|----------------|-----|
| Flat-Rate (30%) | 300,000 THB | 640,000 THB | 48,500 THB |
| Actual Expenses | 450,000 THB | 490,000 THB | 26,500 THB |

**Winner:** Actual expenses save 22,000 THB in tax, but only if every baht is backed by receipts. (Either way the tax is above the 5,000 THB minimum tax of 0.5% of income, so the minimum doesn't apply.)

## Our Calculator's Auto-Compare Feature

Our calculator automatically computes both methods and shows you which option results in lower taxes, taking the guesswork out of the decision.
    `,
    publishedAt: '2024-05-01',
    readTime: 7,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — Expense Deductions for Self-Employed', url: 'https://www.rd.go.th/english/index-eng.html' },
    ],
    relatedExamples: ['freelancer-business-income'],
  },
  {
    slug: 'pnd94-mid-year-tax-filing',
    title: 'PND 94: Mid-Year Tax Filing for Thai Freelancers',
    excerpt: 'Learn when and how to file your PND 94 mid-year return as a self-employed person in Thailand — deadlines, how to calculate your liability, and common mistakes.',
    content: `
## What is PND94?

PND94 is a mid-year tax return required for individuals with income from certain categories, primarily self-employed and business income (Sections 40(5) through 40(8)).

## Who Must File PND94?

You must file PND94 if:
- You received income under Sections 40(5), 40(6), 40(7), or 40(8)
- Your income from January to June exceeds:
  - **60,000 THB** if single
  - **120,000 THB** if married and your spouse has no income

## Filing Deadline

**September 30** of the same tax year.

For income received January-June 2026, file by September 30, 2026.

Online filing via RD Smart Tax may extend this by 8 days.

## How PND94 Works

PND94 taxes the income you actually received from January to June. It does not project the rest of the year. Following the Revenue Department's PND94 guide:

### Step 1: Add Up January–June Income
Total the 40(5)–40(8) income you received from January 1 to June 30. If you're 65 or over, the first 190,000 THB is exempt.

### Step 2: Deduct Expenses
Use the flat rate for each income type (for example 30% for liberal professions, 60% for business income) or your actual expenses.

### Step 3: Deduct Half Your Allowances
Allowances are halved for the half-year: 30,000 THB personal, 30,000 THB for a spouse with no income, 15,000 THB per child and 15,000 THB per parent. Insurance, fund and social security payments count at the amount you actually paid from January to June.

### Step 4: Apply the Normal Tax Rates
The ordinary progressive rates (0% up to 150,000 THB, then 5%, 10% and so on) apply to what's left.

### Step 5: Check the Minimum Tax
If your January–June 40(5)–40(8) income is 120,000 THB or more, the tax is at least 0.5% of that income.

## Example Calculations

**A single accountant (40(6)) with 400,000 THB of fees from January to June:**

| Step | Amount |
|---|---|
| January–June income | 400,000 THB |
| Less 30% flat-rate expenses | −120,000 THB |
| Less half personal allowance | −30,000 THB |
| Net income | 250,000 THB |
| Tax at normal rates | 5,000 THB |
| Minimum tax (0.5% × 400,000) | 2,000 THB |
| **PND94 tax due** | **5,000 THB** |

**The same 400,000 THB as business income (40(8), 60% flat rate):** net income is 400,000 − 240,000 − 30,000 = 130,000 THB, which is inside the 0% band. The tax at normal rates is zero, so the 0.5% minimum applies: **2,000 THB**.

The PND94 estimate in our calculator follows these steps. It leaves out insurance and fund payments made in January–June, because it doesn't ask for them, so your real figure can be a little lower.

## What Happens at Year-End?

When you file PND90 (annual return):
- Your actual annual income is calculated
- PND94 payment is credited against your total tax
- You either pay the difference or receive a refund

## Common Mistakes to Avoid

1. **Missing the deadline:** Penalties apply for late filing
2. **Leaving out income:** PND94 covers all 40(5)–40(8) income actually received in January–June
3. **Forgetting to file:** PND94 is separate from your annual return
4. **Not claiming deductions:** Insurance, fund and social security payments made in January–June reduce the half-year tax

## Tips for Freelancers

- Set calendar reminders for September 30
- Keep running totals of income throughout the year
- Save money monthly for tax payments
- Remember the PND94 payment is credited against your annual PND90 tax, so it's a prepayment, not an extra tax
    `,
    publishedAt: '2024-05-15',
    readTime: 6,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — PND 94 Form & Mid-Year Filing', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'withholding-tax-freelancers-thailand',
    title: 'Withholding Tax for Thai Freelancers',
    excerpt: 'How to track, document, and claim credit for withholding tax deducted by your Thai clients, reducing what you owe when you file your annual return.',
    content: `
## Understanding Withholding Tax

When Thai companies pay freelancers, they're often required to withhold tax at source and remit it to the Revenue Department on your behalf.

## Standard Withholding Rates

| Income Type | Withholding Rate |
|-------------|------------------|
| Service fees (40(2)) | 3% |
| Professional fees (40(6)) | 3% |
| Contractor payments (40(7)) | 3% |
| Advertising services | 2% |
| Transport services | 1% |
| Rental payments | 5% |

## How It Works

### Example:
You invoice a Thai company 100,000 THB for consulting services.

| Item | Amount |
|------|--------|
| Invoice total | 100,000 THB |
| Withholding tax (3%) | 3,000 THB |
| Amount received | 97,000 THB |

The company sends the 3,000 THB to the Revenue Department under your tax ID.

## Withholding Tax Certificates

### What to Collect
Request a **Withholding Tax Certificate (50 Tawi)** from every client who withholds tax.

### Information on the Certificate:
- Your name and tax ID
- Payer's name and tax ID
- Income amount
- Tax withheld
- Date of payment

### Why It Matters
Without certificates, you cannot claim credit for tax already paid!

## Claiming Your Credit

When filing your annual return:

1. **Total all withholding certificates**
2. **Enter total on PND90** in the withholding tax section
3. **Attach certificates** to your filing (or keep for records if filing online)
4. **Receive credit** against your calculated tax liability

## Refund Scenarios

If withholding tax exceeds your actual tax liability, you're entitled to a refund.

### Example:
A single accountant (Section 40(6)) earns 500,000 THB in fees, all from Thai companies that withhold 3%.
- Tax withheld: 15,000 THB
- Actual tax owed: 7,000 THB (500,000 − 150,000 flat-rate expenses − 60,000 personal allowance = 290,000 taxable)
- **Refund due: 8,000 THB**

## Best Practices

1. **Request certificates immediately** after payment
2. **Verify tax ID** is correct on certificates
3. **Keep copies** of all certificates
4. **Track monthly** in a spreadsheet
5. **Reconcile annually** before filing

## What If a Client Won't Withhold?

Some clients, especially individuals or small businesses, may not withhold tax. In these cases:
- You're responsible for reporting full income
- No withholding credit available
- You'll pay full tax at filing time

## International Clients

Foreign clients typically don't withhold Thai tax. You must:
- Report full income received
- Pay tax at filing time
- No withholding credit applies
    `,
    publishedAt: '2024-06-01',
    readTime: 7,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — Withholding Tax', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'vat-registration-freelancers',
    title: 'VAT Registration for Freelancers in Thailand',
    excerpt: 'Understanding VAT registration requirements, thresholds, and implications for high-earning freelancers in Thailand.',
    content: `
## VAT Basics

Value Added Tax (VAT) in Thailand is 7% (a reduced rate, currently extended to 30 September 2027; the rate in the Revenue Code is 10%) and applies to the sale of goods and services. Most freelancers start exempt but must register once they exceed the threshold.

## The 1.8 Million THB Threshold

You **must register for VAT** if your annual turnover exceeds **1,800,000 THB**.

### What Counts as Turnover?
- Gross income from services
- Sales of goods
- Rent from vehicles, equipment and other movable property
- Before any expense deductions

### What Doesn't Count
- Salary from an employer
- Dividends
- Rent from houses, condos, other buildings and land: rental of immovable property is VAT-exempt under Section 81 of the Revenue Code

### Timeline:
Register within 30 days of exceeding the threshold.

## Voluntary Registration

You can register for VAT even below the threshold if:
- Your clients prefer working with VAT-registered suppliers
- You want to claim input VAT credits
- You're building toward the threshold

## How VAT Works for Freelancers

### Collecting VAT (Output Tax)
Add 7% VAT to your invoices:
- Service fee: 100,000 THB
- VAT (7%): 7,000 THB
- **Invoice total: 107,000 THB**

### Claiming VAT (Input Tax)
Recover VAT paid on business expenses:
- Office supplies: 10,700 THB (including 700 THB VAT)
- You can claim back the 700 THB

### Net VAT Payment
| Item | Amount |
|------|--------|
| VAT collected | 7,000 THB |
| VAT paid on expenses | 700 THB |
| **Net VAT due** | **6,300 THB** |

## Filing Requirements

### PP30 Monthly Return
- Due by the 15th of the following month
- Report all sales and purchases
- Pay net VAT due

### Record Keeping
- Maintain purchase and sales journals
- Keep tax invoices for 5 years
- Issue proper tax invoices to clients

## Implications of VAT Registration

### Pros:
- Claim input VAT on business purchases
- Professional image with corporate clients
- Required for government contracts

### Cons:
- Administrative burden
- Monthly filing requirements
- Cash flow impact (collect then remit)
- Penalties for non-compliance

## Avoiding Common Pitfalls

1. **Monitor your income** monthly to anticipate threshold
2. **Register on time** - late registration has penalties
3. **Issue proper invoices** with all required information
4. **File monthly** even if no transactions
5. **Keep immaculate records** for audits

## When to Get Help

Consider hiring an accountant if:
- You're approaching the threshold
- VAT calculations confuse you
- You have complex expense claims
- You want to focus on your work, not paperwork
    `,
    publishedAt: '2024-06-15',
    readTime: 8,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — VAT Registration', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'digital-nomad-taxes-thailand',
    title: 'Thai Taxes for Digital Nomads and Remote Workers',
    excerpt: 'Tax guide for digital nomads in Thailand — covering residency rules, what foreign income is taxable, and how remote workers can stay compliant.',
    content: `
## The Digital Nomad Reality

Many remote workers live in Thailand while earning from foreign clients or employers. The tax implications can be complex.

## Key Questions to Answer

1. Are you a Thai tax resident? (180+ days)
2. Where is your income sourced?
3. Do you bring money into Thailand?
4. Do you have a valid work permit?

## Tax Residency Impact

### If You're a Thai Tax Resident (180+ Days):

**Pre-2024 Rule:**
Foreign income was taxable only if:
- Earned abroad AND
- Remitted to Thailand in the same year

**2024 Onwards (Order Por. 161/2566):**
Foreign income is taxable when brought into Thailand, in that year or any later year, if it was earned on or after 1 January 2024 in a year you were a Thai tax resident. Income earned before 2024 keeps the old rule (Por. 162/2566), and savings are not income. Check your own transfers with the [foreign income calculator](/foreign-income-tax-calculator/).

### If You're a Non-Resident (<180 Days):
- Only Thai-sourced income is taxable
- Foreign income generally not taxable in Thailand

## Common Scenarios

### Scenario 1: Remote Employee of Foreign Company
- Working from Thailand for a US company
- Paid into a US bank account
- **Thai tax:** Potentially taxable if remitted to Thailand as a resident

### Scenario 2: Freelancer with International Clients
- Multiple clients from various countries
- Paid via PayPal/Wise to Thai account
- **Thai tax:** Likely taxable as income brought into Thailand

### Scenario 3: Digital Nomad, <180 Days
- Moves between countries
- Not a Thai tax resident
- **Thai tax:** Generally no obligation for foreign income

## Practical Considerations

### Banking and Remittances
- Money transferred to Thai accounts = remittance
- ATM withdrawals from foreign cards = remittance
- Credit card payments in Thailand = grey area

### Documentation
- Track days in Thailand carefully
- Keep records of income sources
- Document when income was earned vs. remitted

## Tax Planning Strategies

### Legal Approaches:
1. **Stay under 180 days** if your situation allows
2. **Time remittances** strategically (pre-2024 income may be exempt)
3. **Use tax treaties** if your home country has one with Thailand
4. **Claim foreign tax credits** for taxes paid elsewhere

### What NOT to Do:
- Don't assume "no one checks" - enforcement is increasing
- Don't ignore filing requirements
- Don't mix earned years if you can document separately

## Work Permit Considerations

Technically, working remotely in Thailand requires a work permit. This is a legal grey area that many digital nomads navigate, but it's separate from tax obligations.

Tax obligations exist regardless of work permit status.

## Getting Professional Help

Given the complexity, consider consulting:
- A Thai tax accountant familiar with expat issues
- An international tax advisor
- Your home country's tax authority for treaty benefits

## The Bottom Line

Digital nomad taxation is evolving. Thailand is increasing enforcement on foreign income. Plan carefully, document thoroughly, and consider professional advice for your specific situation.
    `,
    publishedAt: '2024-07-01',
    updatedAt: '2026-11-24',
    readTime: 9,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Foreign Income & Remittance Rules', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'freelancer-record-keeping-thailand',
    title: 'Record Keeping for Thai Freelancers',
    excerpt: 'Essential record-keeping for Thai freelancers — what to save, how long to keep it, and how good records help you claim more deductions and handle a tax audit.',
    content: `
## Why Records Matter

Good record keeping helps you:
- Claim maximum legitimate deductions
- File accurate tax returns
- Survive a Revenue Department audit
- Make informed business decisions

## What to Keep

### Income Records
- Invoices issued to all clients
- Payment receipts and bank statements
- Withholding tax certificates (50 Tawi)
- Contracts and agreements

### Expense Records
- Receipts for all business purchases
- Tax invoices (for VAT purposes)
- Bank and credit card statements
- Utility bills (business portion)

### Supporting Documents
- Travel records and itineraries
- Meeting notes and project records
- Time tracking logs
- Mileage logs for vehicle expenses

## How Long to Keep Records

| Record Type | Retention Period |
|-------------|------------------|
| General tax records | 5 years |
| VAT records | 5 years |
| Asset purchase records | Life of asset + 5 years |
| Contracts | Duration + 5 years |

## Organizing Your Records

### Digital System (Recommended)
1. **Cloud storage** - Google Drive, Dropbox, or similar
2. **Folder structure:**
   \`\`\`
   2024/
   ├── Income/
   │   ├── Invoices/
   │   └── Withholding_Certificates/
   ├── Expenses/
   │   ├── Office/
   │   ├── Equipment/
   │   ├── Travel/
   │   └── Services/
   └── Banking/
   \`\`\`
3. **Scan receipts** immediately (use phone apps)
4. **Name files consistently** (YYYY-MM-DD_Vendor_Amount)

### Physical Records
- Keep originals in labeled folders
- Store in a safe, dry location
- Consider a fireproof safe for critical documents

## Monthly Routine

### Week 1: Collect
- Gather all receipts from the previous month
- Download bank statements
- Collect withholding certificates

### Week 2: Organize
- Scan and file physical receipts
- Categorize expenses
- Update your tracking spreadsheet

### Week 3: Reconcile
- Match bank transactions to receipts
- Identify missing documentation
- Follow up on outstanding invoices

### Week 4: Review
- Check income vs. expenses
- Estimate tax liability
- Adjust pricing or spending if needed

## Tools for Freelancers

### Accounting Software
- Wave (free)
- QuickBooks
- Xero
- Zoho Books

### Receipt Scanning
- Expensify
- Receipt Bank
- Adobe Scan (free)

### Spreadsheets
A simple Google Sheet can work:
| Date | Description | Category | Amount | VAT | Receipt |
|------|-------------|----------|--------|-----|---------|
| 2024-01-15 | Office supplies | Office | 500 | 33 | Yes |

## Audit Survival Tips

If the Revenue Department requests documentation:
1. **Stay calm** - audits are routine
2. **Respond promptly** to requests
3. **Provide organized records** - good organization shows professionalism
4. **Be honest** - never fabricate or alter documents
5. **Get help** - consider hiring an accountant for audit support

## Common Record-Keeping Mistakes

1. **Mixing personal and business** expenses
2. **Throwing away receipts** too soon
3. **Not backing up** digital records
4. **Waiting until tax time** to organize
5. **Keeping incomplete records** (missing dates, amounts, or purposes)
    `,
    publishedAt: '2024-07-15',
    readTime: 8,
    category: 'Freelance',
    sources: [
      { label: 'Thai Revenue Department — Record Keeping Requirements', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'double-tax-agreements-thailand',
    title: 'Thai Double Tax Treaties: Protecting Expats',
    excerpt: 'Understand how Thailand\'s 61 double tax agreements work, who can claim foreign tax credits, and how to avoid paying tax twice on the same income.',
    content: `
## What is a Double Tax Agreement (DTA)?

A Double Tax Agreement (DTA) — also called a tax treaty — is a bilateral agreement between two countries designed to prevent the same income from being taxed twice. Thailand has DTAs in force with 61 countries (plus an air-transport-only agreement with Saudi Arabia, which doesn't cover personal income), one of the largest treaty networks in Southeast Asia.

For expats, DTAs are the primary legal tool to reduce or eliminate the risk of paying tax on the same income in both Thailand and your home country.

## Why DTAs Matter More After 2024

Prior to January 1, 2024, Thailand only taxed foreign income remitted in the same year it was earned. You could legally defer bringing money in until the following year and pay no Thai tax. That loophole is now closed.

**Under the new rules (effective January 1, 2024):**
- Foreign income earned on or after 1 January 2024, in a year you were a Thai tax resident, is taxable when brought into Thailand, even in a later year (Por. 161/2566)
- Income earned before 2024 is not caught by the new rule (Por. 162/2566)
- DTAs are now the primary tool to avoid double taxation on income that is caught. The [foreign income calculator](/foreign-income-tax-calculator/) shows which transfers are

## How the Foreign Tax Credit Works

Most of Thailand's DTAs use the **credit method**, meaning:

1. You pay tax in the source country (where income was earned)
2. You declare the income in Thailand
3. You claim a credit for taxes already paid abroad
4. The credit reduces (or eliminates) your Thai tax on that income

**Important limits:**
- The credit cannot exceed the Thai tax on that specific income
- If foreign tax rate > Thai rate, the excess cannot be refunded
- Credit only applies to income-type taxes (not VAT, sales tax, etc.)

### Example Calculation

You earn $50,000 (approx. 1.75 million THB) from a US employer in 2026, are a Thai tax resident, and bring all of it into Thailand the same year. This example uses our calculator's cautious approach to foreign income: only the 60,000 THB personal allowance is deducted, with no expense deduction.

| Item | Amount |
|------|--------|
| Foreign income brought in | 1,750,000 THB |
| Less personal allowance | −60,000 THB |
| Taxable income | 1,690,000 THB |
| Thai tax on this income | 287,500 THB |
| US federal income tax paid | 170,000 THB |
| Foreign tax credit | 170,000 THB (the lower of US tax paid and Thai tax on the income) |
| **Additional Thai tax owed** | **117,500 THB** |

Without the DTA, you would owe the full 287,500 THB on top of US taxes.

## Thailand's 61 DTA Countries

Thailand has tax treaties with the following countries:

**Asia & Pacific:** Australia, Bangladesh, Cambodia, China, Hong Kong, India, Indonesia, Japan, Laos, Malaysia, Mauritius, Myanmar, Nepal, New Zealand, Pakistan, Philippines, Singapore, South Korea, Sri Lanka, Taiwan, Vietnam

**Europe:** Armenia, Austria, Belarus, Belgium, Bulgaria, Cyprus, Czech Republic, Denmark, Estonia, Finland, France, Germany, Hungary, Ireland, Israel, Italy, Luxembourg, Netherlands, Norway, Poland, Romania, Russia, Seychelles, Slovenia, South Africa, Spain, Sweden, Switzerland, Tajikistan, Turkey, Ukraine, United Kingdom, Uzbekistan

**Americas & Middle East:** Bahrain, Canada, Chile, Kuwait, Oman, United Arab Emirates, United States

## Countries WITHOUT a DTA with Thailand

Notable countries without a Thai tax treaty include:
- **Brazil, Mexico, Argentina** — Latin America
- **Saudi Arabia, Qatar** — Gulf states
- **Nigeria, Kenya, Egypt** — Africa

If you have income from these countries, you cannot claim a foreign tax credit in Thailand and risk true double taxation.

## How to Claim DTA Benefits

DTA relief is **not automatic** — you must actively claim it.

### Steps to Claim:
1. **Obtain a Certificate of Residence** from your home country's tax authority confirming you paid tax there
2. **Declare foreign income** on your Thai PND.90 return (Section for foreign income)
3. **Attach supporting documents:** foreign tax return, payment receipts, Certificate of Residence
4. **File by March 31** for the previous tax year

### Required Documentation:
- Certificate of Residence from source country
- Foreign tax assessment notice or tax return
- Proof of tax payment (receipt or clearance certificate)
- Bank statements showing remittance to Thailand

## Special Country Notes

### United States
The US has a DTA with Thailand, but US citizens face **citizenship-based taxation** — the US taxes its citizens on worldwide income regardless of where they live. US expats should consult a specialist about:
- Using the Foreign Earned Income Exclusion (FEIE)
- Using the Foreign Tax Credit (FTC) on their US return
- The interaction between US and Thai tax obligations

### United Kingdom
The UK-Thailand DTA is comprehensive, covering employment income, dividends, interest, royalties, and capital gains. UK expats who become Thai tax residents should inform HMRC of their status change.

### Australia
The Australia-Thailand DTA includes provisions for pensions, government service income, and students. The ATO may still require filing even for non-residents earning Australian income.

## Income Covered vs. Not Covered

**DTAs typically cover:**
- Employment income (salaries, wages)
- Business profits
- Dividends, interest, royalties
- Capital gains (varies by treaty)
- Pensions

**DTAs do NOT cover:**
- VAT / GST
- Sales taxes
- Specific Business Tax (Thailand)
- Property taxes
- Inheritance taxes

## Common Mistakes to Avoid

1. **Assuming DTA relief is automatic** — You must file the right forms
2. **Not obtaining a Certificate of Residence** — Required documentation
3. **Missing the filing deadline** — March 31 for the previous year
4. **Confusing the credit method with exemption** — You still declare the income
5. **Not tracking remittances** — The timing of transfers matters for taxability

## Key Takeaways

- **61 countries** have tax treaties with Thailand
- DTA relief **requires active claiming** with documentation
- Most treaties use the **credit method** — taxes paid abroad reduce Thai tax
- **No DTA = double taxation risk** — especially relevant post-2024
- The **LTR visa** provides a simpler alternative for qualifying expats (full exemption vs. credit method)

## Resources

- Thai Revenue Department DTA list: rd.go.th/english/766.html
- Certificate of Residence: your home country's tax authority
- Annual tax return: PND.90 form (rd.go.th)
    `,
    publishedAt: '2026-02-17',
    updatedAt: '2026-11-24',
    readTime: 12,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Double Tax Agreements (full list)', url: 'https://www.rd.go.th/english/766.html' },
      { label: 'Thai Revenue Department — Foreign Tax Credits & Treaty Relief', url: 'https://www.rd.go.th/english/index-eng.html' },
    ],
    relatedExamples: ['foreign-pension-dta-exemption'],
  },
  {
    slug: 'pensioner-retiree-tax-guide-thailand',
    title: 'Retiring in Thailand: Tax Guide for Pensioners',
    excerpt: 'A complete tax guide for retirees in Thailand — the 65+ income exemption, how foreign pensions are treated, filing obligations, and how to reduce your tax bill.',
    content: `
## Introduction

Thailand is one of the world's most popular retirement destinations, drawing tens of thousands of retirees each year with its low cost of living, warm climate, and welcoming culture. But retiring here comes with tax obligations that many expat pensioners don't fully understand — including rules that changed significantly in 2024.

For the broader 2026 system this guide fits into — brackets, residency, foreign income, and filing — see [Thailand Personal Income Tax 2026: The Complete Overview](/thailand-tax-2026/).

The good news: Thailand offers a generous tax exemption specifically for people aged 65 and over, and there are several legal ways to reduce your tax burden further.

---

## Do You Need to File a Thai Tax Return?

The first question most retirees have is whether they need to file at all. The answer depends on:

1. **Whether you are a Thai tax resident** — you become one after spending 180 days or more in Thailand in a calendar year
2. **Whether your income exceeds the filing thresholds**

If you are a Thai tax resident with assessable income above these thresholds, you must file:

| Filing Status | Income Threshold |
|---|---|
| Single, salary/pension income only | 120,000 THB |
| Single, other income (investments, rental, etc.) | 60,000 THB |
| Married | 220,000 THB (salary/pension) or 120,000 THB (other income) |

---

## The 65+ Income Exemption: A Major Benefit for Retirees

One of the most important — and most overlooked — tax benefits in Thailand is the **income exemption for taxpayers aged 65 and over**.

Under the Revenue Code's income exemptions, if you are **65 years of age or older at the end of the tax year**, the first **190,000 THB of your assessable income is completely exempt** from personal income tax.

This is in addition to the standard personal allowance and tax brackets.

### How the 65+ Exemption Works in Practice

For a single retiree aged 65+ with pension and investment income:

| Item | Amount |
|---|---|
| 65+ income exemption | −190,000 THB (not assessable) |
| Personal allowance | −60,000 THB |
| First tax bracket (0%) | −150,000 THB |
| **Total before paying any tax** | **400,000 THB** |

This means a retiree aged 65 or over can receive up to approximately **400,000 THB per year** (about 33,000 THB per month) before paying a single baht in Thai income tax.

If the income is a **workplace or government pension** that Thailand taxes, add the Section 40(1) expense deduction: 50% of the pension, capped at 100,000 THB. That raises the tax-free amount to about **500,000 THB a year**. The Revenue Department has not said whether foreign state pensions get this deduction, so for those we use the 400,000 THB figure. See [Foreign Pension Income and Thai Tax](/articles/foreign-pension-income-thailand-tax#the-expense-deduction-on-a-taxable-pension) for the details and a worked example.

For context, 400,000 THB is approximately £9,000, $11,000 USD, or AUD 17,000 at current exchange rates — meaning many pensioners with modest income will owe no Thai tax at all.

---

## What Income Do Retirees Need to Declare?

### Foreign Pension Income

Since **1 January 2024** (Order Por. 161/2566), foreign income, including pension income, is taxable when you bring it into Thailand if it was paid on or after that date in a year you were a Thai tax resident. Income from before 2024 keeps the old rule (Por. 162/2566). Whether a particular pension is actually taxed in Thailand also depends on the tax treaty with the paying country and the type of pension.

This can apply to:
- **UK State Pension**: taxable in Thailand if you transfer it here (the UK-Thailand treaty has no article that covers it); UK government service pensions are taxable only in the UK unless you are both a Thai national and a Thai resident
- **US Social Security**: under the US-Thailand treaty (Article 20(2)), social security benefits are taxable only in the US, so not in Thailand
- **Australian Superannuation payments** — if remitted to Thailand
- **Private or occupational pensions** — same rules apply
- **Annuity payments** — taxable if remitted

**Important:** If you leave pension money in an overseas account and live off Thai savings or other funds, the overseas pension is not assessable in Thailand. Many retirees structure their finances to minimise remittances.

### Thai Bank Interest

Interest earned on Thai bank accounts is subject to **15% withholding tax** deducted at source by the bank. You can either:
- Accept the withholding as your final tax on this income, or
- Declare it on your return and potentially receive a refund if your effective rate is lower (rare for most retirees)

### Thai Investment Income

- **Dividends from Thai companies:** 10% withholding tax at source (can be included in return for possible refund)
- **Capital gains on Thai shares:** Generally not taxable for individuals
- **Capital gains on property:** Subject to specific tax rules at point of sale

### Rental Income

If you own and rent out property in Thailand, rental income is assessable. You can deduct 30% as a flat-rate expense or claim actual expenses.

---

## Key Deductions and Allowances for Retirees

Beyond the 65+ exemption, retirees can claim all standard deductions:

| Deduction | Amount |
|---|---|
| Expense deduction on a workplace or government pension (Section 40(1)) | 50%, max 100,000 THB (shared with any Thai salary) |
| Personal allowance | 60,000 THB |
| Spouse allowance (non-earning) | 60,000 THB |
| Parent allowance | 30,000 THB per parent (age 60+, income under 30,000 THB) |
| Life insurance premiums | Up to 100,000 THB |
| Health insurance premiums (own) | Up to 25,000 THB |
| Parent health insurance premiums | Up to 15,000 THB per parent |
| Housing loan interest | Up to 100,000 THB |
| SSF/RMF fund contributions | Up to 30% of income, within limits |

### The Parent Allowance and Health Insurance Deduction

Many retirees have elderly parents either living with them or in care. You can claim:
- **30,000 THB per qualifying parent** (must be Thai resident, aged 60+, with income under 30,000 THB)
- **15,000 THB per parent** for health insurance premiums you pay on their behalf

---

## Retirement Visa and Tax Obligations

The standard **Thai retirement visa (Non-Immigrant OA)** does not provide any special tax benefits. If you hold a Non-OA visa and spend 180+ days in Thailand, you have the same tax obligations as any other resident.

For retirees with significant overseas income, the **LTR Wealthy Pensioner visa** offers a much better alternative.

---

## LTR Wealthy Pensioner Visa: The Tax-Free Option

The **Long-Term Resident (LTR) Wealthy Pensioner visa** is designed for retirees. Holders are exempt from Thai tax on foreign income (from employment, business or property abroad) that they bring into Thailand, as long as they keep meeting the LTR qualifications and declare the exempt income on a tax return; the exemption is suspended for any year they do not (Royal Decree No. 743, Section 5).

### Eligibility:
- Age 50 or older
- Annual income from pension/passive sources of **USD 80,000 or more** (or USD 40,000+ with USD 250,000 in Thai assets)
- Health insurance coverage

### Tax Benefit:
- **Zero Thai tax on foreign income** — pensions, investment returns, rental income from abroad
- This applies regardless of how much you remit to Thailand
- You still file a tax return, but your foreign income is exempt

For retirees who qualify, the LTR visa eliminates Thai tax on overseas pension income entirely, making it far superior to the standard retirement visa from a tax perspective.

---

## Filing Your Thai Tax Return as a Retiree

If required to file, retirees use **Form PND.90** (for those with multiple income types) or **Form PND.91** (for salary/pension income only).

### Steps:
1. Gather all income documentation (pension statements, bank interest certificates, withholding tax certificates)
2. Calculate assessable income (excluding the 190,000 THB if aged 65+)
3. Apply allowances and deductions
4. Calculate tax using progressive brackets
5. Deduct any withholding tax already paid (bank interest, dividends)
6. File online via RD Smart Tax or in person by **March 31**

### Online Filing
Filing through the Revenue Department's **RD Smart Tax** app or website (rd.go.th) extends the deadline by 8 days to approximately April 8. This is the recommended method.

---

## Practical Tax Planning for Retirees

### 1. Manage Your Remittances
Only transfer what you need to Thailand each month. Money left in an overseas account is not assessable. Consider maintaining a buffer account to limit transfers. The [tax-free remittance calculator](/tax-free-remittance-calculator/) shows the most income you can bring in this year with no Thai tax, for your pension type and age.

### 2. Use the 65+ Exemption Fully
If you're under 65, plan for the year you turn 65 — that year's first 190,000 THB becomes exempt, potentially eliminating most or all of your Thai tax.

### 3. Get a Tax Clearance Certificate
If you leave Thailand permanently, you'll need a tax clearance certificate (Tor Rong Khro) to show you have no outstanding tax liabilities.

### 4. Consider the LTR Visa
If you have substantial overseas income and qualify, the LTR Wealthy Pensioner visa pays for itself quickly through tax savings.

---

## Common Mistakes Retirees Make

1. **Assuming no filing is required** — even if you owe no tax, you may still need to file
2. **Forgetting the 65+ exemption** — it must be claimed, it doesn't apply automatically through withholding
3. **Not tracking remittances** — under 2024 rules, all transfers in matter
4. **Missing double tax treaty protections** — not claiming credits for tax paid in your home country
5. **Assuming the retirement visa provides tax benefits** — it does not

---

## Key Takeaways

- **180+ days in Thailand** = Thai tax resident with filing obligations
- **Age 65+:** First 190,000 THB of income is exempt from tax
- **Combined with standard allowances:** Up to ~400,000 THB before paying tax
- **Foreign pension remitted to Thailand:** Taxable since January 2024
- **LTR Wealthy Pensioner visa:** Eliminates Thai tax on foreign income entirely for those who qualify
- **Deadline:** File PND.90 or PND.91 by March 31 (or ~April 8 online)

For complex situations — particularly those involving multiple countries, government pensions, or large investment portfolios — consider consulting a Thai tax advisor with experience in expat and retirement matters.
    `,
    publishedAt: '2026-03-03',
    updatedAt: '2026-12-21',
    readTime: 10,
    category: 'Retirement',
    sources: [
      { label: 'Thai Revenue Department — UK-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/greatbritain_en_dta.pdf' },
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Personal Income Tax & Allowances', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'Thai Revenue Department — Guide to the PND94 return (65+ income exemption of 190,000 THB)', url: 'https://www.rd.go.th/fileadmin/download/english_form/080966Ins94.pdf' },
      { label: 'BOI — LTR Wealthy Pensioner Visa', url: 'https://ltr.boi.go.th/' },
    ],
    relatedExamples: ['foreign-pension-dta-exemption'],
  },
  {
    slug: 'foreign-pension-income-thailand-tax',
    title: 'How Foreign Pensions Are Taxed in Thailand',
    excerpt: 'How UK, US, Australian, Canadian, German and other foreign pensions are taxed when you retire in Thailand, treaty article by treaty article.',
    content: `
## The Core Question for Expat Retirees

If you receive a pension from your home country and live in Thailand, one of your biggest tax questions is: does Thailand tax my pension?

The answer depends on three things:
1. **Whether you are a Thai tax resident** (180+ days in the year)
2. **Whether you remit the pension money to Thailand** (transfer it or spend it here)
3. **What your home country's tax treaty with Thailand says** about pension taxation

---

## The 2024 Rule Change: Why It Matters for Pensioners

Before 2024, Thailand had a useful planning tool: foreign income was only taxable in Thailand if remitted in the same year it was earned. Many retirees used this to shift money from earlier-earned savings without Thai tax.

**From 1 January 2024, this loophole closed** (Order Por. 161/2566). Pension payments received on or after that date, in a year you were a Thai tax resident, are assessable when brought into Thailand, even in a later year, unless a tax treaty says otherwise. Payments received before 2024 keep the old rule (Por. 162/2566). This makes understanding your tax treaty much more important. The [foreign income calculator](/foreign-income-tax-calculator/) lets you check transfers one by one.

---

## How to Read Your Treaty: Four Possible Answers

Each of Thailand's tax treaties decides pensions its own way, and the answer often differs by pension type within the same treaty. For a Thai tax resident, a treaty can say one of four things about a pension:

1. **Taxable only in the paying country.** Thailand does not tax it, even if you bring it in. This is the only answer that removes Thai tax.
2. **Taxable only in your country of residence.** Thailand taxes it when you bring it in; the paying country should not tax it.
3. **Both countries may tax it.** Thailand taxes it when you bring it in and gives a credit for the other country's tax, capped at the Thai tax on that income.
4. **Nothing in the treaty covers it.** Each country applies its own law. Thailand taxes it when you bring it in and credits tax paid in the other country.

The sections below give the answer for nine treaties we have read article by article, from the English texts on the Revenue Department's [Double Tax Agreements page](https://www.rd.go.th/english/766.html). **Watch for the nationality condition:** several treaties exempt a government pension unless you are both a Thai national and a Thai resident.

---

## UK Pensions

The UK-Thailand treaty (1981) has **no general pensions article**. It deals with government pensions and nothing else.

### UK Government Service Pensions
Under **Article 19(2)**, a pension paid by the UK government, or a UK political subdivision or local authority, for services *of a governmental nature* is taxable **only in the UK**. Thailand does not tax it, **unless you are both a Thai national and a Thai resident**, in which case it is taxable only in Thailand.

Which UK pensions count as "services of a governmental nature" (civil service and armed forces are the clear cases; NHS or teachers' schemes are less clear-cut) is a question about your scheme, not something the treaty lists. Check with the scheme or HMRC.

### UK State Pension, Private and Workplace Pensions, SIPPs and Annuities
Because no article of the treaty covers them, they are **taxable in Thailand** when you bring them in, under Thai law. The UK may also tax them under UK law. Any UK tax actually paid can be credited against the Thai tax on the same income (**Article 23(3)**).

*Correction, 21 December 2026: this note previously gave the State Pension as approximately £11,500 per year (roughly 500,000 THB), which was the 2024/25 full rate. It now uses the 2026/27 rate and explains that the State Pension is frozen for people living in Thailand.*

**Practical note:** The full new State Pension is £241.30 a week for 2026/27 (about £12,548 a year). If you live in Thailand, though, your State Pension is **frozen**: GOV.UK says it does not receive the yearly increases, because Thailand has no social security agreement with the UK. It stays at the rate you were paid when you moved, or when you first claimed if you were already living here, so many UK pensioners in Thailand receive less than the current full rate. For many UK pensioners, the combination of the 65+ exemption (190,000 THB) and personal allowance (60,000 THB) means little Thai tax is due on the State Pension alone — though you would owe some Thai tax at low rates once allowances are exhausted. A workplace pension also gets the 50% expense deduction (see [the expense deduction section](#the-expense-deduction-on-a-taxable-pension) below); for the State Pension that is not settled.

---

## US Social Security and American Pensions

### The Complexity of US Citizenship
US citizens face a unique challenge: the United States taxes its citizens on worldwide income **regardless of where they live**. That is a US-side rule and does not change what Thailand may tax.

### US Social Security Benefits
Under **Article 20(2)** of the US-Thailand treaty, Social Security benefits and other similar public pensions paid by the US are taxable **only in the US**. Thailand does not tax them, even when you bring them into Thailand. This applies whatever your nationality.

### US Government Service Pensions
Under **Article 21(2)**, a pension paid by the US federal government, a state or a local authority for services to it is taxable **only in the US**, unless you are both a Thai national and a Thai resident.

### US Private Pensions, 401(k)s, IRAs and Annuities
Under **Article 20(1)**, pensions "in consideration of past employment" are taxable only in the country of residence, which is Thailand for a Thai tax resident; annuities are treated the same way (**Article 20(3)**). The treaty text does not say whether IRA or 401(k) withdrawals count as such pensions, so treat them as taxable in Thailand. US citizens may still owe US tax on the same money; **US citizens should work with a specialist** in both US expat tax and Thai tax.

---

## Australian Superannuation and Pensions

The Australia-Thailand treaty (1989) has a broad residence rule. Under **Article 18**, pensions and annuities paid to a Thai resident are taxable **only in Thailand**. That covers superannuation pensions and the Age Pension (which is not paid for government service, so the government-pension article does not apply to it).

### Australian Government Service Pensions
Under **Article 19(2)**, a pension paid for services in the discharge of governmental functions (for example Commonwealth public service or the defence forces) is taxable **only in Australia**, unless you are both a Thai resident and a Thai citizen or national.

### Superannuation Lump Sums
**If you are aged 60 or over:**
- Lump sum withdrawals from a taxed super fund are **tax-free in Australia**
- When remitted to Thailand, they may be **taxable in Thailand** as a Thai tax resident

Article 18 covers "pensions and annuities". Whether a one-off lump sum falls under it is not settled by the treaty text, so get advice before remitting a large lump sum.

### Practical Approach for Australian Retirees
Many Australian retirees in Thailand:
1. Withdraw super as tax-free lump sums in Australia before remitting
2. Structure ongoing remittances to stay within Thai tax-free thresholds (especially with the 65+ exemption)

---

## Canadian Pensions

The Canada-Thailand treaty (1984) works the opposite way to most. Under **Article XVIII**, pensions "for past employment" paid by a Canadian payer, whether a government or a private employer plan and whether periodic or lump sum, are taxable **only in Canada**. Thailand does not tax them. There is no nationality condition.

**Not settled by the treaty:** whether the Canada Pension Plan (CPP) and Old Age Security (OAS) are pensions "for past employment". If they are not, they fall under the "other income" article (Article XXI), where both countries may tax. RRSP and RRIF withdrawals are not clearly pensions for past employment either. Until there is official guidance, treat these as taxable in Thailand.

---

## German Pensions

The Germany-Thailand treaty (1967) exempts in Thailand any pension paid by, or out of funds created by, the German federal state, a Land or a local authority (**Article 18(2)**). It has **no nationality condition**.

Other pensions are taxable in Thailand. Germany may also tax them only when a German enterprise deducted the payments as a business expense, which is typical of employer-paid company pensions (**Article 18(1)**). Thailand then credits the German tax (**Article 22(3)**).

**Not settled by the treaty:** whether the statutory pension paid by the Deutsche Rentenversicherung counts as paid "out of funds created by" the state. Until there is official guidance, treat it as taxable in Thailand.

---

## Other European Pensions

| Country | Government service pension | State / social security pension | Private / employer pension |
|---------|---------------------------|--------------------------------|---------------------------|
| **Norway** (Art. 18(1)) | Taxable only in Thailand | Taxable only in Thailand | Taxable only in Thailand |
| **Sweden** (Arts. 18(2), 21) | Taxable only in Sweden, unless you are a Thai national and resident | Both may tax; Thai credit | Both may tax; Thai credit |
| **Austria** (Arts. 18, 19(3)) | Taxable only in Austria, unless you are a Thai national and resident | Not settled by the treaty | Taxable in Thailand; Austria may also tax if an Austrian employer bears it |
| **Poland** (Art. 18, MLI) | Both may tax; Thai credit | No article: taxable in Thailand, credit | No article: taxable in Thailand, credit |

**Norway** is the clearest example of why "government pensions are exempt" is not a safe rule: its treaty makes every pension, including government pensions and social security, taxable only in the country of residence. A new Norway-Thailand treaty was signed in October 2026 but is not in force for 2026.

**Poland's** treaty originally made Thailand exempt such income, but from the 2023 tax year the Multilateral Instrument (MLI) replaced that with a credit. A Polish government pension is therefore taxable in Thailand for 2023 onward, with a credit for Polish tax; returns for 2022 and earlier followed the old exemption.

For any other country, read the pension and government service articles of your treaty on the Revenue Department's page. We have not yet reviewed them, so the calculators count those pensions as taxable.

---

## The Expense Deduction on a Taxable Pension

When Thailand does tax a pension, the next question is what it is taxed as. The Revenue Department's PND90 guide lists "pension" among **Section 40(1)** income, together with salary and wages. Section 40(1) income gets a standard expense deduction of **50%, capped at 100,000 THB**. The RD's foreign-income declaration form puts remitted foreign 40(1) income in the same section of the return, so the deduction works the same way for a foreign pension.

| Pension type | Section | Expense deduction |
|---|---|---|
| Employer, workplace or occupational pension | 40(1) | 50%, max 100,000 THB |
| Government service pension (when the treaty lets Thailand tax it) | 40(1) | 50%, max 100,000 THB |
| Annuity bought from an insurer (under a contract) | 40(3) | None |
| State or social-security pension (UK State Pension, Australian Age Pension, CPP/OAS, German Rente) | Not stated by the RD | Unclear: our calculators apply none |

Two things to know:

- **There is one cap, not one per income.** The 100,000 THB covers all of your Section 40(1) and 40(2) income together. If you also have a Thai salary of 200,000 THB or more, the salary already uses the whole cap, and the pension adds nothing.
- **State pensions are the open question.** The guide says "pension" without saying who pays it, but it describes 40(1) income as money received "in connection to your employment". We found no Revenue Department statement on foreign state pensions, so we leave the deduction off. If it does apply, your tax would be lower than our estimate.

### Worked example: 600,000 THB of pension, age 65+

| | Workplace pension | State pension (no deduction) |
|---|---|---|
| Pension brought into Thailand | 600,000 | 600,000 |
| Expense deduction (50%, capped) | −100,000 | 0 |
| 65+ exemption | −190,000 | −190,000 |
| Personal allowance | −60,000 | −60,000 |
| **Taxable income** | **250,000** | **350,000** |
| Tax (0% to 150,000, 5% to 300,000, 10% above) | **5,000** | **12,500** |

With the deduction, a single retiree aged 65+ whose only income is a workplace pension pays no Thai tax on up to **500,000 THB** a year brought in (100,000 deduction + 190,000 exemption + 60,000 allowance + the 150,000 THB 0% band). To find your own figure, including any Thai income, use the [tax-free remittance calculator](/tax-free-remittance-calculator/).

---

## How to Claim Foreign Tax Credits

If your home country taxes a pension that Thailand also taxes, you can claim a credit in Thailand to avoid double taxation.

### Steps:
1. Obtain a **certificate or statement** showing tax withheld from your pension (e.g., a P60 from your UK pension provider)
2. Include the gross pension amount in your Thai return
3. Claim the foreign tax credit in the "Tax Already Paid" section
4. Attach copies of foreign tax documentation to your return

### Limits on the Credit
- The credit cannot exceed the Thai tax due on that income
- If foreign tax paid exceeds Thai tax, you cannot get a refund of the excess
- Credits apply only to income taxes (not national insurance, Medicare levies, etc.)

A pension that is taxable *only* in the paying country is not on your Thai return as taxable income at all, so there is no credit to claim for it.

---

## Pension Checklist by Country

| Country | State / social security pension | Government service pension | Private / employer pension |
|---------|--------------------------------|---------------------------|---------------------------|
| UK | Taxable in Thailand (no treaty article), UK tax credited | Taxable only in UK, unless Thai national and resident | Taxable in Thailand (no treaty article), UK tax credited |
| US | Taxable only in US | Taxable only in US, unless Thai national and resident | Taxable only in Thailand (US citizens: US tax too) |
| Australia | Taxable only in Thailand | Taxable only in Australia, unless Thai national and resident | Taxable only in Thailand |
| Canada | Not settled (CPP/OAS) | Taxable only in Canada | Taxable only in Canada |
| Germany | Not settled (statutory pension) | Taxable only in Germany | Taxable in Thailand; Germany may also tax company pensions |
| Norway | Taxable only in Thailand | Taxable only in Thailand | Taxable only in Thailand |
| Sweden | Both may tax; Thai credit | Taxable only in Sweden, unless Thai national and resident | Both may tax; Thai credit |
| Austria | Not settled | Taxable only in Austria, unless Thai national and resident | Taxable in Thailand; Austria may also tax |
| Poland | No article: taxable in Thailand, credit | Both may tax; Thai credit (from 2023) | No article: taxable in Thailand, credit |

*All rows assume you are a Thai tax resident. "Not settled" means the treaty text does not decide it; the calculators count those as taxable to be cautious. Both the [Annual Tax Calculator](/annual-tax/) and the [foreign income calculator](/foreign-income-tax-calculator/) apply this table when you pick the paying country and pension type. For a "not settled" case or a country not in the table, you can mark the pension exempt if you have checked your treaty, and name the article. The calculators then leave it out and label it as your own claim.*

---

## Minimising Tax on Your Pension in Thailand

### Legal Strategies:
1. **Stay under 180 days** — if your income is high and you qualify, being a non-resident means only Thai-sourced income is taxable
2. **Claim the 65+ exemption** — first 190,000 THB is not assessable
3. **Claim the expense deduction on a workplace or government pension** — 50%, max 100,000 THB, shared with any Thai salary
4. **Limit remittances** — only transfer what you need; keep excess in your home country
5. **Consider the LTR Wealthy Pensioner visa** — foreign income you bring in is exempt from Thai tax while you keep meeting the visa's conditions (the income threshold is USD 80,000/year)
6. **Use foreign tax credits** — claim credit for tax already paid abroad
7. **Time large withdrawals** — if taking lump sums (e.g., from super), consider the year and your total Thai income

### The LTR Visa Shortcut
For pensioners with significant overseas income (USD 80,000+ per year from pensions/investments), the **LTR Wealthy Pensioner visa** removes most of the above. Foreign income brought into Thailand is exempt, so there is no Thai tax to work out on it and no foreign tax credit to claim. The exemption has conditions: you must keep meeting the LTR qualifications and declare the exempt income on a tax return, and it is suspended for any year you do not (Royal Decree No. 743, Section 5).

---

## Getting Professional Help

Pension taxation across borders is genuinely complex. For most nationalities, you should consider consulting:
- A Thai tax advisor experienced in expat matters
- A tax advisor in your home country who understands expatriate taxation
- For US citizens: a specialist in US expat tax law (there are firms specialising in exactly this combination)

The cost of advice is typically far less than the cost of errors or missed credits.
    `,
    publishedAt: '2026-03-03',
    updatedAt: '2026-12-21',
    readTime: 15,
    category: 'Retirement',
    sources: [
      { label: 'GOV.UK — Planning for later life as a British person in Thailand (frozen State Pension)', url: 'https://www.gov.uk/guidance/planning-for-later-life-as-a-british-person-in-thailand' },
      { label: 'GOV.UK — State Pension if you retire abroad', url: 'https://www.gov.uk/state-pension-if-you-retire-abroad' },
      { label: 'GOV.UK — State Pension rates from April 2026', url: 'https://www.gov.uk/government/news/over-12-million-pensioners-to-receive-575-state-pension-boost' },
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Double Tax Agreements (full list)', url: 'https://www.rd.go.th/english/766.html' },
      { label: 'Thai Revenue Department — UK-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/greatbritain_en_dta.pdf' },
      { label: 'Thai Revenue Department — US-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/usa_en_dta.pdf' },
      { label: 'Thai Revenue Department — Australia-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/australia_en_dta.pdf' },
      { label: 'Thai Revenue Department — Canada-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/canada_en_dta.pdf' },
      { label: 'Thai Revenue Department — Germany-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/germany_en_dta.pdf' },
      { label: 'Thai Revenue Department — Norway-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/norway_en_dta.pdf' },
      { label: 'Thai Revenue Department — Poland-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/poland_en_dta.pdf' },
      { label: 'Thai Revenue Department — Sweden-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/sweden_en_dta_2.pdf' },
      { label: 'Thai Revenue Department — Austria-Thailand tax treaty (English text)', url: 'https://www.rd.go.th/fileadmin/user_upload/porpor/double-tax-agreements/austria_en_dta.pdf' },
      { label: 'Polish Ministry of Finance — Poland-Thailand treaty as modified by the MLI (synthesised text)', url: 'https://podatki-arch.mf.gov.pl/media/8932/dta-poland-thailand_tekst-syntetyczny_en_do-publikacji_bez-jointly-kopia.pdf' },
      { label: 'Thai Revenue Department — Foreign Income & Tax Treaty Relief', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'BOI — LTR Wealthy Pensioner Visa', url: 'https://ltr.boi.go.th/' },
    ],
    relatedExamples: ['foreign-pension-dta-exemption'],
  },
  {
    slug: 'investment-income-retirees-thailand',
    title: 'Investment Income Tax in Thailand: Retiree Guide',
    excerpt: 'How Thai tax applies to bank interest, dividends, and capital gains from Thai and foreign sources — what retirees and investors need to know.',
    content: `
## Why Investment Income Matters for Retirees

For many retirees, investment income — interest, dividends, capital gains — makes up a significant portion of their income alongside pensions. Understanding how Thailand taxes each type is essential for effective retirement planning.

The good news is that some types of investment income carry lower tax rates than regular income, and in some cases the withholding tax paid at source is your only Thai tax obligation.

---

## Thai Bank Interest

### How It's Taxed

Interest earned on deposits in Thai banks is subject to **15% withholding tax**, deducted automatically by the bank before you receive the interest.

### Your Options

You have two choices for how this is treated for tax purposes:

**Option 1: Treat withholding as final tax**
- The 15% withheld is your complete tax obligation on this income
- You do not include bank interest on your tax return
- Simple, no further action required

**Option 2: Include in annual return**
- You can choose to include the bank interest in your PND.90 return
- The 15% already withheld becomes a tax credit
- If your effective marginal tax rate is lower than 15%, you may receive a refund
- For retirees with low taxable income, this can sometimes result in a partial refund

### When Option 2 Makes Sense
If your total taxable income (after allowances and the 65+ exemption) puts you in the 5% or 10% tax bracket, including bank interest in your return and claiming back excess withholding is worthwhile.

---

## Dividends from Thai Companies

### Standard Treatment

Dividends paid by Thai companies are subject to **10% withholding tax** deducted by the company paying the dividend.

As with bank interest, you can:
- Accept the 10% withholding as final tax (simpler)
- Include dividends in your annual return and claim the withholding as a credit

### The Dividend Tax Credit

Thai companies pay corporate income tax before distributing dividends. To avoid double taxation of the same profits, you may be eligible for a **dividend tax credit** — an additional credit that partially offsets the tax already paid at the corporate level.

The credit calculation is complex. For most small investors, accepting the 10% withholding as final tax is simpler and often equivalent or better.

### Thai Stock Exchange (SET) Capital Gains

Capital gains from selling shares listed on the **Stock Exchange of Thailand (SET)** are **exempt from personal income tax** for individuals.

This is a significant benefit for retirees who invest in Thai stocks — you can sell shares at a profit with no Thai capital gains tax obligation.

---

## Foreign Investment Income

The 2024 rule change has important implications for expats with foreign investment portfolios.

### Foreign Bank Interest

Interest earned in overseas bank accounts is **not taxable in Thailand unless remitted here**. If you leave foreign interest income in your overseas account, it is not assessed.

Once you transfer it to Thailand, it becomes assessable income (as a Thai tax resident) and is included in your progressive income tax calculation. You can claim a foreign tax credit for any withholding tax paid in the source country.

### Foreign Dividends

Dividends from overseas shares, ETFs, and funds:
- **Not taxable in Thailand until remitted**
- Once brought to Thailand, assessable as regular income
- Foreign withholding tax (e.g., 15% US dividend withholding) can be claimed as a credit
- Thailand taxes at progressive rates up to 35%; credit reduces the liability

### Example: UK ISA Income Remitted to Thailand

A UK retiree has £20,000 (approx. 900,000 THB) of dividend income from ISA investments. ISAs pay dividends without UK tax. When this money is transferred to Thailand:

| Item | Amount |
|---|---|
| Dividend income brought in | 900,000 THB |
| 65+ exemption | −190,000 THB |
| Personal allowance | −60,000 THB |
| Remaining taxable | 650,000 THB |
| Tax on 650,000 THB | 50,000 THB |

No UK tax was paid, so no foreign credit is available. Total Thai tax: 50,000 THB (about 5.6% of the 900,000 THB brought in). The brackets: 0% on the first 150,000, 7,500 THB on the next 150,000, 20,000 THB on the next 200,000 and 22,500 THB on the last 150,000.

By contrast, if the retiree only remits 250,000 THB, taxable income after allowances is zero — no Thai tax at all.

---

## Capital Gains on Foreign Assets

### Overseas Shares and Funds

Capital gains from selling foreign shares, funds, or ETFs:
- **Not taxable in Thailand unless the proceeds are remitted here**
- If brought into Thailand, the proceeds (entire amount, not just the gain) count as remitted income
- Thai law does not currently have a capital gains tax concept for individuals — foreign capital gains are treated as regular assessable income if remitted

**Practical note:** This creates an awkward situation where the entire sale proceeds, not just the gain, are assessable. Many financial advisors recommend keeping investment proceeds offshore or timing remittances carefully.

### Property in Thailand

Capital gains from selling property in Thailand are not subject to a separate capital gains tax. Instead, the sale is subject to:
- **Specific Business Tax (SBT):** 3.3% (including local tax) if owned for less than 5 years
- **Withholding tax:** Calculated based on appraised value and years of ownership
- **Stamp duty:** 0.5% (exempt if SBT applies)

The calculation is complex and handled at the time of transfer at the Land Department. For most retirees selling a retirement home, these taxes are modest relative to the property value.

### Overseas Property Sales

Proceeds from selling property abroad:
- Not taxable if left offshore
- If remitted to Thailand, assessable as regular income
- Foreign capital gains tax paid can be claimed as a credit under applicable DTA provisions

---

## Government and Corporate Bonds

### Thai Government Bonds

Interest from Thai government bonds is subject to **15% withholding tax**, same as bank interest. You can include it in your return or treat withholding as final.

### Corporate Bonds

Interest from corporate bonds issued in Thailand: 15% withholding tax.

### Foreign Bonds

Interest from overseas bonds: only taxable if remitted. Foreign withholding tax creditable.

---

## Provident Funds and Retirement Funds (SSF/RMF)

### Contributions
SSF (Super Savings Fund) and RMF (Retirement Mutual Fund) contributions are **deductible** from your taxable income — this can be a useful tool even in retirement if you continue to make contributions.

### Withdrawals
When you withdraw from these funds at retirement:
- Must hold RMF for at least 5 years and be aged 55+ for tax-exempt withdrawal
- SSF must be held for at least 10 years
- Withdrawals meeting conditions: **tax exempt**
- Early withdrawals: the tax deductions previously claimed are reversed and assessed as income

---

## Thai Savings Bonds (Government Savings Bank)

Special savings products from the Government Savings Bank (GSB) sometimes carry interest exemptions or preferential withholding rates. Check the terms of specific products — some are structured to be more tax-efficient than standard deposits.

---

## Tax Planning for Investment Income

### Strategy 1: Keep Foreign Income Offshore
Only transfer what you need to Thailand. Leave dividends, interest, and capital gains in your home country account.

### Strategy 2: Use Thai Accounts for Tax-Efficient Income
Thai bank interest at 15% withholding is often more tax-efficient than remitting foreign investment income at progressive rates.

### Strategy 3: Sequence Your Remittances
In years when your other income is low (e.g., if a pension payment is delayed), bring in more foreign investment income — it will be taxed at lower effective rates.

### Strategy 4: Consider the LTR Visa
If you have USD 80,000+ in pension/passive income annually, the **LTR Wealthy Pensioner or Wealthy Global Citizen visa** exempts foreign income you bring into Thailand from Thai tax, however much you bring in. The exemption depends on keeping the LTR qualifications and declaring the exempt income on a tax return; it is suspended for any year you do not (Royal Decree No. 743, Section 5). For high-income retirees it is the most powerful option available.

### Strategy 5: Claim All Withholding Credits
Don't leave money on the table. Keep records of all Thai withholding tax certificates (bank interest slips, dividend statements) and decide each year whether claiming them on your return is worthwhile.

---

## Summary Table: How Different Investment Income Is Taxed

| Income Type | Thai Source | Foreign Source (Remitted) |
|-------------|-------------|--------------------------|
| Bank/bond interest | 15% WHT at source (final or credit) | Progressive rates; credit for foreign WHT |
| Listed Thai shares (capital gain) | **Exempt** | N/A |
| Thai company dividends | 10% WHT at source (final or credit) | Progressive rates; credit for foreign WHT |
| Foreign dividends | N/A | Progressive rates; credit for foreign WHT |
| Foreign shares (capital gain) | N/A | Assessable if remitted; progressive rates |
| Thai property sale | SBT + transfer fees (not income tax) | N/A |
| Foreign property sale | N/A | Assessable if remitted; progressive rates |

WHT = withholding tax
    `,
    publishedAt: '2026-03-03',
    updatedAt: '2026-11-30',
    readTime: 9,
    category: 'Retirement',
    sources: [
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'Stock Exchange of Thailand (set.or.th)', url: 'https://www.set.or.th/en/home' },
    ]
  },
  {
    slug: 'thailand-retirement-visa-tax-obligations',
    title: 'Thai Retirement Visa and Tax Obligations',
    excerpt: 'Holding a Thai retirement visa does not exempt you from tax. Here\'s what retirees need to know about Thai tax obligations and how the LTR visa differs.',
    content: `
## A Common Misconception

Many expats assume that holding a retirement visa — the Non-Immigrant OA — gives them some form of special tax status in Thailand. It does not.

**Your visa type has no bearing on your tax obligations.** Tax residency in Thailand is determined solely by how many days you spend in the country each year.

---

## The Non-Immigrant OA Visa (Retirement Visa)

The Non-OA visa is Thailand's standard long-term visa for retirees aged 50 and over. It is issued for one year and can be renewed annually. Requirements include:
- Age 50 or over
- Financial proof: 800,000 THB in a Thai bank account, or 65,000 THB monthly income, or a combination
- Health insurance
- No criminal record

### What the Non-OA Visa Does NOT Do

- Does **not** reduce your tax rate
- Does **not** exempt any income from Thai tax
- Does **not** change your tax residency status
- Does **not** waive any filing requirements

---

## Tax Residency is About Days, Not Visa Type

If you hold a Non-OA visa and live in Thailand for 180 or more days in a calendar year, you are a **Thai tax resident** with full filing obligations. This is true regardless of whether you have a Non-OA, tourist visa, Elite visa, or any other status.

### The 180-Day Rule in Practice

The 180 days are counted per calendar year (January 1 to December 31). They do not need to be consecutive. Most retirees living in Thailand full-time will comfortably exceed 180 days.

**If you exceed 180 days:**
- You are a Thai tax resident
- All Thai-sourced income is assessable
- Foreign income remitted to Thailand is assessable (since January 2024)
- You must file a PND.90 or PND.91 return if income exceeds filing thresholds

**If you stay under 180 days:**
- You are a non-resident
- Only Thai-sourced income is taxable
- Foreign income is not taxable in Thailand regardless of remittance
- Some retirees deliberately split time between Thailand and another country to remain non-resident

---

## What Income Is Taxable for Non-OA Visa Holders?

### Thai-Sourced Income (Always Taxable if Resident)

- Thai bank interest (though 15% withholding is often treated as final tax)
- Thai dividends (10% withholding, can be final)
- Rental income from Thai property
- Any employment or business income earned in Thailand

### Foreign Income (Taxable Since 2024 if Remitted to Thailand)

- Overseas pension payments transferred to Thailand
- Overseas investment income transferred to Thailand
- Overseas property rental income transferred to Thailand
- Any other overseas income brought into Thailand by any means (wire transfer, ATM withdrawal, credit card usage)

---

## The Financial Proof Requirement vs. Tax Obligations

Holding 800,000 THB in a Thai bank account (the common financial proof method for Non-OA renewal) means that money is in Thailand — but it only becomes assessable income if it was income remitted from overseas. Capital held offshore before you became a Thai resident is not income.

However, **interest earned on that 800,000 THB account** is assessable income in Thailand (subject to 15% withholding by the bank).

---

## Filing Requirements for Non-OA Retirees

If you are a Thai tax resident (180+ days), you must file if assessable income exceeds:

| Situation | Filing Threshold |
|---|---|
| Pension/salary income only | 120,000 THB (single), 220,000 THB (married) |
| Income from investments, rental, or other sources | 60,000 THB (single), 120,000 THB (married) |

### The 65+ Exemption Reduces Your Effective Threshold

If you are aged 65 or over, the first 190,000 THB of your assessable income is **exempt** from Thai personal income tax. This means your assessable income is reduced by 190,000 THB before applying filing thresholds and deductions.

---

## The Thailand Elite Visa and Tax

The **Thailand Privilege (Elite) visa** — previously called Thailand Elite — is a premium membership visa that provides long-term stays. Like the Non-OA, it provides **no tax benefits**. Holders are subject to the same 180-day residency rule and the same tax obligations as any other visa holder.

---

## The LTR Visa: The Only Visa with Real Tax Benefits

The only Thai visa that provides genuine, substantial tax benefits is the **Long-Term Resident (LTR) visa**, specifically the following three categories:

### LTR Wealthy Pensioner
- Age 50+
- USD 80,000+/year in pension/passive income (or USD 40,000+ with USD 250,000 in Thai assets)
- **Tax benefit:** Foreign income brought into Thailand is exempt from Thai tax

### LTR Wealthy Global Citizen
- USD 1 million+ in assets (including USD 500,000 in Thailand)
- **Tax benefit:** Foreign income brought into Thailand is exempt from Thai tax

### LTR Work-from-Thailand Professional
- USD 80,000+/year from a foreign employer (for past 2 years)
- **Tax benefit:** Foreign income brought into Thailand is exempt from Thai tax

For all three categories, foreign income (from employment, business or property abroad) brought into Thailand is exempt, so there is no Thai tax to work out on it and no foreign tax credit to claim. The exemption has conditions: holders must keep meeting the LTR qualifications and declare the exempt income on a tax return, and it is suspended for any year they do not (Royal Decree No. 743, Section 5). The fourth category, Highly-Skilled Professional, does not get this exemption.

---

## Non-OA vs. LTR: The Tax Comparison

| Feature | Non-OA Retirement Visa | LTR Wealthy Pensioner |
|---------|------------------------|----------------------|
| Foreign pension remitted to Thailand | **Taxable** (progressive up to 35%) | **Exempt** |
| Foreign investment income remitted | **Taxable** | **Exempt** |
| Thai bank interest | 15% withholding (standard) | 15% withholding (standard) |
| Need to track remittances | Yes | No |
| Filing requirement | Yes, if over threshold | Yes, but foreign income exempt |
| Cost | Free (renewal fees only) | 50,000 THB application fee |
| Visa validity | 1 year, renewable | 10 years, renewable |

---

## Practical Steps for Non-OA Visa Holders

### 1. Determine Your Tax Residency Status
Count your days in Thailand for the calendar year. If over 180, you are a tax resident.

### 2. Register for a Tax Identification Number (TIN)
If you don't already have one, register at your local Revenue Department office with your passport and Non-OA visa. This is required to file.

### 3. Apply the 65+ Exemption
If you are aged 65 or over, ensure this 190,000 THB exemption is applied when calculating your assessable income. It is not automatically captured by any employer withholding — you claim it on your annual return.

### 4. Track Your Remittances
Keep a record of every transfer into Thailand — bank wire, ATM, credit card usage. These are all potentially assessable income if sourced from overseas income.

### 5. File Annually
File PND.90 (or PND.91 for pension/salary income only) by March 31 each year (or approximately April 8 online). Even if you owe no tax, filing is good practice and may be required.

### 6. Evaluate the LTR Visa
If you have significant overseas income (pension + investments totalling USD 80,000+/year), run the numbers on whether the LTR Wealthy Pensioner visa makes financial sense. The 50,000 THB application fee may be recovered in tax savings very quickly.

---

## Leaving Thailand: Tax Clearance

If you decide to leave Thailand permanently, or if you leave for an extended period, you may need a **tax clearance certificate** (Tor Rong Kro) showing no outstanding Thai tax liabilities. This is typically required when cancelling a retirement visa. Your local Revenue Department office can advise on the process.

---

## Summary

| | Non-OA Visa | LTR Visa |
|---|---|---|
| Tax benefits | None | Significant |
| Foreign income exempt? | No | Yes (for qualifying LTR categories) |
| Tax driven by | Days in Thailand | Days in Thailand + visa category |
| Annual filing required? | Yes (if over threshold) | Yes (foreign income still declared, but exempt) |
| Best for | Simple situation, modest income | High income retirees with significant overseas pension/investments |
    `,
    publishedAt: '2026-03-03',
    updatedAt: '2026-11-30',
    readTime: 8,
    category: 'Retirement',
    sources: [
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'BOI — Long-Term Resident (LTR) Visa', url: 'https://ltr.boi.go.th/' },
    ]
  },
  {
    slug: 'ltr-visa-tax-benefits',
    title: 'LTR Visa Tax Benefits: Foreign Income Exemption and 17% Rate',
    excerpt: 'What Royal Decree No. 743 actually gives Long-Term Resident visa holders: which three categories are exempt on foreign income brought into Thailand, who gets the 17% flat rate, the conditions, and a worked comparison with an ordinary visa.',
    content: `
The Long-Term Resident (LTR) visa is the only Thai visa with tax rules written into law for it. Those rules are in **Royal Decree No. 743 B.E. 2565 (2022)**, issued under the Revenue Code. This page explains what the decree gives each LTR category, the conditions attached, and what the exemption is worth compared with an ordinary visa under the 2024 foreign-income rule.

## The Two Tax Benefits in One Table

| LTR category | Foreign income brought into Thailand | Thai employment income |
|---|---|---|
| Wealthy Global Citizen | Exempt (Royal Decree 743, Section 5) | Normal progressive rates |
| Wealthy Pensioner | Exempt (Royal Decree 743, Section 5) | Normal progressive rates |
| Work-from-Thailand Professional | Exempt (Royal Decree 743, Section 5) | Normal progressive rates |
| Highly-Skilled Professional | **Not exempt**: the normal remittance rules apply | 17% flat rate, if the conditions below are met (Sections 3-4) |

Two common mistakes:

- **Highly-Skilled Professionals do not get the foreign-income exemption.** Their benefit is the 17% rate on Thai salary.
- **The exemption is for income brought into Thailand.** The decree covers income derived abroad (from employment, a business carried on abroad, or property abroad) that is brought into Thailand. Foreign income you never bring in was not taxable in Thailand anyway, for anyone.

## Benefit 1: The Foreign Income Exemption

### Who gets it
Holders of the Wealthy Global Citizen, Wealthy Pensioner and Work-from-Thailand Professional LTR visas.

### Conditions
Based on Royal Decree 743 as recorded in this site's [source registry](/sources/):

- You must keep meeting the LTR qualifications BOI sets. If you stop qualifying, the benefit is suspended for that year.
- You must still **file a Thai tax return that declares the exempt income**. Exempt does not mean invisible.
- The exemption covers foreign income from employment, a business carried on abroad, or property situated abroad.

### What this site has not been able to confirm
The decree's wording refers to income from the previous tax year that is brought into Thailand. It was written in 2022, before the 2024 remittance rule (Order Por. 161/2566) began taxing foreign income brought in *any* later year. The official sources this site has checked do not say how the exemption applies to income from earlier years brought in later. If you plan to bring in several years of income at once, ask an adviser first.

## Benefit 2: The 17% Flat Rate for Highly-Skilled Professionals

Under Sections 3-4 of the decree, a Highly-Skilled Professional LTR holder can have Thai employment income taxed at a flat **17%** (by withholding), instead of the progressive rates that reach 35%.

Conditions recorded from the decree:

- It applies only to the **Highly-Skilled Professional** LTR category. The separate SMART visa programme is not covered.
- The employer must be a company or juristic partnership in a **targeted industry** under the national competitiveness, BOI investment-promotion or Eastern Economic Corridor laws.
- You cannot claim a refund or credit of the tax withheld at 17%.
- The decree sets no minimum salary for the rate itself. Eligibility depends on the employer and industry. BOI's visa criteria still include an income requirement (see below).

Because 17% is a flat rate on the whole salary, it helps most at higher salaries. At lower salaries the progressive rates, with their 0% and 5% bands, can come out lower, and you cannot claim any of the 17% back. Check with your employer or an adviser how the rate is applied in your case.

## Worked Example: What the Exemption Is Worth

Two Thai tax residents work remotely for the same overseas company. In 2026 each brings salary earned in 2026 into Thailand. After deductions and allowances, that leaves **฿${ltrExample.taxable.toLocaleString('en-US')}** of taxable income each. Neither has any Thai income.

| | Ordinary visa (for example a DTV or retirement visa) | LTR Work-from-Thailand Professional |
|---|---|---|
| Is the remitted salary assessable? | Yes: earned in 2024 or later, in a resident year (Por. 161/2566) | Exempt (Royal Decree 743), if the LTR conditions are met |
| Thai tax on it | **฿${Math.round(ltrExample.tax).toLocaleString('en-US')}** | **฿0** |
| Effective rate on taxable income | ${ltrExample.effectiveRatePercent.toFixed(1)}% | 0% |
| Still has to file a return? | Yes | Yes, declaring the exempt income |

The ordinary-visa figure comes from this site's tax engine (the same one the calculators use), applying the 2026 progressive brackets to ฿${ltrExample.taxable.toLocaleString('en-US')}. It leaves out foreign tax credits: if the salary was also taxed abroad and that country has a tax treaty with Thailand, the Thai tax may be lower.

**Try your own numbers:** the [foreign income calculator](/foreign-income-tax-calculator/) asks about your visa, flags LTR status, and shows what the tax would be if the exemption did not apply.

## LTR Visa Requirements (Summary)

From the official BOI LTR site, checked 24 November 2026. BOI can change these, so confirm on [ltr.boi.go.th](https://ltr.boi.go.th/) before you apply.

| Category | Main requirements (BOI) |
|---|---|
| Wealthy Global Citizen | At least USD 1 million in assets, including at least USD 500,000 invested in Thai government bonds, Thai companies or Thai property, made before you apply |
| Wealthy Pensioner | Age 50+; passive income (pension, rent, dividends, interest, realised gains) of at least USD 80,000 a year. Between USD 40,000 and 80,000 a year, an extra USD 250,000 investment in Thailand. Salary does not count |
| Work-from-Thailand Professional | Average personal income of at least USD 80,000 a year over the past two years (USD 40,000-80,000 with a master's degree or higher in some cases); employer is a listed company, or a private company with 3+ years of operation and USD 50 million combined revenue in the last 3 years, or a subsidiary of either |
| Highly-Skilled Professional | Work for a business, university, research centre or government agency in a targeted industry; the same USD 80,000 (or USD 40,000 + master's) income test, with exceptions for Thai government agency employees |

All categories also need health insurance of at least USD 50,000, Thai social security, or USD 100,000 held in a bank account for at least 12 months. BOI says every condition must be kept up for the life of the visa.

**Fee and length:** BOI lists a processing fee of 50,000 THB per person when paid in Thailand. The visa is issued for 10 years, but the first permission to stay is up to 5 years, extended for another 5 if you still qualify.

## LTR vs. Tax Treaties

- **A tax treaty (DTA)** usually lets you credit foreign tax against Thai tax on the same income. The income stays assessable in Thailand.
- **The LTR exemption** removes Thai tax on qualifying foreign income brought in, whether or not it was taxed abroad.

For how treaty credits work, see [Thai Double Tax Treaties](/articles/double-tax-agreements-thailand).

## What About Other Visas?

Royal Decree 743 is written for LTR holders only. Thailand Privilege (Elite), retirement, marriage and DTV visas carry no foreign-income exemption in the sources this site has checked. Their holders follow the normal [residency](/articles/understanding-thai-tax-residency) and [remittance](/articles/transferring-money-to-thailand-tax-rules) rules. See [DTV Visa and Thai Tax](/articles/dtv-visa-thailand-tax-guide) for a side-by-side comparison.

## Key Takeaways

1. **Three LTR categories are exempt on foreign income brought into Thailand**: Wealthy Global Citizen, Wealthy Pensioner and Work-from-Thailand Professional.
2. **Highly-Skilled Professionals get a 17% flat rate on Thai salary instead**, not the foreign-income exemption.
3. **You must keep qualifying and still file a return** declaring the exempt income.
4. **The 2024 rule makes the exemption worth more**, because ordinary residents are now taxed on foreign income earned since 2024 whenever they bring it in.
5. **How the exemption treats several years of income brought in at once is not settled** in the sources checked here. Get advice before large transfers.
    `,
    publishedAt: '2026-02-17',
    updatedAt: '2026-11-24',
    readTime: 9,
    category: 'International',
    calculatorCta: REMITTANCE_CALCULATOR_CTA,
    sources: [
      { label: 'Royal Decree No. 743 B.E. 2565 — LTR Visa Tax Provisions (English, hosted by BOI)', url: 'https://ltr.boi.go.th/documents/Royal%20Decree%20issued%20under%20the%20Revenue%20Code%20No.743%20(EN).pdf' },
      { label: 'BOI — Long-Term Resident (LTR) Visa: types and qualifications', url: 'https://ltr.boi.go.th/' },
      { label: 'BOI — LTR visa issuance information (fee, permission to stay)', url: 'https://ltr.boi.go.th/page/visa-issuance-info.html' },
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
    ]
  },
  {
    slug: 'thailand-tax-guide-for-expats',
    title: 'Thailand Tax for Expats: Complete Guide',
    excerpt: 'The general starting point for expat tax in Thailand — who counts as a resident, what income is taxed, how to file, and how double taxation is avoided — with links to the specialist guide for each topic.',
    content: `
## Do Foreigners Pay Tax in Thailand?

Yes — if you live in Thailand for 180 or more days in a calendar year, you are a Thai tax resident and are subject to Thai personal income tax. This applies regardless of your nationality, visa type, or where your employer is based.

For a shorter, topic-by-topic overview of the whole 2026 system before diving into this guide, see [Thailand Personal Income Tax 2026: The Complete Overview](/thailand-tax-2026/).

If you spend fewer than 180 days in Thailand in a given year, you are a non-resident for tax purposes. Non-residents are only taxed on income earned within Thailand, not on foreign income.

---

## The 180-Day Rule Explained

Thailand uses a simple residency test: any person who spends 180 days or more in Thailand during a calendar year is considered a Thai tax resident.

Key points:
- Days are counted per calendar year (1 January to 31 December)
- The law does not say how arrival and departure days count; count them to be cautious (the [180-day counter](/180-day-residency-counter/) shows both counts)
- The days do not need to be consecutive
- Your visa type has no effect on your residency status

If you are in Thailand from January through July — roughly 180 days — you are a Thai tax resident for that year. A single long stay and multiple short trips are treated the same way.

---

## What Income Is Taxed for Expats?

| Income Type | Non-resident (under 180 days) | Resident (180+ days) |
|---|---|---|
| Thai salary or wages | Taxable | Taxable |
| Thai freelance / business income | Taxable | Taxable |
| Foreign income remitted to Thailand | Not taxable | Taxable (since 2024) |
| Foreign income kept abroad | Not taxable | Not taxable |

The key change for residents is the 2024 rule (Order Por. 161/2566): foreign income earned on or after 1 January 2024, in a year you were resident, is assessable when you bring it into Thailand, even in a later year. Income earned before 2024 is not caught (Por. 162/2566), and savings are not income. The [foreign income calculator](/foreign-income-tax-calculator/) checks this transfer by transfer. Income left in an overseas account and never brought into Thailand is not taxed here.

---

## Thailand's Tax Rates

Thailand uses a progressive tax system. After allowances and deductions, your income is taxed at the following rates:

| Taxable Income (THB) | Rate |
|---|---|
| 0 – 150,000 | 0% |
| 150,001 – 300,000 | 5% |
| 300,001 – 500,000 | 10% |
| 500,001 – 750,000 | 15% |
| 750,001 – 1,000,000 | 20% |
| 1,000,001 – 2,000,000 | 25% |
| 2,000,001 – 5,000,000 | 30% |
| Above 5,000,000 | 35% |

For most expats earning moderate incomes, the effective rate (total tax divided by gross income) is well below the top marginal rate. Use the calculator to see your specific effective rate.

---

## Key Deductions Available to Expats

Before tax rates are applied, several deductions reduce your assessable income:

- **Personal allowance:** 60,000 THB for every taxpayer
- **Employment income deduction:** 50% of salary, capped at 100,000 THB
- **Spouse allowance:** 60,000 THB if your spouse has no income
- **Life insurance premiums:** up to 100,000 THB
- **Health insurance premiums:** up to 25,000 THB
- **Social security contributions:** full amount deductible
- **Provident fund:** up to 15% of wages; **RMF / SSF:** up to 30% of income; all retirement funds together max 500,000 THB

For a full list of deductions, see our guide to maximising Thai tax deductions.

---

## How to File Your Tax Return as an Expat

### Step 1: Get a Thai Tax ID Number

Before you can file, you need a 13-digit Thai Tax Identification Number (TIN) issued by the Revenue Department. If you are employed by a Thai company, your employer may have registered one for you. Otherwise, you apply in person at your local Revenue Department district office with your passport, current visa, and proof of address.

### Step 2: Choose the Right Form

- **PND 91:** For individuals whose only income is salary or pension from a single employer
- **PND 90:** For everyone else — freelance, rental, investment, foreign income, or multiple income sources

Most expats should use PND 90.

### Step 3: File by the Deadline

The filing deadline is 31 March each year for the previous calendar year. Online filing via the RD Smart Tax app or rd.go.th provides an 8-day extension to approximately 8 April.

---

## Avoiding Double Taxation

If you pay tax in another country on the same income, Thailand's network of Double Tax Agreements (DTAs) with 61 countries allows you to claim a foreign tax credit — reducing your Thai liability by the tax already paid abroad.

Thailand has DTAs with the United Kingdom, United States, Australia, Germany, France, Singapore, Japan, and many others. The treaty with each country specifies how different income types are treated.

---

## Special Situations

### LTR Visa Holders

Holders of the Long-Term Resident (LTR) Wealthy Global Citizen, Wealthy Pensioner, and Work-from-Thailand Professional visa categories are exempt from Thai tax on foreign income (from employment, business or property abroad) that they bring into Thailand, as long as they keep meeting the LTR qualifications and declare the exempt income on a tax return; the exemption is suspended for any year they do not (Royal Decree No. 743, Section 5). This is a significant benefit compared to the standard remittance-based tax rules.

### Digital Nomads

Remote workers earning foreign income and living in Thailand are Thai tax residents if they stay 180+ days. Their foreign income remitted to Thailand is taxable. The digital nomad article covers this in detail, including strategies for minimising the tax burden.

### Retirees

Retirees aged 65 and over receive an additional 190,000 THB income exemption on top of the standard allowances. The retirement tax guide covers all relevant rules including pension taxation and the LTR Wealthy Pensioner option.

### UK Expats

UK nationals must also manage their UK tax residency position when moving to Thailand. The Thailand tax for UK expats article covers the UK Statutory Residence Test, HMRC notifications, UK-Thailand DTA details, and National Insurance contributions.

### US Expats

US citizens face the unique challenge of US citizenship-based taxation regardless of where they live. The Thailand tax for US expats article covers FBAR reporting, FATCA obligations, the Foreign Earned Income Exclusion, and the Foreign Tax Credit.

---

## Key Takeaways

| If you... | Then... |
|---|---|
| Spend 180+ days in Thailand | You are a Thai tax resident |
| Earn income in Thailand | Always taxable here |
| Remit foreign income to Thailand | Taxable (since 2024) |
| Keep income abroad | Not taxable in Thailand |
| Hold an LTR visa | Foreign income is fully exempt |
| Pay tax abroad on the same income | Claim a DTA foreign tax credit |
    `,
    publishedAt: '2026-03-05',
    updatedAt: '2026-11-30',
    readTime: 8,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/6045.html' },
      { label: 'Thai Revenue Code Section 41 — Tax Residency', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'how-to-get-thai-tax-id-number',
    title: 'How to Get a Thai Tax ID Number (TIN)',
    excerpt: 'A practical guide to obtaining your Thai Tax Identification Number — what it is, who needs one, what documents to bring, and what to do after you have it.',
    content: `
## What Is a Thai Tax Identification Number?

A Thai Tax Identification Number (TIN) is a 13-digit number issued by the Revenue Department of Thailand. It identifies you in the Thai tax system and is required to:

- File an annual personal income tax return (PND 90 or PND 91)
- Claim a refund of overpaid or withheld tax
- Issue invoices if you are self-employed or freelancing
- Register for VAT if your revenue exceeds the threshold

For foreigners, the TIN is different from a Thai national ID card number (which non-citizens do not have). Your TIN is specific to the tax system.

---

## Do You Need a TIN?

You need a TIN if any of the following applies:

- You are a Thai tax resident (180+ days in Thailand) and have assessable income above the filing threshold
- Your Thai employer withholds income tax from your salary (you need a TIN to claim refunds)
- You are freelancing or self-employed and issue invoices to Thai clients
- You receive rental income from Thai property
- You want to file a return to claim a refund of excess withholding

**You may already have one.** If you are employed by a Thai company, your employer may have registered a TIN on your behalf when setting up your payroll. Check any withholding tax certificate (Form 50 Tawi) you have received from your employer or a Thai bank — your TIN will appear on that document.

---

## How to Check If You Already Have a TIN

Before visiting the Revenue Department, check these sources:

1. **Form 50 Tawi (withholding certificate)** from your employer — your TIN will be listed in the taxpayer section
2. **Bank withholding certificates** — if a Thai bank has withheld tax on your interest or dividends, your TIN may appear on the certificate
3. **Ask your HR department** — many Thai employers register TINs for foreign employees as part of the work permit and payroll process
4. **Revenue Department website** — if you have access to rd.go.th with your details, you may be able to look up your TIN

---

## How to Register in Person (Step-by-Step)

TIN registration for foreigners is done in person at a Revenue Department district office. You cannot register online as a foreign national.

### Documents to Bring

- **Passport** (original and photocopy)
- **Current visa** (shown in your passport)
- **Proof of address** in Thailand — a lease agreement, utility bill, or bank statement showing your Thai address

Bring photocopies of everything alongside the originals. The officer will keep photocopies and return the originals to you.

### At the Office

1. Go to your local Revenue Department district office — not the central Bangkok head office. Find your nearest office at rd.go.th/english.
2. Tell the officer you need to register for a Personal Income Tax Identification Number (you can say "TIN registration" — most officers at district offices are familiar with the request).
3. Fill in Form PP09, the taxpayer registration form. The officer will usually help you complete it.
4. The process takes approximately 15–30 minutes.
5. Your TIN is issued the same day and will appear on the registration document you receive.

### Practical Tips

- Go early in the morning to avoid queues
- If your Thai is limited, bring a translation or printout of your address in Thai
- No work permit is required to obtain a TIN — you only need your passport, visa, and proof of address
- Some district offices have English-speaking staff; smaller offices may not

---

## After You Get Your TIN

Once you have your TIN, several things become available to you:

### File Tax Returns

Use your TIN to file PND 90 or PND 91 returns each year by 31 March. You can file online via the RD Smart Tax app (available on iOS and Android) or at the Revenue Department office.

### Claim Refunds

If your employer has over-withheld tax, or if you have had 5% or 15% withholding applied to rental or investment income at a rate higher than your effective rate, you can claim a refund only after filing a return using your TIN.

### Freelance Invoicing

If you are self-employed or freelance, Thai clients may require your TIN on invoices before they can process payment. Some clients also need your TIN to withhold tax on payments (3% withholding applies to many freelance payments).

### Register for the RD Smart Tax App

Download the Revenue Department's official mobile app and log in with your TIN. This app allows you to file returns, check tax records, and track refund status from your phone.

---

## Frequently Asked Questions

### Can a company register a TIN on my behalf?
Yes — Thai employers commonly register TINs for their foreign employees as part of the onboarding process. If your employer has done this, you may already have a TIN without being aware. Ask your HR or payroll team.

### Do I need a work permit to get a TIN?
No. A work permit is not required to register for a TIN. You only need your passport, visa, and proof of a Thai address.

### Is my TIN the same as my Thai ID number?
No. Thai nationals have a 13-digit national ID card number that also serves as their TIN. Foreign nationals are issued a separate 13-digit TIN that is not linked to a Thai national ID.

### What if I lose my TIN or forget the number?
Return to the Revenue Department district office with your passport. They can look up your TIN on the system and reissue the registration document.
    `,
    publishedAt: '2026-03-05',
    readTime: 6,
    category: 'Filing',
    sources: [
      { label: 'Thai Revenue Department — TIN Registration', url: 'https://www.rd.go.th/english/6044.html' },
      { label: 'Thai Revenue Department — District Offices', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'mixed-savings-income-transfers-thailand',
    title: 'Savings and Income in One Account: How a Transfer to Thailand Is Taxed',
    excerpt: 'When a transfer is partly savings and partly income, only the income part can be taxed, but the Revenue Department gives no rule for splitting it. Worked examples, three ways to split, and the records to keep.',
    content: `
Most people who move to Thailand bring money in from one overseas account, and that account rarely holds just one kind of money. It has savings built up over years, this year's pension or salary, interest, maybe the proceeds of selling some shares. Since 2024 the difference matters: savings are not taxed when you bring them in, but income can be.

This guide works through what the Revenue Department says, three worked examples, and what to do when you cannot tell which part of a transfer is which.

## What the Revenue Department says

The rules come from Order Por. 161/2566 (as amended by Por. 162/2566) and the Revenue Department's own Q&A on it:

| Part of a transfer | Taxed when brought in? | Where it comes from |
|---|---|---|
| Savings, or the original amount you invested or deposited | No | RD Q&A, Q10 and Q11 |
| Interest, dividends, pension or salary earned from 1 January 2024 in a year you were resident | Yes, in the year you bring it in | Por. 161/2566; RD Q&A, Q1 |
| Gain on selling an investment | Only the gain (sale price minus cost), worked out per sale | RD Q&A, Q7 and Q13 |
| Income earned before 1 January 2024 | No | Por. 162/2566 |
| Income earned in a year you were in Thailand under 180 days | No | RD Q&A, Q5 |

For money that is partly savings and partly income, the Q&A (Q9) says it is up to you to assess, from the facts, which part you brought in. **It does not give a method.** There is no rule that a transfer comes from income first, or from savings first.

That leaves two separate problems: knowing how much of the account is income at all (a records problem), and deciding which part a given transfer came from (a splitting problem). The examples below show each.

## Example 1: Pension and savings in one account

Mark is a Thai tax resident in 2026 with no Thai income. His UK bank account holds 2,000,000 THB of savings and 600,000 THB of his 2026 UK workplace pension. During 2026 he transfers 1,000,000 THB to Thailand.

How much of that 1,000,000 is pension? The Q&A does not say. Here are three ways it could be split. None of them is confirmed by the Revenue Department:

| How the transfer is split | Pension counted | Thai tax, under 65 | Thai tax, 65 or older |
|---|---:|---:|---:|
| Income first: the pension is brought in before any savings | 600,000 | 21,500 | 5,000 |
| Pro rata: the same share as in the account (600,000 of 2,600,000) | 230,769 | 0 | 0 |
| Savings first: no pension is brought in until the savings run out | 0 | 0 | 0 |
| No split shown: the whole transfer counted as income | 1,000,000 | 83,000 | 50,000 |

The tax is worked out with the personal allowance (60,000 THB), the 50% expense deduction on a workplace pension (capped at 100,000 THB), and at 65+ the exemption of up to 190,000 THB. Taking the income-first row under 65: 600,000 − 100,000 − 60,000 = 440,000 taxable; the first 150,000 is taxed at 0%, the next 150,000 at 5% (7,500) and the last 140,000 at 10% (14,000), so 21,500 THB.

**What the table shows:**

- **The split can decide whether there is any tax at all.** Here it is the difference between 0 and 21,500 THB.
- **"Savings first" does not make the pension disappear.** The 600,000 THB of 2026 pension is still in the account. Whenever Mark brings it in, in 2026 or a later year, it is taxable in the year it arrives, because it was earned in 2026, a year he was resident.
- **Not being able to show any split is the worst case.** If Mark has no records of what the account held, the whole 1,000,000 THB may be treated as income. That is also what the foreign income calculator does if you choose "Mixed / not sure" and leave the income part blank.

## Example 2: Selling shares

Sarah, a Thai tax resident, sells shares in 2026 for 2,000,000 THB. She bought them for 1,500,000 THB. She brings the full 2,000,000 THB into Thailand.

Under Q7 of the Q&A, only the gain is assessable: 2,000,000 − 1,500,000 = 500,000 THB. There is no splitting problem here: the cost is a fact, and the rest of the sale price is her own money coming back.

| What Sarah can show | Amount counted | Thai tax |
|---|---:|---:|
| The purchase cost (contract notes, broker statements) | 500,000 | 21,500 |
| No record of the cost | up to 2,000,000 | up to 350,000 |

The 350,000 THB is what the calculator gives if the whole 2,000,000 THB is counted, as it does when no gain is entered. The difference is entirely about records: the purchase contract note is worth 328,500 THB to her.

Gains are worked out sale by sale (Q7), and only gains on sales from 1 January 2024 are caught. A gain that is never realised is not assessable (Q13).

## Example 3: A fixed deposit that matures

A 1,000,000 THB fixed deposit abroad matures in 2026 and pays 40,000 THB of interest. All 1,040,000 THB is transferred to Thailand.

Under Q10 and Q11, the 1,000,000 THB deposited is not assessable; the 40,000 THB of interest is. On its own, 40,000 THB of interest is under the personal allowance, so the tax is 0. If the whole 1,040,000 THB were counted as income, the tax would be 111,000 THB. The deposit certificate showing the amount put in is what separates the two.

## Which split should you use?

There is no answer from the Revenue Department, so this is a judgement about risk, not a rule:

- **Income first** counts all the income that could have been in the transfer, so it cannot understate it. It is the cautious choice.
- **Pro rata** and **savings first** give less tax now, but rely on the Revenue Department accepting the split if it asks. You would need records showing what the account held when you made each transfer.
- Whichever you use, **keep the same method across transfers** and keep the workings, so you can explain it if asked.
- If the amounts are large, this is a question for a Thai tax advisor before you file.

## Avoiding the problem from now on

The splitting problem only exists when savings and income share an account. Going forward:

- **Keep one account for income** (pension, salary, dividends) and **another for savings.** A transfer from the savings account is then savings, and its records are simple.
- **Interest is income, even on a savings account.** Have it paid into the income account if your bank allows, or keep a note of how much interest each account earned.
- **Before 2024 money:** a statement showing your balance on 31 December 2023 can help show that money in the account was there before the rule changed. Por. 162/2566 excludes income earned before 2024.
- **Bring in savings, leave income abroad** if you want to avoid tax in a year. Money left outside Thailand is not taxed under the remittance rule.

## Records to keep

For each transfer into Thailand, keep:

- the bank statement of the overseas account showing the transfer and the balance before it;
- for pensions and salary: payment statements showing what was paid and when;
- for shares and funds: purchase and sale contract notes showing cost and sale price;
- for deposits: the deposit certificate showing the amount deposited and the interest paid;
- a short note of how you split the transfer, if it was mixed, and why.

## Checking your own transfers

The [foreign income calculator](/foreign-income-tax-calculator/) takes each transfer separately. For a transfer that is part savings and part income, choose **Mixed / not sure** and enter the **income or gain part** you can support. If you leave it blank, the whole amount is counted, the cautious figure.

For the most you can bring in with no tax at all, see the [tax-free remittance calculator](/tax-free-remittance-calculator/). For the wider rule, see [Transferring Money to Thailand: 2024 Tax Rules](/articles/transferring-money-to-thailand-tax-rules).

*Examples assume a single person, a Thai tax resident in 2026 with no Thai income, claiming only the personal allowance, and income earned in 2026. Tax figures are from the foreign income calculator's engine and the Revenue Department's rate table. This is general information, not tax advice.*
    `,
    publishedAt: '2026-11-30',
    readTime: 8,
    calculatorCta: REMITTANCE_CALCULATOR_CTA,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Q&A on foreign income under Section 41 paragraph 2 (Thai): Q1, Q5, Q7, Q9, Q10, Q11, Q13', url: 'https://www.rd.go.th/fileadmin/user_upload/porphor/PIT_Sec41_Paragraph2_QnA.pdf' },
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Personal income tax rate table (Thai)', url: 'https://www.rd.go.th/59670.html' },
      { label: 'Thai Revenue Department — PND90 guide 2024 (expense deduction, 65+ exemption)', url: 'https://www.rd.go.th/fileadmin/download/english_form/2024/GUIDE_90_67_Complete.pdf' },
    ],
  },
  {
    slug: 'transferring-money-to-thailand-tax-rules',
    title: 'Transferring Money to Thailand: 2024 Tax Rules',
    excerpt: 'The 2024 rule change affects expats remitting foreign income to Thailand. Learn what is taxable, what is not, and how to manage transfers to stay compliant.',
    content: `
## The Old Rule vs. the 2024 Change

For many years, Thailand operated on a convenient remittance principle: foreign income was only taxable if you brought it into Thailand in the same calendar year you earned it. Income earned in 2022 and transferred to Thailand in 2023 was not taxable. Many expats used this rule to time their transfers strategically.

**That loophole closed on 1 January 2024.**

Under Revenue Department Order Por. 161/2566, foreign income that a Thai tax resident earned on or after 1 January 2024 is assessable when it is brought into Thailand, in that year or any later year. Two limits keep this narrower than it is often described:

- **Income earned before 1 January 2024 is not caught.** Order Por. 162/2566 keeps the old rule for it, so salary earned in 2020 and transferred in 2025 is not assessable under the new rule.
- **Residency is tested in the year the income was earned.** The Revenue Department's Q&A on the rule says income from a year you were not a Thai tax resident is not caught, even if you are resident when you bring it in.

To check your own transfers one by one, use the [foreign income calculator](/foreign-income-tax-calculator/).

This change affects every Thai tax resident who receives money from abroad.

---

## What Counts as "Remitting" Money to Thailand?

A remittance is any movement of money from a foreign source into Thailand for your use. This includes:

- **International wire transfers** to a Thai bank account
- **ATM cash withdrawals** in Thailand using a foreign debit card
- **Credit or debit card purchases** in Thailand charged to a foreign account
- **Digital transfers** via Wise, Revolut, PayPal, or similar services to a Thai account or used for Thai purchases
- **Cash brought into Thailand** above the reporting threshold (currently USD 20,000 or equivalent)

---

## What Is NOT Taxable When Brought Into Thailand?

Not everything transferred to Thailand is income. The following are generally not assessable:

- **Capital accumulated before you became a Thai tax resident** — savings you held before your Thai residency began are capital, not income
- **Income earned before 1 January 2024**: under Order Por. 162/2566 the new rule does not apply to it. Keep documents showing when it was earned
- **Gifts from non-residents** — money given to you by a person who is not a Thai tax resident is not assessable income in your hands
- **Loans** — borrowed money is not income
- **Inheritance** — money inherited is not assessable personal income

**The critical distinction is income vs. capital.** If you are transferring savings accumulated before your Thai residency, or pre-2024 savings, document this clearly. Bank statements, investment records, and a clear record of when funds were earned versus when they were saved will support your position if the Revenue Department queries a transfer.

---

## Who Is Affected?

| Situation | Affected by the 2024 change? |
|---|---|
| Thai tax resident (180+ days), remitting foreign income | Yes — taxable |
| Non-resident (under 180 days), remitting anything | No — non-residents pay Thai tax only on Thai-sourced income |
| Thai tax resident remitting pre-residency savings | No — capital, not income |
| Tourist using a foreign card in Thailand | No — not a tax resident |

---

## Practical Examples

| Scenario | Taxable? |
|---|---|
| UK expat wires monthly salary to Thai bank account | Yes |
| Retiree transfers savings accumulated over 10 years before moving to Thailand | No (capital) |
| Digital nomad sends Wise payment to Thai account for rent | Yes |
| Remote worker receives salary into foreign account; withdraws at Bangkok ATM | Yes |
| Investor transfers dividends earned offshore, kept in foreign account | No (not remitted) |
| Investor remits those same dividends to Thailand in a later year | Yes (once remitted) |

---

## How Much Tax Would You Pay?

Remitted foreign income is added to your total assessable income for the year and taxed at progressive rates after your personal allowances and deductions. There is no flat rate for remitted income.

At 60,000 THB personal allowance and 100,000 THB employment deduction, the first approximately 310,000 THB of total income is effectively tax-free for a salaried employee. Income above that is taxed from 5% upwards.

Use the calculator to estimate your total tax position including any remitted foreign income.

---

## How to Reduce the Tax on Remittances

### Transfer Only What You Need

The simplest approach: remit only what you need to cover your Thai living expenses. Money kept in an overseas account is not taxable. Keep foreign savings, investments, and income offshore until you actually need the funds in Thailand.

### Transfer Capital, Not Income

If you have both savings (capital) and current income in the same overseas account, consider opening a separate account for pre-residency savings or pre-2024 funds. Keeping them separate makes it easier to document which transfers are capital (not taxable) and which are income (taxable). For worked examples of a mixed transfer, and three ways to split one, see [Savings and Income in One Account](/articles/mixed-savings-income-transfers-thailand/).

### Consider the LTR Visa

For higher-income earners, the Long-Term Resident (LTR) Wealthy Global Citizen, Wealthy Pensioner, and Work-from-Thailand Professional visa categories exempt foreign income (from employment, business or property abroad) brought into Thailand from Thai tax, as long as you keep meeting the LTR qualifications and declare the exempt income on a tax return; the exemption is suspended for any year you do not (Royal Decree No. 743, Section 5). If you qualify, that removes most of the remittance tax problem. The eligibility requirements are in [LTR Visa Tax Benefits](/articles/ltr-visa-tax-benefits).

### Claim DTA Foreign Tax Credits

If you have already paid tax on the remitted income in your home country, the Double Tax Agreement between Thailand and that country may allow you to claim a foreign tax credit — reducing your Thai tax by the amount already paid abroad. You cannot pay tax twice on the same income under a DTA.

---

## Record Keeping

Good documentation protects you if the Revenue Department ever queries a transfer:

- **Bank statements** showing the source of funds and when they were deposited
- **Pay slips or employment records** showing when income was earned
- **Investment records** distinguishing capital gains from dividends and interest
- **A clear record of the date you became a Thai tax resident** — this is the baseline for the capital vs. income distinction

There is no formal registration process for declaring capital transfers. The documentation is for your own protection and must be produced if queried.
    `,
    publishedAt: '2026-03-05',
    readTime: 7,
    updatedAt: '2026-11-30',
    calculatorCta: REMITTANCE_CALCULATOR_CTA,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Q&A on foreign income under Section 41 paragraph 2 (Thai)', url: 'https://www.rd.go.th/fileadmin/user_upload/porphor/PIT_Sec41_Paragraph2_QnA.pdf' },
      { label: 'Revenue Department Circular P.161/2566', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/6045.html' },
    ],
    relatedExamples: ['foreign-income-remittance-timing'],
  },
  {
    slug: 'thailand-tax-for-uk-expats',
    title: 'Thailand Tax for UK Expats: A Complete Guide',
    excerpt: 'UK nationals in Thailand face tax in both countries — covering the UK-Thailand tax treaty, pensions, rental income, and residency rules for expats.',
    content: `
## The Dual Tax Position for UK Citizens

When you move to Thailand as a UK national, you do not automatically leave the UK tax system. Two things happen simultaneously:

1. **Thailand** taxes you on Thai income and — once you become a Thai tax resident (180+ days per year) — on foreign income you remit to Thailand
2. **The UK** continues to tax you on UK-sourced income until you have formally established non-residency under the UK Statutory Residence Test

The UK-Thailand Double Tax Agreement (DTA) prevents you from paying full tax twice on the same income, but it does not eliminate all obligations. Understanding both sides is essential.

---

## Leaving the UK for Tax Purposes

The UK Statutory Residence Test (SRT) determines whether you remain a UK tax resident after leaving. You do not automatically stop being a UK resident just by moving abroad — you must meet specific conditions.

**Automatic non-residence applies if:**
- You spend fewer than 16 days in the UK in the tax year, or
- You spend fewer than 46 days in the UK and were not UK-resident in any of the previous 3 tax years, or
- You work full-time overseas (averaging 35+ hours per week) with fewer than 91 days in the UK

Once you qualify as UK non-resident, you are no longer taxed by the UK on most foreign income. However, **the UK still taxes non-residents on UK-sourced income** — salary from UK employers, UK rental income, and UK pension income (with exceptions — see below).

### Notifying HMRC

Notify HMRC of your departure using **form P85** (available at gov.uk). This starts the process of adjusting your UK tax position.

---

## What Income Does Thailand Tax for UK Expats?

Once you are a Thai tax resident (180+ days per year), Thailand taxes:

- **Thai employment income** — salary, bonuses, benefits from a Thai employer
- **UK salary or self-employment income** remitted to Thailand — taxable since the 2024 remittance rule change
- **UK private pension income** remitted to Thailand — taxable (credit available for any UK tax withheld)
- **UK rental income** remitted to Thailand — potentially taxable; DTA credit available
- **Investment income** (dividends, interest) remitted to Thailand from any source

Income left in a UK bank account and not remitted to Thailand is not taxed here.

---

## The UK-Thailand Double Tax Agreement

The UK and Thailand have a DTA that covers most income types. The key provisions:

- **Employment income:** taxable where the work is performed. Thai employment income is taxed in Thailand; UK employment income is taxed in the UK (and may also be assessed in Thailand if remitted, with a credit)
- **Dividends:** taxable in both countries, but withholding rates are capped; credits available
- **Interest:** taxable in both countries; withholding capped at 25% in source country
- **Pensions:** see below — the treatment depends heavily on the type of pension

**Government service pensions** — under Article 19(2), a pension paid by the UK government, or a UK local authority, for services of a governmental nature is taxable **only in the UK**, not in Thailand, **unless you are both a Thai national and a Thai resident**. Civil service and armed forces pensions are the clear cases; whether an NHS, teachers' or local government scheme counts depends on the scheme, so check with it or with HMRC. This is a significant exception for many UK expats.

**Private pensions, workplace pensions, and SIPPs** — the treaty has no general pensions article, so they are taxable in Thailand under Thai law when brought in. The UK may also tax them; any UK tax actually paid can be credited against the Thai tax on them (Article 23(3)). A workplace pension or SIPP drawn as a pension is Section 40(1) income in Thailand, so it gets the 50% expense deduction (max 100,000 THB, shared with any Thai salary); see [the expense deduction on a taxable pension](/articles/foreign-pension-income-thailand-tax#the-expense-deduction-on-a-taxable-pension).

---

## UK State Pension in Thailand

The UK State Pension is taxable in Thailand for Thai tax residents. No article of the UK-Thailand treaty covers it, so it is treated as ordinary foreign pension income remitted to Thailand.

**Your State Pension will be frozen.** GOV.UK says that once you move to Thailand your UK State Pension stops receiving yearly increases, because Thailand has no social security agreement with the UK. It stays at the amount you were paid when you moved, or when you first claimed if you were already living here, and only goes up to the current rate if you return to live in the UK. For comparison, the full new State Pension is £241.30 a week in 2026/27. Its value falls with inflation over a long retirement, which is worth factoring into your plans alongside the Thai tax position.

**Practical steps:**
1. Declare the full State Pension amount on your Thai PND 90 return each year
2. Apply personal allowances and the standard tax calculation — most retirees with only modest additional income will pay little or no Thai tax after allowances. The Revenue Department has not said whether the State Pension gets the 50% Section 40(1) expense deduction that a workplace pension gets, so our calculators leave it off

For full details on UK and other foreign pension taxation, see the foreign pension income article.

---

## UK Rental Income While Living in Thailand

If you own rental property in the UK while living in Thailand:

- **UK tax:** Rental income is always taxable in the UK. You must file a UK Self Assessment return each year.
- **Thai tax:** If you remit rental income to Thailand, it is potentially assessable as foreign income. The DTA credit prevents double payment.
- **Non-Resident Landlord (NRL) scheme:** Register with HMRC as a non-resident landlord so your letting agent or tenant pays rent gross (without withholding). This avoids over-withholding that you then need to reclaim.

---

## What to Do Before You Leave the UK

### 1. File Form P85

Notify HMRC of your departure and estimated date of leaving. This triggers a review of your UK tax position.

### 2. Register as a Non-Resident Landlord

If you own UK rental property, register with HMRC's NRL scheme before leaving. Without this, letting agents must withhold 20% of gross rent.

### 3. Review Your National Insurance Position

*Correction, 21 December 2026: this section previously recommended voluntary Class 2 contributions at about £3.45 a week (2024/25 rate). That option ended for time abroad from the 2026 to 2027 tax year, so the section has been rewritten for the rules from 6 April 2026. Thanks to the reader who reported it.*

Once you leave the UK, you stop automatically building State Pension entitlement. The rules for topping this up from abroad **changed on 6 April 2026**, so older advice about cheap Class 2 contributions no longer applies to most people moving now.

**From the 2026 to 2027 tax year onwards (per GOV.UK):**

- **Voluntary Class 2 NICs can no longer be paid for time abroad**, apart from narrow exceptions (certain self-employed people covered by a social security agreement, and volunteer development workers).
- **Voluntary Class 3 NICs** remain available, but new applications for time abroad after 5 April 2026 need either **10 years living in the UK in a row** or **10 years of qualifying NI contributions** (previously 3 years).
- The **Class 3 rate for 2026 to 2027 is £18.40 a week** (about £957 for a full year).

**Transition:** if you applied to pay voluntary Class 2 or Class 3 for 2024 to 2025 or 2025 to 2026 on or before 5 April 2026, you may be able to use the previous (3-year) rules, provided you also apply for Class 3 for 2026 to 2027 on or before 5 April 2027. The changes do not stop you paying voluntary contributions for tax years before 2026 to 2027.

Whether Class 3 is worth it depends on your NI record, how many qualifying years you still need and how long you expect to draw the State Pension — this is a decision to check against your own forecast, not a blanket recommendation. Check your NI record and State Pension forecast on GOV.UK, and confirm your eligibility with HMRC before paying.

---

## ISAs and UK Investments

UK ISAs remain tax-free for UK tax purposes after you leave — no UK tax on interest or gains. However, Thailand has no equivalent ISA concept:

- ISA income that you remit to Thailand is potentially assessable in Thailand
- ISA capital gains remitted to Thailand are assessable as foreign income

A practical strategy: hold ISA income offshore and transfer capital (original investment amounts) to Thailand instead, keeping income generating within the ISA wrapper overseas.

---

## Filing Summary

| Obligation | Country | Deadline | Form |
|---|---|---|---|
| Thai income tax (all income sources) | Thailand | 31 March | PND 90 or PND 91 |
| UK income tax (UK-sourced income) | UK | 31 January | Self Assessment SA100 |
| UK NRL quarterly return (if applicable) | UK | Quarterly | NRL1 |
| HMRC departure notification | UK | When leaving | P85 |
    `,
    publishedAt: '2026-03-05',
    updatedAt: '2026-12-21',
    readTime: 9,
    category: 'International',
    sources: [
      { label: 'GOV.UK — Planning for later life as a British person in Thailand (frozen State Pension)', url: 'https://www.gov.uk/guidance/planning-for-later-life-as-a-british-person-in-thailand' },
      { label: 'GOV.UK — State Pension if you retire abroad', url: 'https://www.gov.uk/state-pension-if-you-retire-abroad' },
      { label: 'GOV.UK — State Pension rates from April 2026', url: 'https://www.gov.uk/government/news/over-12-million-pensioners-to-receive-575-state-pension-boost' },
      { label: 'HMRC — Statutory Residence Test', url: 'https://www.gov.uk/government/publications/rdr3-statutory-residence-test-srt/guidance-note-for-statutory-residence-test-srt-rdr3' },
      { label: 'HMRC — Form P85 (Leave the UK)', url: 'https://www.gov.uk/tell-hmrc-change-of-details' },
      { label: 'UK-Thailand Double Tax Agreement', url: 'https://www.gov.uk/government/publications/thailand-tax-treaties' },
      { label: 'HMRC — Non-Resident Landlord Scheme', url: 'https://www.gov.uk/government/publications/non-resident-landord-guidance-notes-for-letting-agents-and-tenants-non-resident-landlords-scheme-guidance-notes/what-the-non-resident-landlords-scheme-is' },
      { label: 'GOV.UK — Voluntary National Insurance: if you live or work abroad', url: 'https://www.gov.uk/voluntary-national-insurance-contributions/if-you-live-or-work-abroad' },
      { label: 'GOV.UK — Voluntary National Insurance contributions abroad from 6 April 2026', url: 'https://www.gov.uk/government/publications/voluntary-national-insurance-contributions-for-periods-abroad-from-6-april-2026/voluntary-national-insurance-contributions-abroad-from-6-april-2026' },
      { label: 'GOV.UK — Voluntary National Insurance rates', url: 'https://www.gov.uk/voluntary-national-insurance-contributions/rates' },
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/6045.html' },
    ]
  },
  {
    slug: 'rental-income-tax-thailand',
    title: 'Rental Income Tax in Thailand: A Practical Guide',
    excerpt: 'Rental income from Thai property is taxable for all owners. Learn how tax is calculated, the 30% expense deduction, and withholding rules for corporate tenants.',
    content: `
## Is Rental Income Taxable in Thailand?

Yes. Rental income from Thai property is assessable personal income under Section 40(5) of the Revenue Code. This applies whether you are:

- A Thai national
- A foreign national who owns Thai property (foreigners can legally own condominiums in Thailand on a freehold basis)
- A Thai tax resident or a non-resident earning rental income from a Thai property

Non-residents are taxed on Thai-sourced income even if they do not spend 180 days in Thailand. Rental income from Thai property is Thai-sourced income.

---

## How Rental Income Tax Is Calculated

### Step 1: Choose Your Expense Deduction Method

You have two options for deducting expenses from your gross rental income:

**Option A: 30% Flat-Rate Deduction (Most Common)**

Deduct 30% of gross rental income automatically, with no receipts or documentation required. Net assessable income = 70% of gross rent.

The 30% rate is for houses, condos, other buildings and vehicles. Renting out land gets a lower flat rate: 20% for agricultural land and 15% for other land. Other property (such as equipment) gets 10%. The calculator asks what you're renting out and applies the matching rate.

This is the standard approach for most individual landlords. It is simple, requires no paperwork, and is accepted by the Revenue Department without question.

**Option B: Actual Expense Deduction**

Deduct documented actual expenses including repairs, maintenance, management fees, insurance, and depreciation. This requires receipts and records.

Only worthwhile if your actual costs genuinely exceed 30% of gross rent — which is uncommon for residential lettings.

### Step 2: Apply Progressive Tax Rates

Your net rental income is added to your total assessable income for the year. Progressive income tax rates apply after all allowances and deductions (personal allowance, employment deduction, etc.).

### Step 3: Claim Withholding Credits (If Applicable)

If a company paid you rent and withheld 5%, claim this as a credit against your total tax liability.

---

## Worked Example

**Scenario:** A single expat earns 30,000 THB per month from renting a Bangkok condo. No other income.

| Item | Amount (THB) |
|---|---|
| Annual rental income | 360,000 |
| Less 30% flat-rate deduction | −108,000 |
| Net assessable rental income | 252,000 |
| Less personal allowance | −60,000 |
| Taxable income | 192,000 |
| First 150,000 THB at 0% | 0 |
| Remaining 42,000 THB at 5% | 2,100 |
| Total tax due | 2,100 THB |

Effective tax rate on gross rental income: approximately 0.6%.

---

## Withholding Tax from Corporate Tenants

If your tenant is a company (not an individual), the company is legally required to withhold **5% of rent** at source before paying you. This is common when renting to businesses, multinational companies, or organisations.

What this means in practice:
- Your tenant pays you 95% of the agreed rent and remits 5% directly to the Revenue Department
- They issue you a withholding tax certificate showing the amount withheld
- You include the gross rent (100%) in your income on your PND 90 return and claim the 5% withholding as a tax credit

**Important:** Corporate tenants are supposed to provide this certificate automatically, but some do not. Actively request it — you need it to claim the credit.

Individual tenants (private renters) have no withholding obligation. They simply pay you the agreed rent in full.

---

## Filing Threshold for Rental Income

The filing threshold for rental and investment income is lower than for salary income:

- **Single individual:** 60,000 THB per year in rental income (gross) triggers a filing requirement
- **Married couple:** 120,000 THB per year combined

This means even modest rental income — such as renting a spare room — may require you to file a PND 90 return.

---

## Rental Income from Overseas Property

If you are a Thai tax resident and own rental property abroad:

- Income from overseas property is **not taxable in Thailand if it remains offshore** — only remitted income is taxable
- If you transfer overseas rental income to a Thai bank account, it becomes assessable income in Thailand
- The Double Tax Agreement between Thailand and the property's country may allow a foreign tax credit for tax already paid in the source country

**Practical approach:** Keep overseas rental income in a foreign account. Transfer capital or older savings (not the rental proceeds themselves) to cover your Thai living expenses.

---

## Tips for Property Owners in Thailand

1. **File PND 90** — rental income cannot be declared on PND 91 (which is for employment income only)
2. **Collect withholding certificates** from corporate tenants proactively — don't wait for them to offer
3. **Keep lease agreements** for at least 5 years (the Revenue Department audit window)
4. **Declare all rental income** — the Revenue Department has access to Land Department records of registered leases
5. **Consider the 30% flat deduction** unless your documented actual costs clearly exceed this
6. **Foreign rental income:** make a conscious decision about whether to remit it to Thailand, as once remitted it is taxable
    `,
    publishedAt: '2026-03-05',
    readTime: 6,
    category: 'Tax Basics',
    sources: [
      { label: 'Thai Revenue Code Section 40(5) — Rental Income', url: 'https://www.rd.go.th/english/6045.html' },
      { label: 'Thai Revenue Department — Personal Income Tax Guide', url: 'https://www.rd.go.th/english/index-eng.html' },
    ]
  },
  {
    slug: 'dtv-visa-thailand-tax-guide',
    title: 'DTV Visa and Thai Tax: What You Actually Owe',
    excerpt: 'The Destination Thailand Visa creates real tax questions — especially around the 180-day rule. Here\'s what Soft Power and Digital Nomad DTV holders need to know about Thai income tax.',
    content: `
## What is the DTV?

The Destination Thailand Visa (DTV) is a long-stay visa launched in 2024 designed for people who want to spend extended time in Thailand without committing to permanent residency. It is valid for five years and allows stays of up to 180 days per entry.

There are two DTV subtypes:

### Soft Power DTV
For people participating in Thailand's approved cultural and lifestyle activities:
- Muay Thai training
- Thai cooking classes
- Traditional arts, crafts, or music
- Thai language study
- Wellness and yoga programs
- Certain sports and creative activities

Applicants must show evidence of enrollment in an approved program and demonstrate sufficient funds (generally 500,000 THB or equivalent).

### Digital Nomad DTV
For remote workers and freelancers employed by or contracting for **overseas companies**. The key requirement is that your work and income must originate outside Thailand — you are not employed by a Thai entity and not performing work *for* Thai clients or businesses.

## The Core Tax Question

A common misconception among DTV holders is that the visa itself resolves your tax obligations — that because you're on a "tourist-style" long-stay visa, Thai tax simply doesn't apply. This is incorrect.

**Your visa type does not determine your tax residency.** Your tax obligations in Thailand are determined by how many days you spend in the country in a given calendar year.

## The 180-Day Rule and What It Means for DTV Holders

Thailand's personal income tax system is based on one straightforward test:

> **If you spend 180 days or more in Thailand during a calendar year (January–December), you are a Thai tax resident for that year.**

Days do not need to be consecutive. The law does not say how arrival and departure days are counted, so count them to be cautious; the [180-day residency counter](/180-day-residency-counter/) adds up your stays. The 180-day threshold is per calendar year, not per visa period.

### The DTV and the 180-Day Overlap

The DTV allows up to **180 days per entry** — a number that is not a coincidence, and not a tax loophole. It is a visa duration limit, not a tax exemption.

This creates a practical tension:

| DTV Usage Pattern | Tax Residency Outcome |
|---|---|
| Enter once, stay fewer than 180 days, leave | **Non-resident** — no Thai tax obligation on foreign income |
| Enter twice in one year, total days in Thailand ≥ 180 | **Tax resident** — Thai tax obligations apply |
| Stay close to 180 days, exit and re-enter | Depends on **total days in the calendar year**, not per entry |

Many DTV holders are surprised to find they have crossed the 180-day threshold without realising it, particularly those who treat the DTV as a home base and make short trips abroad.

## Soft Power DTV: Tax Implications

If you hold a Soft Power DTV and are primarily participating in cultural activities, your situation depends on:

1. **Your income source** — Are you earning anything while in Thailand?
2. **Your residency status** — Have you crossed 180 days in the calendar year?

### If you earn no income while in Thailand
If you live on savings you built up before you became a Thai tax resident, or on a partner's money, and earn nothing yourself, your Thai tax obligation is usually minimal or nil: under the Revenue Department's Q&A on foreign income, savings (principal) are not assessable income. Passive income is different. Foreign dividends, interest or rent that you earn while resident and bring into Thailand are income, not savings. You would not typically need to file a Thai tax return unless you have taxable Thai-sourced income (e.g. interest from a Thai bank account above a small threshold).

### If you earn income and become tax resident
Once you cross 180 days and become a Thai tax resident, you are liable for tax on:

- **Thai-sourced income** (any income generated from work or services performed in Thailand)
- **Foreign income brought into Thailand**, if it was earned on or after 1 January 2024 in a year you were a Thai tax resident (see "The 2024 Foreign Income Rule Change" below)

### A grey area: working while on Soft Power DTV
The Soft Power DTV does not include a work permit. Performing work services for Thai or foreign clients while on this visa is technically not authorised. However, **tax obligations exist independently of work permit status** — if you earn income and remit it to Thailand, it is assessable income under Thai law regardless of your visa category.

## Digital Nomad DTV: Tax Implications

The Digital Nomad DTV has a specific profile in mind: a person working remotely for a foreign employer or clients, earning in a foreign currency, and bringing some of that money into Thailand to cover living expenses.

### The key variable: days in Thailand

**Under 180 days in a calendar year (non-resident):**
- You are only taxed on income that is **sourced in Thailand**
- Foreign income — salary, freelance payments, dividends from overseas — is generally not taxable in Thailand
- Most Digital Nomad DTV holders who manage their stays carefully fall into this category

**180 days or more in a calendar year (tax resident):**
- Thai-sourced income is taxable
- **Foreign income remitted to Thailand becomes taxable** under the 2024 rule change
- This includes money transferred from a foreign bank account, ATM withdrawals in Thailand from a foreign card, and potentially credit card spend charged to a foreign account

### The 2024 Foreign Income Rule Change

Before 2024, foreign income was only taxable if a Thai tax resident brought it into Thailand in the *same year* it was earned. Money earned one year and transferred the next escaped Thai tax.

Revenue Department Order **Por. 161/2566** changed this from 1 January 2024. Three details matter for DTV holders, and many guides get them wrong:

1. **Income earned before 1 January 2024 keeps the old rule.** A follow-up order, **Por. 162/2566**, says income that arose before 2024 is not caught, even if you bring it in now. Keep records that show when the money was earned.
2. **Residency is tested in the year the income was earned.** The Revenue Department's Q&A on the rule says what matters is whether you were resident in the year the income arose, not the year you transfer it. Income from a year you spent under 180 days in Thailand is not caught, even if you are resident when you bring it in.
3. **Only income is taxed, not savings.** The same Q&A says principal (savings) is not assessable income. If a transfer mixes savings and income, you work out the income part yourself, because the rules give no ordering formula.

So for a Digital Nomad DTV holder, the question is not "did I bring money in?" but "did I bring in income that I earned in 2024 or later, in a year I was a Thai tax resident?"

**Work it out per transfer:** the [foreign income calculator](/foreign-income-tax-calculator/) asks these three questions for each transfer you list, then estimates the Thai tax.

## What Counts as "Remittance"?

For tax residents, understanding what constitutes a taxable remittance matters:

| Action | Treated as Remittance? |
|---|---|
| Bank transfer from foreign account to Thai bank account | Yes |
| ATM withdrawal in Thailand using a foreign debit card | Yes |
| Receiving salary into a Thai bank account | Yes |
| Foreign credit card purchases made in Thailand | Unclear: not settled in the official sources this site has checked. Ask an adviser if you spend large amounts this way |
| Paying for Thai accommodation directly from overseas | Generally no — payment did not enter Thailand |

The safer assumption is that **money you use or access in Thailand from foreign sources counts as remittance**. Whether that remittance is *taxable* then depends on the three tests above: when the money was earned, whether you were resident that year, and whether it is income or savings.

### Example: a DTV holder's first resident year

Alex arrives on a Digital Nomad DTV in mid-2025 and spends 120 days in Thailand that year. In 2026 Alex stays 200 days and transfers money from a foreign account three times:

| Transfer in 2026 | Where the money came from | Caught by the 2024 rule? |
|---|---|---|
| Transfer 1 | Salary earned in 2023 | No: earned before 1 January 2024 (Por. 162/2566) |
| Transfer 2 | Salary earned in 2025 | No: Alex was not resident in 2025 (under 180 days) |
| Transfer 3 | Salary earned in 2026 | Yes: earned in 2024 or later, in a year Alex is resident |

Only the third transfer is assessable income for 2026, and Alex would add it to any Thai-sourced income on the 2026 return. A foreign tax credit may reduce the Thai tax if the income was taxed in a country that has a tax treaty with Thailand. [Enter transfers like these in the calculator](/foreign-income-tax-calculator/) to see the estimate.

## Do DTV Holders Have to File a Tax Return?

Filing obligations depend on:

1. **Whether you are tax resident** (180+ days)
2. **Whether your assessable income exceeds the filing threshold**

### Filing thresholds (2024):
- Single filer: assessable income exceeding **120,000 THB** per year
- Married filer: assessable income exceeding **220,000 THB** per year

If you are a tax resident and your remitted foreign income (plus any Thai-sourced income) exceeds these thresholds, you are required to file a **PND 90** return by **31 March** of the following year.

**Non-residents with no Thai-sourced income typically have no filing obligation.**

## What Happens if You Don't Pay or File?

Thailand's Revenue Department has historically focused enforcement on higher-income residents and those with clear Thai-sourced income. However, enforcement is increasing, particularly around foreign income remittance following the 2024 rule change.

Potential consequences of non-compliance:

| Situation | Consequence |
|---|---|
| Filed late | Surcharge of 1.5% per month on unpaid tax |
| Failed to file | Penalty of up to 200% of tax owed (in egregious cases) |
| Underpaid tax | Interest of 1.5% per month on the shortfall |
| Criminal non-compliance | Fines and, in extreme cases, prosecution |

For most DTV holders with modest foreign income and careful day counting, enforcement risk is low. But the obligations are real — and claiming ignorance of the rules is not a recognised defence under Thai tax law.

### Practical risk factors that raise enforcement probability:
- Holding a Thai bank account with large, regular foreign transfers
- Having a Thai Tax ID number (TIN) on file with the Revenue Department
- Owning Thai property (triggers Revenue Department attention)
- Running any Thai-registered business activity

## Does the DTV Offer Any Tax Exemptions?

**No.** No tax rule this site has found gives DTV holders special treatment. The [LTR visa](/articles/ltr-visa-tax-benefits) is different: Royal Decree No. 743 exempts foreign income brought into Thailand for three LTR categories, subject to conditions.

If you want a visa with a built-in tax benefit for foreign income, the LTR Work-from-Thailand Professional category is worth a look. Its entry requirements are much higher.

## Comparison: DTV vs. LTR Tax Treatment

| Feature | DTV (Both Types) | LTR Work-from-Thailand Professional |
|---|---|---|
| Foreign income brought into Thailand | Taxable under the 2024 rule if you are resident | Exempt under Royal Decree No. 743, if you keep meeting the LTR conditions and file a return declaring the income |
| Tax residency test | 180 days in a calendar year | 180 days in a calendar year (the exemption applies on top of it) |
| Income requirement | See the DTV rules | Average personal income of USD 80,000 a year over the past two years (USD 40,000 with a master's degree or higher in some cases), per BOI |
| Employer requirement | Overseas employer or clients (Digital Nomad DTV) | A listed company, or a private company with at least 3 years of operation and USD 50 million combined revenue over 3 years, or a subsidiary of either, per BOI |
| Visa fee | See the DTV rules | 50,000 THB per person when paid in Thailand (BOI) |

LTR figures are taken from the BOI LTR site, checked 24 November 2026. BOI can change them, so confirm on [ltr.boi.go.th](https://ltr.boi.go.th/) before applying.

## Practical Guidance for DTV Holders

### Track your days carefully
Keep a personal log of entry and exit dates. Immigration stamps are not always reliable for counting — carry a personal record. Apps like TravelSpend or a simple spreadsheet work well.

### Know your threshold
If you are approaching 180 days, you face a choice: either extend your stay and accept tax residency obligations, or exit Thailand and reset the count before the calendar year ends.

### Understand your income picture
If you are a non-resident for the full year, your foreign income is generally not taxable in Thailand. If you become a tax resident, total remittances to Thailand need to be tracked and reported.

### Get a Thai Tax ID if you plan to file
If you become tax resident and need to file, you will need a Thai Tax ID number. These are issued at the local Revenue Department office. [Learn how to get one here](/articles/how-to-get-thai-tax-id-number).

### Consider professional advice for complex situations
If you earn significant foreign income, have income from multiple countries, or are uncertain about your residency count, a Thai tax advisor familiar with expat situations is worth consulting. The cost is typically far less than a penalty assessment.

## Summary

| Situation | Tax Obligation |
|---|---|
| DTV holder, under 180 days in Thailand | No Thai tax on foreign income; only Thai-sourced income is taxable |
| DTV holder, 180+ days, no income remitted | Minimal — but file if assessable Thai income exceeds threshold |
| DTV holder, 180+ days, remitting foreign income | Tax resident — foreign remittances are assessable income |
| DTV holder, not paying despite obligations | Risk of penalties, surcharges, and (in serious cases) prosecution |

The DTV is an excellent long-stay option for many people — but it is not a tax shelter. Manage your day count and remittances carefully, and you can often minimise or eliminate Thai tax obligations legally. Cross 180 days without planning, and your tax position changes materially.
    `,
    publishedAt: '2026-04-15',
    updatedAt: '2026-11-29',
    readTime: 13,
    calculatorCta: REMITTANCE_CALCULATOR_CTA,
    category: 'International',
    sources: [
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/6045.html' },
      { label: 'Thai Revenue Department — Tax Residency Rules', url: 'https://www.rd.go.th/english/index-eng.html' },
      { label: 'Ministry of Foreign Affairs — Destination Thailand Visa', url: 'https://www.mfa.go.th/en/page/destination-thailand-visa' },
      { label: 'Thai Revenue Department — Order Por. 161/2566, incl. Por. 162/2566 amendment (Thai)', url: 'https://www.rd.go.th/fileadmin/user%5Fupload/kormor/newlaw/dn161A.pdf' },
      { label: 'Thai Revenue Department — Q&A on foreign income under Section 41 paragraph 2 (Thai)', url: 'https://www.rd.go.th/fileadmin/user_upload/porphor/PIT_Sec41_Paragraph2_QnA.pdf' },
      { label: 'Royal Decree No. 743 B.E. 2565 — LTR Visa Tax Provisions', url: 'https://ltr.boi.go.th/documents/Royal%20Decree%20issued%20under%20the%20Revenue%20Code%20No.743%20(EN).pdf' },
      { label: 'BOI — Long-Term Resident (LTR) Visa', url: 'https://ltr.boi.go.th/' },
    ]
  },
  {
    slug: 'thailand-tax-for-us-expats',
    title: 'US Expat Taxes in Thailand: FBAR, FATCA & Double Tax',
    excerpt: 'How US citizens in Thailand avoid double taxation: FBAR and FATCA reporting, the Foreign Earned Income Exclusion, the Foreign Tax Credit, and Thai tax rules.',
    content: `
## The Unique Challenge for US Citizens

Almost every country in the world taxes residents — if you leave, your home-country tax obligations largely disappear. The United States is a significant exception: the US taxes its citizens on their worldwide income regardless of where they live. Moving to Thailand does not remove your US tax obligations.

Living in Thailand therefore creates two simultaneous tax systems:

- **Thailand** taxes you on Thai income and, once you are a Thai tax resident (180+ days per year), on foreign income you remit to Thailand
- **The United States** taxes you on your worldwide income every year, including income earned and taxed in Thailand

The good news: the US-Thailand Double Tax Agreement (DTA) and US tax provisions like the Foreign Earned Income Exclusion and Foreign Tax Credit are specifically designed to prevent genuine double taxation. Most US expats in Thailand do not pay full tax twice — but they do have significant reporting obligations.

---

## US Tax Obligations That Follow You to Thailand

### Annual Form 1040

US citizens must file a federal income tax return every year, regardless of where they live. The deadline for Americans abroad is **15 June** (with an automatic 2-month extension from the standard April deadline). A further extension to 15 October can be requested.

Filing does not always mean paying — the Foreign Earned Income Exclusion and Foreign Tax Credit often reduce or eliminate US tax owed. But the filing obligation itself never goes away.

### FBAR — Foreign Bank Account Reporting

If the **aggregate value** of all your foreign financial accounts (bank accounts, investment accounts, certain insurance policies) exceeds **USD 10,000 at any point during the calendar year**, you must file a Foreign Bank Account Report (FBAR) via FinCEN Form 114.

Key details:
- Filed separately from your tax return, at fincen.gov (not the IRS)
- Deadline: 15 April, with an automatic extension to 15 October
- Penalties for non-filing are severe: up to USD 10,000 per year for non-willful violations; USD 100,000 or 50% of account value per year for willful violations
- A single Thai bank account with 350,000 THB (~USD 10,000) triggers the requirement

### Form 8938 — FATCA Reporting

Under FATCA (Foreign Account Tax Compliance Act), US taxpayers living abroad must file Form 8938 (attached to Form 1040) if foreign financial assets exceed:
- USD 200,000 on the last day of the tax year, **or**
- USD 300,000 at any point during the year

(Higher thresholds apply for joint filers.)

FBAR and Form 8938 can overlap — you may need to file both for the same accounts. When in doubt, file both.

---

## Thai Tax Obligations for US Citizens

Your Thai tax obligations are identical to those of any other expat:

- Become a Thai tax resident after 180+ days in Thailand in a calendar year
- Thai-sourced income is taxable (salary, freelance, Thai business income)
- Foreign income remitted to Thailand is taxable since the 2024 rule change
- File PND 90 or PND 91 by 31 March each year

The US does not have a presence in the Thai filing process — your Thai return is filed independently with the Thai Revenue Department.

---

## The US-Thailand Double Tax Agreement

The DTA between the US and Thailand covers the main income categories and uses a credit mechanism to prevent double taxation:

- **Employment income:** taxable where the work is performed
- **Dividends:** taxable in both countries with withholding limits
- **Interest:** taxable in both countries
- **US Social Security:** taxable only in the US (Article 20(2))
- **US government service pensions:** taxable only in the US, unless you are both a Thai national and a Thai resident (Article 21(2))
- **Private pensions and annuities:** taxable only in the country of residence (Article 20(1) and (3)) — Thailand for a Thai resident, though the US still taxes its own citizens. In Thailand an employer pension is Section 40(1) income with the 50% expense deduction (max 100,000 THB); a purchased annuity is Section 40(3) income with no flat deduction
- **Business profits:** generally taxable only in the country of the permanent establishment

The DTA does not eliminate all double taxation, but it provides the framework for claiming credits that reduce overlapping tax.

---

## Foreign Earned Income Exclusion (FEIE)

The FEIE allows eligible US citizens working abroad to exclude a significant amount of foreign earned income from US taxation:

- **2024 exclusion amount:** USD 126,500 (indexed annually)
- **Eligibility:** You must pass either the **Physical Presence Test** (330+ days outside the US in any 12-month period) or the **Bona Fide Residence Test** (established residence in a foreign country for a full tax year)
- **What it covers:** Earned income only — salary, wages, self-employment income from work performed outside the US
- **What it does NOT cover:** Passive income — dividends, interest, capital gains, rental income, Social Security

To claim the FEIE, file Form 2555 with your Form 1040. The exclusion can eliminate US tax entirely for moderate earners working in Thailand.

---

## Foreign Tax Credit (FTC)

Instead of (or in addition to) the FEIE, you can claim a Foreign Tax Credit for Thai income tax paid on the same income that would otherwise be taxed by the US.

- **How it works:** US tax on foreign income is reduced dollar-for-dollar by foreign tax paid on the same income
- **FTC is generally more valuable** than the FEIE for higher earners or those with significant passive income
- **You cannot claim both** FEIE and FTC on the same dollars of income — but you can use FEIE for earned income and FTC for passive income

---

## US Social Security in Thailand

US Social Security benefits can be complex for Americans living in Thailand:

- The US taxes up to **85% of Social Security** for higher-income recipients (regardless of where they live)
- **Thailand does not tax it.** Article 20(2) of the US-Thailand treaty makes Social Security benefits paid by the US taxable only in the US, even when you bring them into Thailand, whatever your nationality
- Because only the US taxes it, there is no Thai tax on it to credit on your US return

US retirees with other income as well as Social Security should still consult a US expat tax specialist.

---

## Thai Bank Accounts and FBAR: Practical Impact

Many US expats in Thailand maintain Thai bank accounts for daily living expenses. A typical Bangkok Bank or Kasikorn Bank account used for rent, food, and daily spending can easily exceed USD 10,000 — triggering the FBAR requirement.

**Common mistake:** Many US expats in Thailand are unaware of FBAR or believe the threshold is much higher. The threshold is low by design — USD 10,000 is approximately 350,000 THB at current rates.

Keep a note of the peak balance across all your foreign accounts during the year. If it exceeds USD 10,000 at any single point, you must file FBAR for that year.

---

## Practical Recommendations

1. **File Form 1040 every year** — the obligation is automatic regardless of income level
2. **Check your FBAR obligation** — if Thai + other foreign accounts ever exceeded USD 10,000, file FinCEN 114
3. **Keep records of Thai tax paid** — you will need this to claim the Foreign Tax Credit
4. **Evaluate FEIE vs. FTC** for your income mix — a US expat tax advisor can run both scenarios
5. **Do not close US brokerage accounts without advice** — premature account closures can trigger unexpected tax events
6. **Consider using a US CPA or Enrolled Agent** specializing in expat taxation — the combination of FEIE, FTC, FBAR, and Thai filing is genuinely complex

---

## Summary: Who Files What

| Obligation | Filed Where | Deadline | Form |
|---|---|---|---|
| Thai income tax | Thai Revenue Department | 31 March | PND 90 or PND 91 |
| US federal income tax | IRS | 15 June (abroad) / 15 April (US) | Form 1040 |
| Foreign bank account reporting | FinCEN | 15 April (auto-extend to 15 Oct) | FinCEN 114 (FBAR) |
| FATCA financial asset reporting | IRS (attached to 1040) | Same as 1040 | Form 8938 |
    `,
    publishedAt: '2026-03-05',
    updatedAt: '2026-12-21',
    readTime: 10,
    category: 'International',
    sources: [
      { label: 'IRS — Foreign Earned Income Exclusion', url: 'https://www.irs.gov/individuals/international-taxpayers/foreign-earned-income-exclusion' },
      { label: 'FinCEN — FBAR Filing', url: 'https://bsaefiling.fincen.gov/file/fbar' },
      { label: 'IRS — Form 8938 (FATCA)', url: 'https://www.irs.gov/forms-pubs/about-form-8938' },
      { label: 'US-Thailand Tax Treaty', url: 'https://www.irs.gov/businesses/international-businesses/thailand-tax-treaty-documents' },
      { label: 'Thai Revenue Department — Personal Income Tax', url: 'https://www.rd.go.th/english/6045.html' },
    ]
  },
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find(article => article.slug === slug);
}

const FALLBACK_SLUGS = ['how-to-use-the-thai-tax-calculator', 'thai-tax-brackets-explained'];

const RELATED_MAP: Record<string, string[]> = {
  'how-to-use-the-thai-tax-calculator':        ['thai-tax-brackets-explained',             'understanding-thai-tax-residency'],
  'understanding-thai-tax-residency':           ['expat-guide-filing-thai-taxes',           'foreign-income-thailand-tax'],
  'maximizing-tax-deductions-thailand':         ['flat-rate-vs-actual-expenses',            'thai-tax-brackets-explained'],
  'thai-tax-brackets-explained':                ['maximizing-tax-deductions-thailand',      'how-to-use-the-thai-tax-calculator'],
  'expat-guide-filing-thai-taxes':              ['understanding-thai-tax-residency',        'how-to-get-thai-tax-id-number'],
  'foreign-income-thailand-tax':                ['transferring-money-to-thailand-tax-rules','double-tax-agreements-thailand'],
  // SSO is an employment-income topic (category: 'Employment'), not a freelance one —
  // the calculator guide is the more relevant pairing than the freelancer hub.
  'social-security-contributions-thailand':     ['how-to-use-the-thai-tax-calculator',      'maximizing-tax-deductions-thailand'],
  'freelancer-tax-guide-thailand':              ['withholding-tax-freelancers-thailand',    'flat-rate-vs-actual-expenses',    'vat-registration-freelancers'],
  'flat-rate-vs-actual-expenses':               ['freelancer-tax-guide-thailand',           'maximizing-tax-deductions-thailand'],
  'pnd94-mid-year-tax-filing':                  ['freelancer-tax-guide-thailand',           'withholding-tax-freelancers-thailand'],
  'withholding-tax-freelancers-thailand':       ['pnd94-mid-year-tax-filing',               'freelancer-tax-guide-thailand'],
  'vat-registration-freelancers':               ['freelancer-tax-guide-thailand',           'freelancer-record-keeping-thailand'],
  'digital-nomad-taxes-thailand':               ['dtv-visa-thailand-tax-guide',             'foreign-income-thailand-tax'],
  'freelancer-record-keeping-thailand':         ['vat-registration-freelancers',            'freelancer-tax-guide-thailand'],
  'double-tax-agreements-thailand':             ['foreign-income-thailand-tax',             'transferring-money-to-thailand-tax-rules'],
  'pensioner-retiree-tax-guide-thailand':       ['foreign-pension-income-thailand-tax',     'thailand-retirement-visa-tax-obligations', 'ltr-visa-tax-benefits'],
  'foreign-pension-income-thailand-tax':        ['pensioner-retiree-tax-guide-thailand',    'double-tax-agreements-thailand'],
  'investment-income-retirees-thailand':        ['pensioner-retiree-tax-guide-thailand',    'foreign-pension-income-thailand-tax'],
  'thailand-retirement-visa-tax-obligations':   ['pensioner-retiree-tax-guide-thailand',    'ltr-visa-tax-benefits'],
  'ltr-visa-tax-benefits':                      ['dtv-visa-thailand-tax-guide',             'foreign-income-thailand-tax'],
  'dtv-visa-thailand-tax-guide':                ['ltr-visa-tax-benefits',                   'foreign-income-thailand-tax'],
  'thailand-tax-guide-for-expats':              ['understanding-thai-tax-residency',        'expat-guide-filing-thai-taxes'],
  'how-to-get-thai-tax-id-number':              ['expat-guide-filing-thai-taxes',           'understanding-thai-tax-residency'],
  'transferring-money-to-thailand-tax-rules':   ['foreign-income-thailand-tax',             'double-tax-agreements-thailand'],
  'thailand-tax-for-uk-expats':                 ['double-tax-agreements-thailand',          'foreign-pension-income-thailand-tax'],
  'rental-income-tax-thailand':                 ['thai-tax-brackets-explained',             'maximizing-tax-deductions-thailand'],
  'thailand-tax-for-us-expats':                 ['double-tax-agreements-thailand',          'foreign-income-thailand-tax'],
};

/**
 * Curated related articles for `currentSlug`, from RELATED_MAP.
 *
 * `limit` caps the result but does not pad it out — a curated entry with 2
 * genuinely relevant links stays at 2 rather than being filled up to the cap
 * with fallback slugs. Fallback slugs only fill in when a slug has fewer
 * than 2 curated relations (or none), so every article still shows at least
 * 2 where possible, and 3-4 only where RELATED_MAP curates that many.
 */
export function getRelatedArticles(currentSlug: string, limit: number = 4): Article[] {
  const preferredSlugs = RELATED_MAP[currentSlug] ?? ([] as string[]);
  const fallbacks = FALLBACK_SLUGS.filter(s => s !== currentSlug);
  const minCount = Math.min(2, preferredSlugs.length + fallbacks.length);

  const orderedSlugs = [...preferredSlugs, ...fallbacks]
    .filter((s, i, arr) => s !== currentSlug && arr.indexOf(s) === i)
    .slice(0, Math.max(minCount, Math.min(preferredSlugs.length, limit)));

  return orderedSlugs
    .map(s => articles.find(a => a.slug === s))
    .filter((a): a is Article => a !== undefined);
}

export function searchArticles(query: string): Article[] {
  const q = query.toLowerCase();
  return articles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q)
  );
}
