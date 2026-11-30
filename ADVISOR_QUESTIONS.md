# Questions for a partner tax advisor

These are the rules and statements on the site that do **not** come from the Thai Revenue Department
(RD). They come from tax-advisor or law-firm websites, or from no source at all because no official
text settles them. When we partner with a Thai tax advisor, go through this list with them and get
each answer **in writing, with the RD text, ruling or law it rests on**.

After each answer:
1. Record the source, tax year and conditions in `tax-data/2026/*.json` and `src/config/taxRules.ts`
   (set `primary`, `verified` and `lastVerified`). The agreement tests in `taxRules.test.ts` check
   that the two match.
2. If a value or interpretation changes, follow the CLAUDE.md rule: document, justify, test, get
   approval, then update the articles that state it.
3. Tick the item here and note the date and the advisor's source.

Compiled 2026-11-29 from the registry (rules whose source is not rd.go.th and not another primary
legal text such as a treaty, a Royal Decree or the BOI/SSO/IRS/HMRC sites).

---

## 1. Values sourced only from tax advisors

### Resolved without an advisor

- [x] 2026-11-29: `personal-allowance`, `spouse-allowance`, `child-allowance-base`,
  `child-allowance-bonus` (amounts and the born-2018 rule) and `senior-allowance` moved to the RD
  PND90 guide 2024 (worked example, PDF page 45; 65+ note, PDF page 8) and the RD PND94 guide 2023
  (child conditions). Still open for the advisor: the "Revenue Code Section 42(17)" citation for the
  65+ exemption, which no source confirms; the site does not cite it.

### Ask the advisor

| Rule (registry id) | Value used | Currently sourced from | What to ask |
|---|---|---|---|
| `parent-allowance` | 30,000 per parent | MSNA Group | Confirm amount and conditions (parent 60+, parent income under 30,000, one claimant per parent). |
| `max-parents` | 4 (own + spouse's parents) | Derived by us, no source | Can you claim for your spouse's parents, and only when the spouse has no income? |
| `max-health-insurance` | 25,000 | Sherrings, Forvis Mazars | Confirm the cap, and that it sits inside the 100,000 life + health cap. |
| `life-health-combined-cap` | 100,000 | PwC | Confirm. |
| `pension-insurance-income-percent` | 15% of income, max 200,000 | PwC | Confirm; the RD guide's text layer drops these numbers. |
| `max-rmf` / `max-ssf` | 500,000 / 200,000 (30% of income) | Forvis Mazars | Confirm caps and the 30% limit for the current tax year. |
| `combined-retirement-cap` | 500,000 for GPF + provident + RMF + SSF + pension insurance | Forvis Mazars | Confirm which items count toward it. |
| `business-category-flat-rates` | 60% for most 40(8) categories | Sherrings, Acclime | Confirm per category against the RD's 40(8) table (Royal Decree No. 11). |
| `sso-employee-contribution-rate` | 5% | BDO | Confirm (SSO site is the primary source). |
| `max-social-security-2024-2025` / `-2026-onward` | 9,000 / 10,500 | BDO | Confirm the wage-ceiling phases and dates. |
| `pnd94-threshold-single` / `-married-spouse-no-income` | 60,000 / 120,000 | MBMG, Expat Tax Thailand | Confirm (Revenue Code Section 56 bis). |
| `pnd94-qualifying-income-types` | 40(5) to 40(8) | MBMG | Confirm. |
| `pnd94-due-date` / `pnd90-91-due-date` | 30 Sep / 31 Mar (paper), e-filing later | MBMG, Nishimura, Forvis Mazars | Confirm, plus this year's e-filing extension. |
| `wht-business-sales-40-8` | 3% | Acclime, Forvis Mazars | Confirm (RD Tor.Por. 4/2528 table is the primary). |
| `wht-dividend` | 10% final-tax election | Sherrings | Confirm. |
| `foreign-income-remittance-rule-start` | 2024-01-01; pre-2024 income keeps the old rule | Mahanakorn, KPMG, Forvis Mazars | We have the RD orders (Por. 161/162) but have not read the Thai text in full. Confirm both orders' effect. |
| `vat-standard-rate` | 7% (reduced from 10%) | Royal Decree No. 807 as reported by regfollower, HLB | Confirm the current decree and its end date. |
| `proposed-remittance-grace-period` | Not law | Brer Rabbit Legal | Has it been enacted? |

## 2. Interpretations no official text settles

The calculators currently take the cautious answer for each of these (counted as taxable / no
deduction) and say so on the page.

1. **Canada CPP and OAS** (treaty Arts. XVIII / XXI): "pension for past employment" (Canada only) or
   other income? See TAX_RULES.md "Open research".
2. **German statutory pension (Deutsche Rentenversicherung)**: "paid out of funds created by" the
   German state (exempt in Thailand, Art. 18(2))?
3. **Austrian statutory pension (PVA)**: employment pension or government pension (Art. 19(3))?
4. **Swedish allmän pension**: government pension (Art. 18(2)) or other income (Art. 21)?
5. **US IRA / 401(k) withdrawals**: "pensions in consideration of past employment" (Art. 20(1))?
6. **Foreign state / social-security pensions and the 40(1) expense deduction**: is a UK State
   Pension, Australian Age Pension, CPP/OAS or German Rente Section 40(1) income (50% / 100,000
   deduction)? The RD guide lists "pension" in 40(1) without saying who pays it.
7. **Order of the 65+ exemption and the 50% deduction**: is the 190,000 exemption taken before or
   after the 40(1) expense deduction, and can the taxpayer choose which income it comes off?
8. **Mixed money in one account** (income + capital): the RD Q&A says the taxpayer must assess it.
   Is there an accepted ordering method (first-in-first-out, pro rata) the RD will accept?
   The article `mixed-savings-income-transfers-thailand` shows income-first, pro rata and
   savings-first side by side as unconfirmed options; update it if this is answered.
9. **New Norway–Thailand treaty** (signed 15 Oct 2026): when in force, what does its pension
   article say?
10. **Counting part days for the 180-day test** (Section 41): do the arrival and departure days
    count as days "staying in Thailand"? Section 41 and Section 39 do not say, and no RD guidance
    was found (2026-11-29). The 180-day counter shows both counts and calls a result that
    depends on it "too close to call"; the FAQ and articles no longer state a rule.

## 3. Pages that cite advisor sources

Update these when an item above is confirmed:

- **Articles:** `understanding-thai-tax-residency` and `foreign-income-thailand-tax` (Mahanakorn on
  Por. 161/162); `thai-tax-brackets-explained` (Sherrings).
- **FAQ** (`src/data/faq.ts`): insurance premiums, SSF/RMF, filing deadline, foreign income on
  arrival, foreign bank accounts, and dividend answers cite Sherrings, Mahanakorn or Nishimura.
  (The personal allowance and children answers moved to RD guides on 2026-11-29.)
- **Methodology page** (`src/pages/MethodologyPage.tsx`): every `OfficialSource` box with
  `verified={false}`.
