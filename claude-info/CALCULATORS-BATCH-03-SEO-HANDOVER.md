# Calculators Batch 03 (CAL-021–030) — SEO handover for Codex
Claude (SEO lane), 18 Dec 2026. Input only: Codex owns implementation, copy decisions and tests. Nothing here was published, submitted or committed. Reviewed against Codex's uncommitted Batch 03 entries in `khizology-dev` (`src/data/tools.ts`, `src/data/toolSeo.ts`, `codex-info/CALCULATORS-BATCH-03.md`), read-only.

## How to read the numbers
- **Demand = Bing Webmaster Keyword Research, impressions, 18 Sep–15 Dec 2026, VERIFIED today** (raw table: `bing-keyword-data-2026-12-18.csv`). Bing only. Bing's share of search is small, so treat these as *relative* demand between countries and phrasings, not Google volume. **Google volume and CPC are UNKNOWN** (no paid tool); nothing below estimates them.
- Bing's country breakdown lists only its top countries per query. IE, NL and NZ never appear, so "0" there means *not reported*, not zero demand.
- **Competitors = Bing "top search URLs" for the primary query, VERIFIED today.** They complement the long-tail competitors Codex already listed.
- **Difficulty** is a qualitative judgement from who ranks (government, banks, calculator.net / Omni / NerdWallet = very high; small niche sites = medium/low). No numeric KD.
- Audience weights requested: North America 50%, Europe 30%, Oceania 10%, other 10%.

## Priority summary (what moves traffic)
| ID | Calculator | Strongest market (Bing) | Head-term demand | Difficulty | Realistic first target |
| --- | --- | --- | --- | --- | --- |
| 021 | Compound interest | US 82K, GB 28K, CA 10K, AU 8K | Very high | Very high | Long tail: "monthly deposit", "savings goal", "how long to reach" |
| 023 | Hourly ↔ salary | US 11K + 8K (both directions), CA | High | High | Both directions on one page |
| 026 | Fuel cost | **GB 2.6K > US 1.3K**; "gas calculator" US 3.6K; AU | High | High | UK petrol + imperial mpg, AU L/100km |
| 027 | Debt payoff | US 3.3K; "credit card payoff" US 3.8K, CA 641 | Medium-high | High | Credit-card payoff phrasing |
| 028 | Overtime | US 3.1K, GB 441; "time and a half" 1.3K | Medium | Medium | Time-and-a-half + extra shift |
| 022 | Loan comparison | "compare loans" GB 2.6K; "loan repayment calc" AU 4.6K | Low for exact name | High | UK/AU phrasing |
| 025 | Break-even | "break even point" DE 1.5K, US; formula 1.5K | Low for "calculator" | Medium | Formula + price floor |
| 030 | Dimensional weight | US 405; "volumetric weight" GB 145 (IN 853) | Low | Medium | DIM + volumetric in one page |
| 024 | EV charging cost | GB 34 ≈ US 27 | Very low on Bing | Medium | UK home vs public |
| 029 | Heat pump running cost | **No Bing data** | Unknown | Medium | UK/IE; validate in GSC |

## Three fixes before release (highest SEO impact)
1. **CAL-021 title is 76 characters.** "Compound Interest & Savings Goal Calculator — Monthly Deposits | Khizooology" exceeds the 69 limit and buries the head term. Use name **Compound Interest Calculator** + qualifier **Savings Goal & Deposits** (68). Rule of thumb: name + qualifier ≤ 52 characters.
2. **CAL-026 fuel units miss the biggest market.** The draft uses US gallons or km/L. Bing shows GB as the largest market for "fuel cost calculator" (2,581 vs US 1,293) and "petrol cost calculator" is GB 508 / AU 168 / US 0. UK drivers use **imperial mpg** (4.546 L per gallon vs US 3.785 L), and the EU, AU and CA use **L/100 km**. Recommendation: add imperial mpg and L/100 km as efficiency options (km/L can stay). This is the single largest ranking/UX gap in the batch.
3. **CAL-023 should answer both directions.** "salary to hourly calculator" (8.9K) is almost as large as "hourly to salary calculator" (11.3K). Make the salary → hourly result visible on the same page (no new page), and mention it in the description and FAQ.

---

## CAL-021 · Compound Interest Calculator (`/toolbox/compound-interest-calculator/`)
- **Demand.** "compound interest calculator" 138,450: US 81,794 · GB 27,674 · CA 10,045 · AU 8,405 · DE 598. Long tail (global): "compound interest formula" 32.7K, "compounding calculator" 6.8K, "daily compound interest calculator" 2.1K. "savings goal calculator" only 264.
- **Intent.** Mostly informational-transactional: "how much will my savings grow". Savings goal is a secondary intent; keep it as the differentiator, not the head term.
- **Competitors (Bing top 3).** investor.gov (SEC) · thecalculatorsite.com · nerdwallet.com (also calculator.net, bankrate.com, calculatorsoup.com).
- **Weaknesses / differentiation.** Investor.gov is authoritative but has no goal backsolve and no delay comparison. NerdWallet/Bankrate surround the tool with product offers. Genuine gap: **"what monthly deposit reaches my goal"** plus **"cost of starting later"**, with the formula shown and no signup.
- **Commercial relevance.** High: savings accounts, investment platforms, retirement/ISA/RRSP/super products. No specific CPC claimed.
- **Title.** Compound Interest Calculator — Savings Goal & Deposits | Khizooology (68)
- **H1.** Compound Interest Calculator
- **Meta description (≈155).** See how savings grow with monthly compound interest. Find the monthly deposit needed to reach a goal and what starting later really costs.
- **FAQs.**
  - What is the compound interest formula? A = P(1 + r/n)^(nt), plus the future value of regular deposits.
  - How much do I need to save each month to reach a goal?
  - Daily vs monthly compounding: how much difference does it make?
- **Links.** next → `debt-payoff-calculator`; related → `loan-comparison-calculator`, `hourly-to-salary-calculator`.
- **References.** Investor.gov compound interest and savings goal calculators (SEC), VERIFIED page exists today: https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator

## CAL-022 · Loan Comparison Calculator (`/toolbox/loan-comparison-calculator/`)
- **Demand.** Exact "loan comparison calculator" only 95. Real demand sits in neighbours: "compare loans" 3,847 (**GB 2,627**), "loan comparison" 3,152 (**GB 2,646**), "loan repayment calculator" 10,167 (**AU 4,602**, US 3,329, GB 1,350). "loan calculator" 169K is a different, generic intent.
- **Intent.** Commercial investigation: choosing between two offers.
- **Competitors (Bing).** calculator.me · bankrate.com · mortgagecalculator.org (also nerdwallet.com, calculators.org).
- **Weaknesses / differentiation.** Most compare APR or monthly payment only. Gap: **total cost including upfront fees vs the monthly budget**, side by side, with amortization shown.
- **Commercial.** Very high: personal-loan lenders, banks, credit unions, car finance, comparison sites.
- **Title.** Loan Comparison Calculator — Compare Repayments & Fees | Khizooology (68)
- **H1.** Loan Comparison Calculator
- **Meta.** Compare two loans side by side: monthly repayment, total interest, upfront fees and total cost. See which loan is cheaper and which fits your budget.
- **FAQs.** Is the lower monthly payment always the cheaper loan? · How do arrangement fees change the real cost? · What is amortization?
- **Keywords to add.** compare loans, loan repayment comparison, loan comparison (UK phrasing), loan repayment calculator.
- **Links.** next → `debt-payoff-calculator`; related → `compound-interest-calculator`, `profit-margin-markup-calculator`.
- **References.** CFPB "What is amortization" (Codex's link). Standard annuity payment formula M = P·r / (1 − (1+r)^−n).

## CAL-023 · Hourly to Salary Calculator (`/toolbox/hourly-to-salary-calculator/`)
- **Demand.** "hourly to salary calculator" 11,323 (US 10,792, CA 302); "salary to hourly calculator" 8,902 (US 7,993, CA 437, GB 386); "hourly to salary" 3,065 (CA 752). Long tail: "hourly to annual salary calculator" 944, "hourly rate to annual salary" 641, "salary calculator hourly" 1,554.
- **Intent.** Quick conversion before a job offer or negotiation. Very US/Canada.
- **Competitors (Bing).** thecalculatorsite.com · calculatorsoup.com · calculator.net (also omnicalculator.com, adp.com).
- **Weaknesses / differentiation.** Most assume 2,080 hours and stop. Gap: **paid vs unpaid weeks, and commute time → true hourly value**, in both directions.
- **Commercial.** Medium-high: payroll software, job boards, staffing.
- **Title.** Hourly to Salary Calculator — Yearly & Monthly Pay | Khizooology (64)
- **H1.** Hourly to Salary Calculator
- **Meta.** Convert hourly pay to yearly, monthly and weekly salary, or a salary back to an hourly rate. Adjust hours, paid weeks and commute time.
- **FAQs.** How much is $25 an hour per year? (40 h × 52 weeks = 2,080 hours → $52,000) · How do I convert salary to hourly? · Does 2,080 hours include paid holidays?
- **Links.** next → `overtime-pay-calculator`; related → `compound-interest-calculator`.
- **References.** BLS OEWS: annual wage = hourly × 2,080 (Codex's link).

## CAL-024 · EV Charging Cost Calculator (`/toolbox/ev-charging-cost-calculator/`)
- **Demand.** Very low on Bing: 72 (GB 34, US 27); "cost to charge electric car" 216 (US 118, GB 83). Google likely larger but UNKNOWN.
- **Intent.** Owners and buyers comparing home vs public charging.
- **Competitors (Bing).** costtocharge.com · chargeevcalculator.com · blinkcharging.com (also kwcalc.com, chargefinder.uk).
- **Weaknesses / differentiation.** costtocharge.com is US ZIP-based and carries AdSense. Blink is a charging operator with a commercial interest. Gap: **the break-even home tariff vs a public session fee, with charging losses**, without location data and usable in the UK/EU.
- **Commercial.** High: EV chargers, energy tariffs (EV tariffs), charging networks, car leasing.
- **Title.** EV Charging Cost Calculator — Home vs Public Charging | Khizooology (67)
- **H1.** EV Charging Cost Calculator
- **Meta.** Compare the cost of charging an EV at home and at a public charger, including charging losses and session fees, and find the home tariff that breaks even.
- **FAQs.** How much does it cost to charge an electric car at home? · Why is more electricity billed than reaches the battery? · When is public charging cheaper?
- **Links.** next → `electricity-cost-calculator`; related → `fuel-cost-calculator` (EV vs petrol), `solar-savings-calculator`.
- **References.** US DOE charging-loss note (Codex's link). Keep tariffs editable. UK cap rates change quarterly; a social post claims 32.69p/kWh for Jan–Mar 2027 but this is **UNVERIFIED**; check Ofgem before using it as a default.

## CAL-025 · Break-Even Calculator (`/toolbox/break-even-calculator/`)
- **Demand.** "break even calculator" 298 (US 182, GB 54). Bigger: "break even point" 3,240 (**DE 1,541**, US 593, IN 469), "break even point formula" 1,543 (US 959), "break even analysis" 1,837. Exclude "social security break even calculator" (551), a different intent (Codex already noted).
- **Intent.** Students and small-business owners: formula + answer.
- **Competitors (Bing).** goodcalculators.com · omnicalculator.com · gigacalculator.com (plus sba.gov, Shopify).
- **Weaknesses / differentiation.** Good Calculators is a plain form with a chart. SBA is authoritative but basic. Gap: **fee-inclusive price floor and capacity check**, plus a worked formula.
- **Commercial.** Medium-high: accounting software, small-business lenders, POS/e-commerce platforms.
- **Name.** Consider "Break-Even Calculator" (matches the query) instead of "Break-Even Point Calculator"; keep "break-even point" in H1/meta.
- **Title.** Break-Even Calculator — Units, Sales & Price Floor | Khizooology (64)
- **H1.** Break-Even Point Calculator
- **Meta.** Find your break-even point in units and sales from fixed costs, price and variable cost. Include fees, check capacity and see the lowest viable price.
- **FAQs.** What is the break-even point formula? (Fixed costs ÷ (price − variable cost per unit)) · What is contribution margin? · How do payment fees change break-even?
- **Links.** next → `profit-margin-markup-calculator`; related → `uk-vat-calculator`, `canada-sales-tax-calculator`.
- **References.** SBA break-even page (Codex's link).

## CAL-026 · Fuel Cost Calculator (`/toolbox/fuel-cost-calculator/`)
- **Demand.** "fuel cost calculator" 4,958 (**GB 2,581**, US 1,293, IN 429, AU 353, CA 263). "gas calculator" 4,072 (US 3,620). "petrol cost calculator" 740 (GB 508, AU 168). "mpg calculator" 1,281 (GB 806). "fuel cost calculator uk" 605. "trip cost calculator" 282.
- **Intent.** Trip budgeting and splitting costs.
- **Competitors (Bing).** calculator.net · gasbuddy.com · AAA gas cost calculator (also omnicalculator.com, RAC mileage calculator for petrol).
- **Weaknesses / differentiation.** calculator.net's page is a basic form plus generic tips. GasBuddy and AAA are US-only and route-based. Gap: **per-person split and pump-price ceiling**, working with **imperial mpg (UK) and L/100 km (EU/AU/CA)**. See fix #2.
- **Commercial.** Medium-high: fuel cards, car insurance, car rental, travel.
- **Title.** Fuel Cost Calculator — Trip Cost per Person | Khizooology (57)
- **H1.** Fuel Cost & Trip Budget Calculator
- **Meta.** Work out the fuel cost of a trip in miles or km, MPG (US or UK) or L/100 km, add tolls and parking, and split the cost per person.
- **FAQs.** Is a UK gallon the same as a US gallon? (No: 4.546 L vs 3.785 L) · How do I convert MPG to L/100 km? (US: 235.21 ÷ mpg; UK: 282.48 ÷ mpg) · How do I split fuel costs fairly?
- **Keywords to add.** petrol cost calculator, gas calculator, trip cost calculator, fuel cost calculator uk.
- **Links.** next → `ev-charging-cost-calculator`; related → `electricity-cost-calculator`.
- **References.** NIST unit conversions (US gallon = 3.785411784 L); UK Weights and Measures Act 1985 imperial gallon = 4.54609 L. Cite the conversions at build. AAA brochure (Codex's link) is fine as background.

## CAL-027 · Debt Payoff Calculator (`/toolbox/debt-payoff-calculator/`)
- **Demand.** "debt payoff calculator" 3,464 (US 3,307, CA 124). "credit card payoff calculator" 4,536 (US 3,849, **CA 641**). Long tail: "loan payoff calculator" 4,824, "debt repayment calculator" 913, "debt payoff planner" 837, "credit card repayment calculator" 606.
- **Intent.** "When will I be debt-free and how much does extra help?"
- **Competitors (Bing).** calculator.net · ramseysolutions.com · creditkarma.com (also debtpaydowncalculator.com, omnicalculator.com).
- **Weaknesses / differentiation.** Ramsey and Credit Karma gate value behind brand funnels and offers. Gap: **payoff date + months and interest saved by an extra payment, and a clear warning when the payment never clears the debt**, with no signup.
- **Commercial.** Very high: debt consolidation, balance-transfer cards, credit counselling.
- **Title.** Debt Payoff Calculator — Extra Payments & Payoff Date | Khizooology (67)
- **H1.** Debt Payoff Calculator
- **Meta.** See how long it takes to pay off a credit card or loan, your payoff date and the interest and months an extra monthly payment saves.
- **FAQs.** How long will it take to pay off my credit card? · How much interest does an extra payment save? · What happens if my payment only covers the interest?
- **Links.** next → `loan-comparison-calculator`; related → `compound-interest-calculator`.
- **References.** FCAC credit-card repayment (Codex's link); CFPB credit-card guidance as a US alternative (choose at build).

## CAL-028 · Overtime Pay Calculator (`/toolbox/overtime-pay-calculator/`)
- **Demand.** "overtime calculator" 3,886 (US 3,118, **GB 441**, IN 124, CA 103, AU 94). "time and a half calculator" 1,339 (US 1,201). "ot calculator" 1,502, "how to calculate overtime pay" 1,302. New US topic: **"no tax on overtime calculator" 393**.
- **Intent.** Workers checking a paycheck or deciding on an extra shift.
- **Competitors (Bing).** omnicalculator.com · thecalculatorsite.com · overtimecalculation.com.
- **Weaknesses / differentiation.** Most multiply hours × 1.5. Gap: **which hours of a proposed shift cross the threshold, and the premium separated from base pay**. The separated "half" is exactly what the US 2025–2028 deduction uses (see FAQ), a timely angle. Do not compute tax; link to the IRS.
- **Commercial.** Medium: payroll, time-tracking and HR software, staffing.
- **Name.** Consider "Overtime Calculator" (3.9K) over "Overtime Pay Calculator" (303). Keep "overtime pay" in H1/meta.
- **Title.** Overtime Pay Calculator — Time and a Half Pay | Khizooology (59)
- **H1.** Overtime Pay Calculator
- **Meta.** Calculate overtime pay at time and a half or double time. See which hours of an extra shift are overtime and how much is the overtime premium.
- **FAQs.**
  - When does overtime start in the US? Generally after 40 hours in a workweek at not less than 1.5× the regular rate (FLSA). VERIFIED: https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay
  - What is "no tax on overtime"? For tax years 2025–2028, eligible US workers may deduct the premium portion (generally the "half" of time-and-a-half) of FLSA-required overtime, up to $12,500 ($25,000 joint). VERIFIED: https://www.irs.gov/newsroom/treasury-irs-provide-guidance-for-individuals-who-received-tips-or-overtime-during-tax-year-2025 . Use this wording only as information, with a link; no tax calculation.
  - Is overtime the same in the UK and Canada? No: UK has no statutory overtime premium (contract-based); Canadian thresholds vary by province. Keep threshold editable.
- **Links.** next → `hourly-to-salary-calculator`.
- **References.** DOL Fact Sheet #23 (above); 29 U.S.C. §207 (Codex's link); IRS guidance (above).

## CAL-029 · Heat Pump Running Cost Calculator (`/toolbox/heat-pump-running-cost-calculator/`)
- **Demand.** **No Bing data** for any running-cost phrasing (5 variants tried). The head term "heat pump" is 10,355 (US 5,098, CA 1,955, GB 1,777) and is informational. Google demand UNKNOWN; validate in GSC after launch, as Codex planned.
- **Intent.** UK/IE/EU homeowners weighing a switch from a gas boiler.
- **Competitors (Bing).** heatpumpcalculator.net · heatingcostcalculator.com · electrifycost.com (plus Codex's UK list).
- **Weaknesses / differentiation.** heatpumpcalculator.net is a 2026 WordPress page with generic claims ("40–60% less", "£15,000–30,000 over 20 years") and no sources. Gap: **parity SCOP and the electricity price that breaks even vs gas, for the same useful heat**, with sources.
- **Commercial.** High: heat-pump installers, energy suppliers, government grant schemes.
- **Title.** Heat Pump Running Cost Calculator — vs Gas Boiler | Khizooology (63)
- **H1.** Heat Pump Running Cost Calculator
- **Meta.** Compare the yearly running cost of a heat pump and a gas boiler for the same heat. See the SCOP and electricity price where the heat pump breaks even.
- **FAQs.** Is a heat pump cheaper to run than a gas boiler? (Depends on SCOP and the electricity/gas price ratio) · What is SCOP? · What SCOP does a heat pump need to beat gas?
- **Links.** next → `electricity-cost-calculator`; related → `btu-ac-size-calculator`, `solar-savings-calculator`.
- **References.** SEAI heat pump guide (Codex's link). Add the MCS or Energy Saving Trust for UK SCOP context (choose at build). Tariffs editable.

## CAL-030 · Dimensional Weight Calculator (`/toolbox/dimensional-weight-calculator/`)
- **Demand.** "dimensional weight calculator" 524 (US 405). "volumetric weight calculator" 1,075 (IN 853, **GB 145**, US 37). "chargeable weight calculator" 503 (US 222, IN 151). "fedex dimensional weight calculator" 754.
- **Intent.** E-commerce sellers and shippers checking billable weight.
- **Competitors (Bing).** omnicalculator.com · FedEx weight calculator · inchcalculator.com.
- **Weaknesses / differentiation.** Omni's page uses FAQPage schema and lists divisors, but its divisor notes may be dated. Carrier tools show only their own rules. Gap: **box height ceiling to avoid the volume premium + rounding steps**, in inches and cm.
- **Commercial.** High: carriers, 3PL/fulfilment, packaging suppliers, shipping software.
- **Title.** Dimensional Weight Calculator — DIM & Volumetric Weight | Khizooology (69)
- **H1.** Dimensional Weight Calculator
- **Meta.** Work out dimensional (volumetric) weight and billable weight from box size in inches or cm, with your carrier's divisor, and find the box height that avoids a premium.
- **FAQs.** What is the dimensional weight formula? (L × W × H ÷ divisor) · What divisor do UPS and FedEx use? · What is the difference between dimensional, volumetric and chargeable weight?
- **Keywords to add.** volumetric weight calculator, chargeable weight, billable weight.
- **References / caution.** UPS official page (Codex's link). Third-party pages report divisor changes (e.g. US 139 vs 166, and 5,000 cm³/kg internationally): **ASSUMPTION, not verified on carrier pages today**. Keep the divisor editable and state "check your contract".

---

## Internal links (adds at least 2 inbound per new page)
- Money cluster: compound ↔ debt-payoff ↔ loan-comparison; hourly ↔ overtime.
- Business cluster: break-even ↔ profit-margin-markup, uk-vat, canada-sales-tax; dimensional-weight → break-even, profit-margin-markup.
- Energy cluster: ev-charging ↔ electricity-cost ↔ heat-pump; ev-charging ↔ fuel-cost; heat-pump → btu-ac-size, solar-savings.
- Existing pages to add a link from: `profit-margin-markup-calculator` → break-even; `electricity-cost-calculator` → ev-charging and heat-pump; `btu-ac-size-calculator` → heat-pump.

## Not in scope / unchanged
- No IndexNow or indexing requests until Khizar approves after deploy (and none repeated).
- No FAQPage schema (site convention: visible FAQ only).
- Review dates unchanged: calculators indexing 23 Dec; toools.design 5 Jan; Gen AI report 8 Jan; GSC 28-day 9 Jan.
