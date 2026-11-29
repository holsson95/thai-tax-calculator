# Thai Tax Rules Registry

This is the master index of every tax constant currently used by the MyThaiTaxes
calculator, where it comes from, and whether that source has been independently
verified. It exists so no tax rule in this codebase is ever "just known" — every
row below either has a real citation or is explicitly flagged as needing one.

Rules sourced only from tax-advisor sites, and interpretations no official text settles, are listed
in [ADVISOR_QUESTIONS.md](ADVISOR_QUESTIONS.md) to take to a partner tax advisor.

**Machine-readable detail lives in [`/tax-data/2026/`](tax-data/2026/)** — one
JSON file per category, each entry carrying `value`, `conditions`, `source`,
`verified`, `verification_notes`, and `used_in` (exact file/line in `src/`).
This document is the human-readable summary.

Last audited: 2026-09-07. Sourced via 8 parallel research passes (2026-09-07)
against Thai Revenue Department, SSO, BOI, and reputable secondary sources,
then a further 3 independent follow-up passes (2026-09-07) that fetched
primary documents directly to confirm or refute the highest-stakes findings —
see Methodology below.

## Where tax values live (since 2026-11-19)

**`src/config/taxRules.ts` is the single source of truth for every value the calculators use.**
Each rule carries its value, source (label, URL, primary/secondary), `verified` flag and
`lastVerified` date. `TAX_BRACKETS`, `TAX_CONSTANTS`, `MONTHLY_TAX_CONSTANTS`, everything in
`src/config/taxConfig.ts`, withholding rates in `src/data/incomeTypes.ts`, the LTR rules and the
PND94 defaults all derive from it.

`tax-data/2026/*.json` remains the **research log**: full conditions, limitations and verification
notes per rule id. `src/config/__tests__/taxRules.test.ts` fails if a value in `taxRules.ts` and the
registry disagree, if any rule lacks a source URL or ISO date, or if any derived constant changes
from the values pinned on 2026-11-19. To change a tax value: update `taxRules.ts`, the registry
entry, and the pinned snapshot in the same reviewed commit.

## 2026-11-19 primary-source pass

| Area | Result | Primary source |
|---|---|---|
| All 8 PIT brackets | **Now verified.** RD's Thai rate table states it applies from tax year 2560 (2017) onward (Section 12, Amendment Act No. 44); no later change found. | https://www.rd.go.th/59670.html |
| Personal 60,000 / spouse 60,000 / parent 30,000 / 65+ exemption 190,000 | Values match RD's primary summary table, **but that table is for tax year 2560**. **2026-11-29:** personal, spouse, child and 65+ figures verified from the RD PND90 2024 guide; parent 30,000 still unverified. | https://www.rd.go.th/59674.html |
| 50% / 100,000 standard deduction, 25,000 health insurance cap | Standard deduction: **verified 2026-11-28** from the RD PND90 2024 guide, No. 1 item 5. Health insurance cap: still unverified (secondary only). | — |
| Foreign income (Por. 161/162) | Order text and RD Legal Affairs Q&A (Jan 2024) read directly: residency tested in the year income arises; principal not assessable; capital gains = realised gain per transaction; mixed funds = taxpayer self-assesses (no ordering rule); FX at remittance date; FTC via DTA. | Por. 161 consolidated text; RD Q&A PDF — see `tax-data/2026/foreign-income.json` |
| Proposed same-year/next-year remittance exemption | **Not law** as of the latest sources found (July 2026). Recorded with `is_law: false`. | secondary only |
| SSO cap 10,500 | Registry says 10,500 applies from 2026 (9,000 for 2024–2025). Code comment claiming "confirmed for 2025" was wrong and has been corrected; value unchanged. | BDO (secondary) |

Also fixed: homepage table label "2025 Personal Income Tax Rates" → 2026, and PDF/file-name
default tax year 2025 → `TAX_YEAR_CONFIG.CURRENT_TAX_YEAR` (2026). No calculation changed.

## 2026-11-28 DTA pension pass — [`tax-data/2026/dta-pensions.json`](tax-data/2026/dta-pensions.json)

Triggered by an expat Facebook-group post where the calculator taxed a government pension the
member's treaty leaves to the home country. Each treaty's pension and government-service articles
were read from the RD's official English PDFs (linked from rd.go.th/english/766.html), plus every
accompanying protocol. **Applied to both calculators the same day (user-approved)**, see
"Applied 2026-11-28" below.

How each treaty treats a pension paid to a Thai tax resident (tax year 2026):

| Country | Government-service pension | State / social security pension | Private / occupational pension | Key articles |
|---|---|---|---|---|
| UK | Exempt in TH (unless Thai national) | No treaty article → TH taxes, credit for UK tax | No treaty article → TH taxes, credit | 19(2), 23(3) |
| Australia | Exempt in TH (unless Thai national) | TH only | TH only | 18, 19(2) |
| USA | Exempt in TH (unless Thai national) | **Exempt in TH** (US only) | TH only | 20, 21(2) |
| Canada | **Exempt in TH** | Unclear (CPP/OAS may not be "for past employment") | **Exempt in TH** (Canada only) | XVIII, XXI |
| Germany | Exempt in TH (no nationality exception) | Unclear (statutory Rente) | TH taxes; DE may tax if a German enterprise deducted it → credit | 18, 22(3) |
| Norway | **TH only** (not exempt) | TH only | TH only | 18(1) |
| Poland | TH taxes, credit for Polish tax (MLI Option C from 2023; exempt up to 2022) | No treaty article | No treaty article | 18, 21 + MLI 5(6) |
| Sweden | Exempt in TH (unless Thai national) | Both may tax → TH credit | Both may tax → TH credit | 18(2), 21, 23(2) |
| Austria | Exempt in TH (unless Thai national) | Unclear | TH taxes; AT may tax if borne by an Austrian enterprise | 18, 19(3) |

What this means for the current code (`src/data/dtaCountries.ts` `PENSION_DTA_EXEMPTIONS`):
- The 3 existing records (UK/AU government, US social security) are **correct**, but none applies
  the "not if the recipient is a Thai national" exception (UK, AU, US).
- **Missing exemptions the treaties grant:** US government-service pensions (Art. 21(2)); all
  Canadian employment pensions (Art. XVIII); German, Swedish and Austrian government pensions.
- The UI line "This pension type is not DTA-exempt and is subject to Thai tax" is wrong for
  Canadian private pensions.
- Norway and Poland government pensions are correctly NOT exempt — don't add them.
- Open interpretation questions, deliberately not resolved: CPP/OAS (Canada), the German
  statutory pension, the Austrian statutory pension, Swedish public pensions, IRA/401(k)
  distributions. These need an official statement before being hard-coded.
- Norway signed a new treaty on 15 Oct 2026; not in force for 2026. Re-check when it is.

**Applied 2026-11-28 (user-approved, tested).** `PENSION_DTA_EXEMPTIONS` (3 records) was replaced by
`PENSION_TREATIES` in `src/data/dtaCountries.ts`, one entry per country above, with treatments that
must equal the registry (`src/data/__tests__/dtaPensions.test.ts`). Behaviour changes:
- Annual wizard: the new exemptions above apply; a new "I am a Thai national" answer
  (`FreelancerFormData.isThaiNational`) removes the UK/AU/US/SE/AT government-pension exemption;
  the pension notice now says exempt / taxable / unclear / not reviewed, with the article.
- Foreign income calculator: pension transfers now ask for the paying country and pension type and
  apply the same rules (before this, every pension transfer was counted in full). Nationality
  "Thailand" was added to the nationality list and drives the Thai-national exception. Unclear cases
  are counted in full with status "uncertain"; a `pension_treaty` flag shows when a pension's
  treaty answer is missing, unclear or not reviewed.
- Unchanged: unclear and not-reviewed cases stay taxable (cautious); foreign tax credits,
  allowances and the expense deduction are untouched.

### Open research: 5 pension questions the treaty texts don't settle

Each is currently counted as **taxable** (status `unclear`). To resolve one, find an official
statement (tax authority guidance, ruling, competent-authority agreement or the RD), record it in
`dta-pensions.json`, then change the treatment in `PENSION_TREATIES`. The agreement test will fail
until both match.

1. **Canada CPP and OAS** (Arts. XVIII/XXI): are they pensions "for past employment" (Canada-only)
   or other income (both may tax)? Where to look: CRA guidance for non-residents receiving CPP/OAS
   in treaty countries; the CRA NR4 / Part XIII rates table for Thailand.
2. **German statutory pension, Deutsche Rentenversicherung** (Art. 18(2)): is it paid "out of funds
   created by" the state (exempt in Thailand)? Where to look: BMF/BZSt guidance on DBA Thailand;
   the Finanzamt Neubrandenburg (non-resident pensioners) practice for Thailand.
3. **Austrian statutory pension, PVA** (Arts. 18 / 19(3)): employment pension (Thailand taxes) or
   government pension (exempt)? Where to look: Austrian BMF DBA Thailand guidance or EAS rulings.
4. **Swedish public pension, allmän pension** (Arts. 18(2) / 21): government pension (exempt) or
   other income (both may tax)? Where to look: Skatteverket guidance on SINK and Thailand.
5. **US IRA / 401(k) withdrawals** (Art. 20(1)): "pensions ... in consideration of past employment"?
   Where to look: IRS Technical Explanation of the US–Thailand treaty; IRS Publication 901.

Also pending: the new Norway–Thailand treaty (signed 15 Oct 2026), not yet in force.

## 2026-11-28 Expense deduction on foreign pensions — [`foreign-income.json#foreign-pension-expense-deduction`](tax-data/2026/foreign-income.json)

**Question:** does an assessable foreign pension get the Section 40(1) standard expense deduction
(50%, max 100,000 THB)? **Status: applied to both calculators 2026-11-29 (user-approved), for employment pensions only.**

Primary sources, read 2026-11-28 (hashes in the registry):
- RD [PND90 guide 2024](https://www.rd.go.th/fileadmin/download/english_form/2024/GUIDE_90_67_Complete.pdf), p.7:
  "Section 40(1) income includes your salary, wage, … gratuity, **pension**, … and any money,
  property or benefit you received in connection to your employment." No. 1 item 5: "allowable
  expenses equal to 50% of the amount stated in item 4. but not exceeding 100,000 baht"
  (item 4 = 40(1) income minus fund contributions, plus 40(2) income).
- RD [foreign-sourced income declaration, 2026 edition](https://www.rd.go.th/fileadmin/download/english_form/2026/incomeforeign_eng_040869.pdf):
  remitted foreign income is declared by Section 40 category. Foreign 40(1) income goes in "No.1
  Assessable Income Under Section 40 (1) (2)", the section where the 50% deduction is taken.
  "Annuities from wills, other juristic act, court order" go in No.2, Section 40(3).

| Pension type | Section | Expense deduction | Confidence |
|---|---|---|---|
| Government service pension (when not treaty-exempt) | 40(1) | 50%, cap 100,000 shared with Thai salary/fees | Primary text |
| Employer / occupational pension | 40(1) | same | Primary text |
| Annuity (purchased / under a contract) | 40(3) | none (the 50% option in No. 2 is only for copyright/goodwill) | Primary text |
| State / social-security pension (UK State Pension, AU Age Pension, CPP/OAS, German Rente…) | **unclear** | 40(1) list says "pension" without naming the payer, but no RD text classifies a foreign state pension | Open |

Things to know:
- **One shared cap.** The 100,000 THB is a single cap for all 40(1) + 40(2) income. A pensioner
  with Thai salary or fees already over 200,000 THB gains nothing extra. Each spouse filing jointly
  has their own cap.
- The RD's English Revenue Code page (rd.go.th/english/37749.html) still shows the pre-2017 Section
  42 bis text (40%, 60,000). That translation is outdated, so don't use it.
- The same guide verifies `standard-deduction-rate` (0.5) and `max-standard-deduction` (100,000)
  from a primary source; both are now `verified: true` (values unchanged).

**Behaviour before 2026-11-29:** neither calculator gives foreign income any expense
deduction. `calculateFreelancerTax` in `src/utils/taxCalculations.ts` computes the deduction from
`thaiIncomeEntries` only, and `REMITTANCE_CALCULATOR_CONFIG.applyThaiExpenseDeductionsToForeignIncome`
is `false`. For an assessable employment pension this overstates taxable income by up to 100,000 THB
(about 5,000 to 25,000 THB of tax at the 5% to 25% brackets).

**Change applied 2026-11-29** (mapping in `src/data/pensionExpense.ts`, tests in `src/utils/__tests__/foreignPensionExpense.test.ts`):
1. Annual calculator: include taxable foreign entries with `pensionType` `government_service` or
   `private_occupational` in the 40(1) base for the 50%/100,000 deduction (one shared cap).
2. Remittance calculator: the same for `pension` transfers with those types. Keep the flag off for
   other income types.
3. `social_security`, `aged_state_pension`, `other_pension` and a missing type: no deduction, as now,
   with a note that the classification is unclear. `annuity`: no deduction (40(3)).
4. Tests: a single employment pension; a pension plus a Thai salary that already hits the cap; a
   state pension (unchanged); an annuity (unchanged); a treaty-exempt pension (unchanged).
5. Articles, FAQs and methodology: say which pensions get the deduction, and update the dates.
   Worked example 10 (UK private pension) changed: taxable income 650,000 → 550,000, net Thai tax
   20,000 → 5,000.

Open points:
- **State pensions:** if an RD statement says foreign state / social-security pensions are 40(1),
  change their category in the registry and `PENSION_EXPENSE_CATEGORY` together (the agreement test
  enforces it).
- **Order of the 65+ exemption:** the guide says to deduct the 190,000 exemption "from income
  calculated in that form" without fixing its order against the 50% deduction. The calculators take
  it after the expense deduction (as an allowance). For a 40(1)-only taxpayer the tax is the same
  either way (any difference falls inside the 0% band); it could matter with other income types.
- **Actual-expense method:** if a user forces actual expenses in the annual calculator, the 40(1)
  flat deduction (salary and pensions) is replaced, as it already was for Thai salary.

## 2026-11-29 65+ exemption in the foreign income calculator; user-claimed treaty exemption

Both changes were approved by the user on 2026-11-29. Tests:
`src/utils/__tests__/seniorAndTreatyClaim.test.ts`.

**65+ income exemption in the foreign income calculator.**
- **Before:** the foreign income calculator (`/foreign-income-tax-calculator`) did not ask for
  age, so a taxpayer aged 65+ was charged tax on up to 190,000 THB of exempt income. The annual
  calculator already applied the exemption.
- **Now:** a new "I am 65 or older" question. `estimateRemittanceTax` takes up to 190,000 THB
  (`TAX_RULES.seniorExemption`, `allowances.json#senior-allowance`, verified against the RD PND90
  2024 guide, PDF p. 8) off income after the expense deduction. That is the same order the annual
  calculator uses, and the exemption is never more than the income. It also applies to the
  "tax on Thai income only" figure, so the tax due to remittances is not overstated.
- **Order:** the order against the 50% deduction is not fixed by the RD (ADVISOR_QUESTIONS.md
  §2.7). For salary and pension income the tax is the same either way.

**User-claimed treaty exemption, in both calculators**
([`foreign-income.json#user-claimed-pension-treaty-exemption`](tax-data/2026/foreign-income.json),
`src/data/treatyClaim.ts`).
- **Before:** a pension whose treaty result is `unclear` or `not_reviewed` was always counted as
  taxable, with no way to change it. This covers CPP/OAS, the German or Austrian statutory pension,
  the Swedish public pension, US IRA/401(k) withdrawals, and every treaty not yet read.
- **Now:** for those results only, the user can tick "My treaty makes this pension taxable only in
  [country]" and must name the article. The pension is then left out.
- **How it is labelled:** the annual calculator shows "Treaty claimed". The foreign income
  calculator gives it a new status, `claimed_exempt` ("Treaty claimed: not counted"), raises a
  `treaty_claimed` flag and shows `estimatedTaxIfTreatyClaimsFailThb`, the tax if the claim fails.
- **What it does not do:** it is not offered where the site has read the treaty and found the
  pension taxable or exempt. The site asserts no treaty position: the claim is the user's.
- **Tax-free remittance calculator (added later on 2026-11-29):** the same claim is offered there.
  A claimed pension shows "No limit", labelled as based on the user's own claim, together with the
  limit that applies if the claim is not accepted (`ifClaimFailsThb`). Changing the country or
  pension type clears the claim.

## ✅ 3 confirmed calculation bugs — fixed 2026-09-07 (user-approved, tested)

A follow-up verification pass **confirmed** three real bugs found in the
initial audit — each independently re-checked against directly-quoted primary
RD text and/or multiple independent secondary sources, with no conflicting
figures found anywhere. The user explicitly approved fixing all three; each
was fixed with test coverage added (`src/config/__tests__/taxConfig.test.ts`,
plus an updated existing test in `src/utils/__tests__/taxCalculations.test.ts`),
and `npx tsc --noEmit` plus the full `vitest` suite were both run clean
(the only failures are 40 pre-existing, unrelated `react-helmet-async`/
happy-dom environment failures, confirmed present on the unmodified baseline
via `git stash`).

1. **FIXED: Contractor income (40(7)) flat deduction.** Was 40%, corrected to 60%, per a direct quote from RD's own 2021 PND90 guide ("...checking the '60 percent' box and entering 60% of the income...") plus two independent secondary sources, none disagreeing. This was a **live bug** — every 40(7) contractor-income user was overstated on tax owed. → [`deductions.json#flat-rate-contractor-40-7`](tax-data/2026/deductions.json)
2. **FIXED (data + live copy; new feature not built): Entertainment/sports/author-royalty misclassification.** Directly-quoted RD text confirms these don't belong under Section 40(6) liberal profession at all — entertainers/athletes are Section 40(8) with a *tiered* 60%/40%-above-300k rate capped at 600,000 THB; author/royalty income is Section 40(3) at 50%, capped at 100,000–200,000 THB (neither is a flat percentage, so neither could simply be "corrected" to a new number). **Important scope finding made during the fix**: this was actually **dead code** — `ThaiIncomeEntry` has no sub-type field, so these three sub-types were never reachable in any real calculation; `liberal_profession_40_6` always applied the flat 30% default regardless. What *was* live: `INCOME_TYPE_INFO.liberal_profession_40_6`'s user-facing examples/notes falsely listed entertainment/sports/author royalties as 40(6) income at 60% — that copy is now corrected. The misclassified entries were removed from the dead `LIBERAL_PROFESSION_RATES`/`LIBERAL_PROFESSION_SUBTYPES` tables (not given new percentages, since a flat percentage can't represent a tiered/capped rate) with a comment pointing future implementers to the correct classification. Building actual tiered/capped calculation support for these as new selectable income types is a real feature addition, not a bug fix — **not done, would need separate design + approval**. → [`deductions.json#liberal-profession-subrates`](tax-data/2026/deductions.json)
3. **FIXED: Sole-proprietor business category rates, 4 of 10 categories.** `service_business`, `transportation`, `construction`, `other_business` corrected from 40% to 60%, confirmed by two independent secondary sources. **Scope finding**: `BUSINESS_FLAT_RATE_DEDUCTIONS` itself is dead code (no sole-proprietor tax calculation exists in the app yet), but `BUSINESS_CATEGORY_DESCRIPTIONS` — a separate, *live* string table shown to users picking a business category — displayed the same wrong "40% flat-rate deduction" text, which has also been corrected. `retail_trade`/`manufacturing`/`restaurant_food`/`agriculture` (60%) and `professional_service` (30%) were already correct and left unchanged. → [`deductions.json#business-category-flat-rates`](tax-data/2026/deductions.json)

**Net effect on real users**: only bug #1 (contractor 40(7)) was mis-taxing anyone before this fix. Bugs #2 and #3's underlying calculation tables were unreachable dead code — their live impact was limited to misleading descriptive text, now corrected.

Two smaller, lower-stakes items were also flagged: the pension fund cap
([`deductions.json#max-pension-fund`](tax-data/2026/deductions.json)) — RESOLVED
2026-11-25: the app's field is the Government Pension Fund, whose 500,000 cap is
confirmed by the RD PND90 2024 guide (the 200,000 / 15% figure belongs to pension
*insurance*, a different item the app does not offer) —
and the DTA country count ([`foreign-income.json#dta-country-list`](tax-data/2026/foreign-income.json)) — RESOLVED 2026-11-25: the app's 61 countries match the RD's list of full income-tax DTAs exactly; the RD table's 62nd entry, Saudi Arabia, is an air-transport-only agreement.

**None of these were "corrected" by editing the calculator.** They're recorded
here, with sources, for a deliberate follow-up decision.

## Methodology

8 independent research passes were run in parallel (2026-09-07), each briefed
to find *specific, checkable* sources — Revenue Department (rd.go.th), Social
Security Office (sso.go.th), Board of Investment (boi.go.th / ltr.boi.go.th),
primary treaty texts, or reputable secondary sources (Big 4 firms, Thai law
firms) that themselves cite a specific law/decree/notification number — and
explicitly forbidden from asserting a value from general knowledge without a
found source. Findings were then written into `/tax-data/2026/*.json` verbatim
from what each pass reported, including its uncertainty. A "✅ Yes" verified
status generally means a primary government document was fetched and read, or
multiple independent reputable sources converged with a named legal basis; it
does not always mean the exact document text was quoted from the fetch.

## Income Tax Brackets — [`tax-data/2026/income-tax-brackets.json`](tax-data/2026/income-tax-brackets.json)

| Rule | Value | Tax Year | Conditions | Source | Verified |
|---|---|---|---|---|---|
| PIT brackets 1-8 (0%→35%) | 150k/300k/500k/750k/1M/2M/5M thresholds | Since 2017 | Taxable income after allowances/deductions | Sherrings (secondary), citing Revenue Code Amendment Act No. 44 B.E. 2560 | ❌ No — see known issue below |

**Known issue**: RD's own English page (`rd.go.th/english/6045.html`) is **stale** — it still shows pre-2017 figures (4,000,000 THB top bracket, 30% max rate) and directly contradicts current law. Do not use it to "correct" these figures; it is the outdated one. No working current primary-law page was located during research — brackets rest on convergent secondary sources only.

## Allowances — [`tax-data/2026/allowances.json`](tax-data/2026/allowances.json)

| Rule | Value | Tax Year | Conditions | Source | Verified |
|---|---|---|---|---|---|
| Personal allowance | 60,000 THB | 2026 | Every taxpayer | RD PND90 guide 2024, worked example (primary) | ✅ Yes (2026-11-29) |
| Spouse allowance | 60,000 THB | 2026 | Married AND spouse has no income | RD PND90 guide 2024, worked example (primary) | ✅ Yes (2026-11-29) |
| Senior (65+) — **is an exemption, not an "allowance"** | 190,000 THB | 2026 | Age 65+; exempts first 190,000 THB of income | RD PND90 guide 2024, PDF page 8 (primary) | ✅ Yes (2026-11-29) for the 190,000 amount. The "Section 42(17)" citation is still unconfirmed; don't cite it |
| Child allowance (base) | 30,000 THB/child | 2026 | Legitimate children unlimited; adopted children counted only while the total claimed is ≤ 3 (modeled since 2026-11-25, `allowances.json#child-allowance-adopted-limit`) | RD PND94 guide 2023 (primary) + Forvis Mazars + Sherrings | ✅ Yes |
| Child allowance (bonus) | +30,000 THB | 2026 | 2nd+ legitimate child by birth order, born 2018+; excludes adopted children (both modeled since 2026-11-25) | Forvis Mazars + Sherrings, Amendment Act No. 46 B.E. 2561 (12 Nov 2018); RD PND94 guide 2023 | ✅ Yes |
| Parent allowance | 30,000 THB/parent | 2026 | Parent must be 60+, income ≤30,000/yr, only one sibling can claim (app only stores a self-certification checkbox, not these numeric thresholds) | MSNA Group + PwC + Sherrings | ❌ No |
| Max parents | 4 | 2026 | **Not a stated statutory cap** — derived from "at most 2 own + 2 spouse's parents" | (derived, not directly sourced) | ❌ No |

## Deductions — [`tax-data/2026/deductions.json`](tax-data/2026/deductions.json)

| Rule | Value | Conditions | Source | Verified |
|---|---|---|---|---|
| Standard deduction (40(1)) | 50%, capped 100,000 THB | One cap for 40(1) + 40(2) income together | RD PND90 guide 2024, No. 1 item 5 (primary) | ✅ Yes (2026-11-28) |
| Rental (40(5)) | 30% flat in app | RD's table actually varies by property type: houses/vehicles 30%, agricultural land 20%, non-agricultural land 15%, other 10% — app only models the 30% case | **RD Guide to PND90, Appendix Table A** (primary, fetched) | ✅ Yes (primary), but incomplete modeling |
| Liberal profession 40(6) default | 30% | RD's official list is only 6 professions: legal, medical, engineering, architecture, accounting, fine arts | RD Guide to PND90, p.14-15 (primary) | ✅ Yes |
| **Contractor 40(7)** | **FIXED: was 40%, now 60%** | Direct quote from RD's own 2021 PND90 guide: "...checking the '60 percent' box..."; corroborated by 2 independent secondary sources, no disagreement | RD Guide to PND90 (primary, quoted) + thailand.go.th + Sherrings | ✅ Yes — fixed 2026-09-07, was a live bug affecting real users |
| Business/sales 40(8) | 60% | Matches RD's near-universal 60% for business income | RD Guide to PND90, Table A (primary) | ✅ Yes |
| Dividend | 0% | No deduction — taxed gross/gross-up with credit instead | RD Guide to PND90 (inferred) | ✅ Yes (by inference) |
| **Liberal profession sub-rates** | **FIXED (dead-code data + live copy): entertainment/sports/author removed from the flat-60% list** | Directly-quoted RD text confirms: entertainers/athletes → 40(8) tiered 60%/40% above 300k, capped 600,000 THB; authors/royalties → 40(3), 50% capped 100k-200k THB — neither is representable as a flat percentage. New detail: a 2026 decree (No. 803) separately made *visual* fine artists (not performers) eligible for 60% under 40(6) from tax year 2025. | RD Guide (primary, quoted) + Sherrings + ExpatTaxThailand | ✅ Yes — fixed 2026-09-07; was dead code with zero live tax-calculation impact, but corrected misleading user-facing copy |
| **Business category flat rates** | **FIXED (4 of 10 categories): service_business, transportation, construction, other_business now 60%** | retail/manufacturing/restaurant/agriculture (60%) and professional_service (30%, non-medical) were already correct | Sherrings + Acclime (secondary, agreeing with each other and the primary-sourced contractor finding) | ✅ Yes — fixed 2026-09-07; table itself was dead code, but the matching live `BUSINESS_CATEGORY_DESCRIPTIONS` text was also corrected |
| Combined retirement cap | 500,000 THB | GPF + provident + RMF + SSF combined, excludes life/health insurance. Enforced since 2026-11-25 | Forvis Mazars + RD Guide p.7; RD PND94 guide 2023 | ✅ Yes |
| Life insurance cap | 100,000 THB | 10+ year Thai policy | RD English page (primary) | ✅ Yes |
| Health insurance cap | 25,000 THB | Combined life+health capped at 100,000 THB total | Sherrings + Forvis Mazars (secondary) | ❌ No |
| Government Pension Fund cap | 500,000 THB | The app's "pension fund" field is the GPF. Pension (annuity) insurance (15% of income, max 200,000) is a different item, not offered | RD PND90 2024 guide (primary) | ✅ Yes (resolved 2026-11-25) |
| Provident fund cap | 500,000 THB | 15% of wage, max 500,000 (15% limit enforced since 2026-11-25) | RD English page (primary) | ✅ Yes |
| RMF cap | 500,000 THB | Also limited to 30% of assessable income (enforced since 2026-11-25) | RD PND94 guide 2023 (primary) + PwC + Forvis Mazars | ✅ Yes |
| SSF cap | 200,000 THB | Also limited to 30% of assessable income (enforced since 2026-11-25). **Open question**: RD 2023 guide limits SSF purchases to 2020–2024; sources disagree on any extension | RD PND94 guide 2023 (primary) + Forvis Mazars | ⚠️ Value yes; 2026 eligibility unconfirmed |
| Donation cap | 10% | Some categories (education/hospitals/e-Donation) get 2x multiplier, not modeled (conservative gap, not an error) | RD English page + Guide No.11 (primary) | ✅ Yes |

## Social Security — [`tax-data/2026/social-security.json`](tax-data/2026/social-security.json)

| Rule | Value | Tax Year | Source | Verified |
|---|---|---|---|---|
| SSO contribution cap | 9,000 THB | **2024 and 2025** (corrected — held through all of 2025, not just 2024) | BDO Thailand + DLA Piper | ✅ Yes |
| SSO contribution cap | 10,500 THB | **2026 onward (Phase 1, through 2028)** | BDO Thailand + DLA Piper, Cabinet-approved 2 Dec 2025, Royal Gazette 12 Dec 2025, effective 1 Jan 2026 | ✅ Yes |

**Correction made**: the project owner's initial statement (10,500 applies for 2025 *and* 2026) was checked against research and found to be a year early — 9,000 held through all of 2025; 10,500 only starts in 2026. The stale code comment ("Max 9,000 for 2025") has been fixed to reflect the correct figures. Two independent secondary sources agree, but the primary Royal Gazette regulation number was not directly pulled.

## Withholding — [`tax-data/2026/withholding.json`](tax-data/2026/withholding.json)

| Rule | Value | Conditions | Source | Verified |
|---|---|---|---|---|
| WHT 40(6) liberal profession | 3% | Rises to 10% if payer is a foundation/association (not modeled) | RD rate table under Tor.Por. 4/2528 (primary) | ✅ Yes |
| WHT 40(7) contractor | 3% | Rises to 5% for foreign payer with no PE in Thailand (not modeled) | Same (primary) | ✅ Yes |
| **WHT 40(8) business/sales** | **3% flat in app** | Real rate varies sharply by activity: general service 3%, transportation 1%, advertising 2%, insurance 1%, prizes 5% — app's flat 3% is a real oversimplification | Acclime + Forvis Mazars | ✅ Yes (confirmed oversimplification, not just unsourced) |
| WHT 40(5) rental | 5% | Rises to 10% for foundation/association payer; individual-to-individual rent often has no WHT obligation at all | RD rate table (primary) | ✅ Yes |
| WHT dividend (final election) | 10% | Election under Revenue Code §48(3) | Sherrings + PwC | ✅ Yes |
| WHT salary 40(1) | N/A (progressive) | Structural, not a numeric rule | — | ✅ Yes |

**Structural note**: none of these WHT rates actually live in Revenue Code §40(5)-(8) — those sections classify income type only. The rates come from a separate delegated instruction, **Tor.Por. 4/2528** (26 Sep 1985) and its amendments, under §3 Tredecim. Any code comment implying "§40(6) = 3%" is citing the wrong legal basis even where the number is right.

## Residency & Filing — [`tax-data/2026/residency.json`](tax-data/2026/residency.json)

| Rule | Value | Conditions | Source | Verified |
|---|---|---|---|---|
| Thai tax residency | 180 days | Aggregate days per calendar year | **RD English page, Revenue Code §41** (primary, direct quote) | ✅ Yes |
| Counting part days (arrival/departure) | Not settled | §41 and §39 do not say; no RD guidance found. The 180-day counter shows both counts | None (third-party guides only) | ❌ No: ADVISOR_QUESTIONS.md §2.10 |
| PND94 threshold — single | 60,000 THB | Jan-Jun qualifying income | MBMG Group + Expat Tax Thailand | ❌ No |
| PND94 threshold — married, spouse no income | 120,000 THB | Same | Same | ❌ No |
| PND94 due date | Sept 30 (paper) | E-filing extension to ~Oct 8 depends on a renewable notification (currently valid through Jan 2027) | MBMG Group + Sherrings | ✅ Yes (paper date) |
| PND90/91 due date | March 31 (paper) | **E-filing extension to ~Apr 8 is UNCONFIRMED for the 2026 tax year** — current renewal notification only covers e-filings through 31 Jan 2027, and the 2026 annual return is e-filed Feb-Apr 2027, after that cutoff. Historically renewed, but not yet confirmed. | Nishimura & Asahi + Forvis Mazars | ✅ Yes (paper date only) |
| PND94 qualifying income types | 40(5),(6),(7),(8) only | Not salary or dividends | MBMG Group + Expat Tax Thailand | ✅ Yes |

## Foreign Income — [`tax-data/2026/foreign-income.json`](tax-data/2026/foreign-income.json)

| Rule | Value | Conditions | Source | Verified |
|---|---|---|---|---|
| Remittance rule start | 2024-01-01 | Order **Por. 161/2566**; clarified by **Por. 162/2566** (pre-2024 income stays under old rule) | Mahanakorn Partners + KPMG (secondary, convergent) | ✅ Yes |
| Foreign tax credit formula | min(foreign tax, Thai tax on same income) | Requires a DTA | **US-Thailand treaty, Article 25(2)** (primary text, direct quote) | ✅ Yes |
| DTA country count | 61 | Countries with a full income-tax DTA in force; Saudi Arabia's agreement is air-transport only and is not counted. Checked name by name 2026-11-25 | rd.go.th/english/766.html (primary, live table) | ✅ Yes |
| DTA pension exemptions | Country/pension-type specific | Government/social-security pensions often source-only; **ordinary private pensions can be the OPPOSITE (residence-only)**; Canada makes private pensions source-only; Norway makes even government pensions residence-only — don't overgeneralize. Per-country detail: [`dta-pensions.json`](tax-data/2026/dta-pensions.json) | RD official English treaty texts (primary), 9 countries read 2026-11-28 | ✅ Yes for UK, AU, US, CA, DE, NO, PL, SE, AT (open interpretation items flagged) |
| LTR foreign-income exemption | 3 visa categories exempt | **Corrected wording**: exemption applies to remitted income specifically, not "regardless of remittance" as previously stated | **Royal Decree No. 743 B.E. 2565, Section 5** (primary, full text read via BOI) | ✅ Yes |
| LTR Highly Skilled 17% flat rate | 17% on Thai salary income | Highly-Skilled Professional LTR only (not SMART visa); employer must be in a targeted/BOI/EEC industry | **Royal Decree No. 743 B.E. 2565, Sections 3-4** (primary, full text read via BOI) | ✅ Yes — resolves what was the single largest gap in the registry |

## VAT & Business Obligations — [`tax-data/2026/vat-and-business-obligations.json`](tax-data/2026/vat-and-business-obligations.json)

| Rule | Value | Conditions | Source | Verified |
|---|---|---|---|---|
| VAT registration threshold | 1,800,000 THB | Set by Royal Decree under Revenue Code §81/1 | **rd.go.th/english/37732.html** (primary) + secondary corroboration on the exact figure | ✅ Yes |
| VAT registration deadline | 30 days | From date threshold exceeded | **rd.go.th/english/37741.html, §85/1** (primary, direct quote) | ✅ Yes |
| Standard VAT rate | 7% (statutory rate is 10%) | **Time-limited**: current Royal Decree No. 807 covers only 1 Oct 2026 – 30 Sept 2027, renewed ~annually since 1997. Not guaranteed to continue. | regfollower.com + HLB Thailand (secondary) | ❌ No — flag expiry date to users |

## Not a live source: `taxRulesFreelance.JSON`

The root-level `taxRulesFreelance.JSON` file is **not imported anywhere in `src/`** — a standalone decision-tree spec document, excluded from this registry as a "used_in" target.

## Overall status after sourcing + follow-up verification passes

- **Primary-source verified** (fetched an actual government document or read primary treaty text): residency threshold, PND90/91 & PND94 paper deadlines, VAT threshold/deadline, provident fund cap, life insurance cap, donation cap, most withholding rates, foreign tax credit formula, DTA country count, both LTR rules, rental 40(5)/liberal-profession 40(6)/business 40(8) base rates, and (via the follow-up pass) the contractor 40(7) rate and the entertainment/sports/author classification.
- **Strong secondary-source verified** (multiple independent reputable firms, named legal basis, but no primary document fetched): PIT brackets, remittance rule (Por. 161/2566, 162/2566), SSO ceiling figures, RMF/SSF caps, combined retirement cap, and (via the follow-up pass) the sole-proprietor business category rates.
- **Primary-verified 2026-11-29** from the RD PND90 2024 guide: personal, spouse and child allowance amounts, the 65+ exemption amount, the 50% / 100,000 standard deduction.
- **Not verified** (single/generic source, or contested): senior exemption's "Section 42(17)" citation, max-parents "4" cap, PND94 threshold figures, health insurance cap, VAT rate's continuation past Sept 2027, SSF eligibility for purchases after 2024 (sources disagree).
- **CONFIRMED and FIXED, 2026-09-07** (see "Read this first" at top of document): contractor 40(7) rate (40%→60%, was a live bug), entertainment/sports/author sub-classification (dead-code data corrected + misleading live copy fixed; a full tiered/capped feature was not built), sole-proprietor business category table (4 of 10 categories, 40%→60%; table itself dead code, matching live description text fixed).

**Status change from the initial pass**: three items that were "flagged as possibly incorrect, pending review" were independently re-verified (confirmed, not refuted), then fixed with explicit user approval and test coverage. `npx tsc --noEmit` and the full `vitest` suite both pass (aside from 40 pre-existing, unrelated `react-helmet-async` test-environment failures also present on the unmodified baseline).

## Backlog: future feature work identified during this audit

Not implemented — these are feature additions (new selectable income types, new
calculation branches, new UI), not bug fixes, so they were left out of the
2026-09-07 fix per CLAUDE.md/project scope discipline. Recorded here so they
aren't lost:

- **Add dedicated income types for entertainer/athlete income (Section 40(8), tiered) and author/royalty income (Section 40(3), capped).** Currently these have no selectable `IncomeType` at all — a user with this income has no accurate option in the freelancer income-type dropdown. Needs: new `IncomeType` values, new UI copy/examples, and new calculation logic (tiered 60%/40%-above-300k capped at 600,000 THB for entertainers/athletes; flat 50% capped at 100,000–200,000 THB for royalties) — a flat-percentage lookup can't represent either. See [`deductions.json#liberal-profession-subrates`](tax-data/2026/deductions.json) for the full sourcing.
- **Build a sole-proprietor tax calculation function.** `BusinessProfileStep.tsx` lets a user pick a business category, and `BUSINESS_FLAT_RATE_DEDUCTIONS` has rates for each category, but no calculation function actually consumes it yet — sole proprietors can't get a computed result today. See [`deductions.json#business-category-flat-rates`](tax-data/2026/deductions.json).
- **Add a 2025+ visual-fine-arts sub-rate (60%, Royal Decree No. 803)** as a distinct Section 40(6) sub-case from general "fine arts" (30%) — narrower than the current single `fine_arts: 0.30` entry, and only if/when liberal-profession sub-types become a real, selectable feature (see first item above).

Next step: your decision on whether to proceed with fixing these three confirmed bugs. If yes, the recommended path is: (1) update the three constants/tables in `src/config/taxConfig.ts`, with the entertainment/sports/author case needing new tiered-calculation logic rather than a simple percentage swap, (2) add tests in `src/utils/__tests__/` covering each corrected rate, (3) note the fix and its source in a commit referencing this registry.
