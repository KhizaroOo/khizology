# Calculator Batch 03 (CAL-021–030) — Implemented SEO Review & Codex Handover

Date: 18 Dec 2026 (PKT) · Reviewer: Claude (SEO lane) · Owner of changes: Codex
Reviewed: Codex's uncommitted Batch 03 in `khizology-dev` (base 9aea6d2) + `codex-info/CALCULATORS-BATCH-03.md`, built locally (167 pages).
Earlier research: `claude-info/CALCULATORS-BATCH-03-SEO-HANDOVER.md` + `bing-keyword-data-2026-12-18.csv`.
Scope rule: copy and link data only. No calculator logic, fields or new features.

## Summary

Batch 03 is SEO-ready apart from two gaps. Please fix both before promoting:

1. **FAQ:** none of the 10 new calculators has a `toolQuestions` entry. All 10 Batch 02 calculators have one. Section A has ready text.
2. **Internal links:** six new pages have only one inbound link from another calculator page. Section B lists 4 one-line `relatedToolIds` edits. I tested them in a local build.

Optional extras: the overtime source swap (C) and two title tweaks (D).

## A. Add `toolQuestions` entries (P1, copy only)

File: `src/data/toolSeo.ts`, object `toolQuestions` (~line 208). Use the same format as the Batch 02 entries. All numbers below come from each calculator's own default values, and I recalculated every one.

```ts
  'compound-interest-calculator': ["How much do I need to save each month to reach a goal?", "Subtract the growth of what you already have from the target, then divide by the growth of one monthly deposit. With 1,000 saved, a 15,000 target, 5% a year and 5 years, deposit about 201.70 a month. Returns are not guaranteed."],
  'loan-comparison-calculator': ["Is the loan with the lower monthly payment always cheaper?", "No. Borrowing 15,000 at 7% over 48 months costs about 359 a month but 17,241 in total. At 6% over 36 months with a 200 fee, it is about 456 a month but 16,628 in total. A longer term usually means more interest."],
  'hourly-to-salary-calculator': ["How much is $25 an hour per year?", "At 40 paid hours a week for 52 paid weeks (2,080 hours), $25 an hour is $52,000 a year before tax. To go from salary to hourly, divide by 2,080: $60,000 is about $28.85 an hour. Fewer paid weeks lower the total."],
  'ev-charging-cost-calculator': ["How much does it cost to charge an electric car at home?", "Multiply the energy added by your price, then allow for charging losses. Taking a 60 kWh battery from 20% to 80% adds 36 kWh. At 90% efficiency the meter records 40 kWh: 6.00 at 0.15 per kWh, or 18.00 in public at 0.40 per kWh plus a 2.00 session fee."],
  'break-even-calculator': ["What is the break-even point formula?", "Break-even units = fixed costs ÷ (price − variable cost per unit − fees per unit). With 1,200 of monthly fixed costs, a 50 price and a 30 unit cost, you need 60 sales. Add a profit target to the fixed costs to find the sales that reach it."],
  'fuel-cost-calculator': ["Is a UK gallon the same as a US gallon?", "No. A UK (imperial) gallon is 4.546 litres and a US gallon is 3.785 litres. Multiply UK mpg by 0.833 to get US mpg: 40 UK mpg is about 33.3 US mpg. You can also enter km per litre, which equals 100 divided by litres per 100 km."],
  'debt-payoff-calculator': ["What happens if my payment only covers the interest?", "The balance never goes down. At 18% a year, a 5,000 balance adds 75 of interest in the first month, so any payment must be higher than that. Paying 150 clears it in about 4 years; adding 50 more a month clears it in under 3."],
  'overtime-pay-calculator': ["When does overtime start in the US?", "Under the federal Fair Labor Standards Act, non-exempt employees earn at least 1.5 times their regular rate for hours over 40 in a workweek. At 25 an hour, a 6-hour shift after 38 hours adds 2 regular hours and 4 overtime hours, which is 200 gross. State rules can be stricter."],
  'heat-pump-running-cost-calculator': ["What SCOP does a heat pump need to beat a gas boiler?", "Divide the electricity price by the cost of one unit of useful gas heat. With electricity at 0.24 per kWh and gas at 0.07 per kWh in a 90% efficient boiler, useful gas heat costs about 0.078 per kWh, so you need an SCOP above about 3.1 for lower running costs."],
  'dimensional-weight-calculator': ["What is the difference between dimensional, volumetric and chargeable weight?", "Dimensional and volumetric weight are the same idea: box volume divided by a carrier divisor. Chargeable (billable) weight is the greater of that and the actual weight. A 16 × 12 × 10 in box divided by 139 is 13.81 lb, so a 6 lb parcel is billed as 14 lb."],
```

Why: these add direct, crawlable answers and are the main AI-search and featured-answer surface. They target demand I found on Bing over 3 months:

- salary to hourly calculator: 8,902
- petrol cost calculator: 508 in GB
- break even point formula: 1,543
- volumetric weight calculator: 1,075
- chargeable weight calculator: 503
- time and a half calculator: 1,339

The fuel FAQ also answers the imperial-mpg gap for GB users with text, with no new functionality.

Optional sentence to end the overtime answer, if Codex wants it (VERIFIED, IRS): *"The federal 'no tax on overtime' deduction for 2025–2028 applies only to the premium part of pay; this result is gross pay before tax."* Source: https://www.irs.gov/newsroom/treasury-irs-provide-guidance-for-individuals-who-received-tips-or-overtime-during-tax-year-2025

## B. Internal links: raise single-inbound pages (P1, data only)

These pages have only one inbound link from another calculator page:

- break-even (from dimensional-weight)
- dimensional-weight (from break-even)
- ev-charging (from fuel)
- fuel (from ev)
- heat-pump (from ev)
- overtime (from hourly)

Edits in `src/data/tools.ts`, one `relatedToolIds` line each:

| Tool | Current `relatedToolIds` | New `relatedToolIds` | Reason |
|---|---|---|---|
| electricity-cost-calculator | `['uk-vat-calculator', 'btu-ac-size-calculator']` | `['ev-charging-cost-calculator', 'heat-pump-running-cost-calculator', 'btu-ac-size-calculator']` | Same kWh × tariff intent. The UK VAT link is weak here, and UK VAT keeps 4 other inbound links. |
| profit-margin-markup-calculator | `['uk-vat-calculator']` | `['break-even-calculator', 'uk-vat-calculator', 'dimensional-weight-calculator']` | Price, then volume, then shipping cost: one workflow. Both pages already send users to profit margin. |
| btu-ac-size-calculator | `['square-footage-calculator']` | `['square-footage-calculator', 'heat-pump-running-cost-calculator']` | Readers sizing heating and cooling. |
| compound-interest-calculator | `['debt-payoff-calculator']` | `['debt-payoff-calculator', 'overtime-pay-calculator']` | Extra income goes to savings; this is the finance cluster. |

VERIFIED in my local build with all 4 edits (`getRelatedTools` limit 3 respected):

- break-even 1 → 2
- dimensional-weight 1 → 2
- ev-charging 1 → 2
- heat-pump 1 → 3
- overtime 1 → 2

Results after the edits:

- No calculator lost its last inbound link.
- `test-calculators.mts`: 111/111 pass.
- audit-search: PASS (169 pages, 162 canonical candidates).
- audit-value and the knowledge audit: PASS (0 invalid Next references).

Fuel stays at 1 (its reciprocal link from EV). I left it there because no other calculator fits it naturally, and the hub links all 30 calculators. I restored my scratch copy; nothing was changed in `khizology-dev`.

## C. Overtime source (P2, data only)

`overtime-pay-calculator.ts` cites Cornell LII 29 USC §207, which is a third-party mirror. Change it to the official US Department of Labor page:
`['US Department of Labor · FLSA overtime (Fact Sheet #23)', 'https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay']`
This gives a more authoritative signal for a wage page. It changes only the reference link and no logic.

## D. Titles and keywords (P3, optional)

All titles are 53–67 characters, within the 69 limit, so none are required.

- Compound interest: the qualifier was dropped for length. The title still leads with the 138K head term, so keep it.
- Optional overtime qualifier: change "Extra Shift Value" to "Time and a Half Pay" → `Overtime Pay Calculator — Time and a Half Pay | Khizooology` (59 characters). Reason: "time and a half calculator" gets 1,339 Bing searches; "extra shift" has no measured demand.
- Optional `keywords` additions, internal only:
  - hourly: `salary to hourly`
  - fuel: `petrol cost calculator`, `gas calculator`
  - loan: `compare loans`
  - dim weight: `volumetric weight calculator`, `chargeable weight`

## Checked and fine (no change needed)

- **Titles and descriptions.** Titles are unique, 53–67 characters. Descriptions are 138–159 characters.
- **Page structure.** Each page has one H1, matching the tool name, and an H2 with the prompt question.
- **Canonicals and robots.** Canonicals are self-referencing. Robots is `index, follow, max-image-preview:large`.
- **Structured data.** The JSON-LD has WebPage → WebApplication and BreadcrumbList, and is valid in the build. There is no FAQPage schema, which matches the site convention.
- **Social previews.** All pages use the shared `calculators-social.png`, the same as Batch 02. A per-calculator image is not justified at the current traffic.
- **Sitemap and hub.** `sitemap-0.xml` has 162 URLs including all 10 new pages. The hub lists all 30 calculators.
- **Formulas and "Try a scenario" examples.** All 10 are arithmetically correct. Fuel's L/100 km conversion is correct for US-normalised values.
- **Financial pages.** These are compound, loan, debt, hourly and overtime. Each states its limitation (no tax, fees or inflation; not an APR quote; gross pay only; daily card interest caveat) and cites a government source (Investor.gov, CFPB, FCAC, BLS).
- **Cannibalisation risk is low.** Two pairs have different intents:
  - electricity-cost vs ev-charging: appliance running cost vs one charging session.
  - profit-margin vs break-even: price per unit vs volume needed.

  Watch them in GSC after indexing.
- **Duplicate content.** The What / How / "helps you understand" blocks repeat the same template text on every page. This is site-wide (Batch 02 too), so it is out of scope here.

## Compared with the earlier research

| Earlier recommendation | Implemented? |
|---|---|
| CAL-021 title ≤69 characters | Yes (57; qualifier dropped) |
| Hourly page answers salary → hourly too | Calculator: no (by design). FAQ A covers it. |
| Fuel: imperial mpg + L/100 km for GB | Partly: km/L, plus a derived L/100 km row and a limit note. Imperial mpg is not supported. FAQ A covers the text side. A new imperial unit would be new functionality, so it is Khizar's decision and not part of this handover. |
| Heat pump: SCOP vs boiler tie point | Yes (tie-point output) |
| Overtime: FLSA 40 h / 1.5×, DOL source | Logic yes; source is Cornell (see C) |
| Dim weight: divisor input, volumetric terms | Divisor yes; volumetric/chargeable wording only in FAQ A |
| Internal links across the finance, energy and business clusters | Partly; B fills the gaps |
| One FAQ per page | Missing; see A |

## Not checked here

- **Live indexing:** UNKNOWN until deployment. The pages are not live. After deploy, Codex submits only the 10 new URLs plus any changed URLs to IndexNow, once. Claude checks GSC and Bing on the 23 Dec review. Do not repeat the Google requests already made.
- **Ofgem January 2027 price cap figure:** UNVERIFIED. Do not use it in copy.

FINAL — CALCULATOR BATCH 03 SEO REVIEW COMPLETE.
