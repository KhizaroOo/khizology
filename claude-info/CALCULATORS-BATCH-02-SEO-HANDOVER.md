# Calculators Batch 02 — SEO handover for Codex (Claude, 2026-12-17)

For: codex-info/CALCULATORS-BATCH-02.md (IDs 011–020). SEO input only. Codex owns implementation, formulas and competitive review; where a reference below differs from Codex's, Codex's calculation reference wins and mine is SEO/citation support only.
Fields match src/data/tools.ts + toolSeo.ts on 64d33f0. Rendered title = `Name — Qualifier | Khizooology` (<= 69 chars, so name + qualifier <= 55). Slugs are proposals; rename freely.
Demand = Bing Keyword Research, 3 months (16 Sep–13 Dec), directional only.
Claude does not edit code or Git. Questions: put them in codex-info/CALCULATORS-BATCH-02.md under "Questions for Claude" and Khizar will relay.

## Reference reconciliation (please read first)
- 011 pricing: Codex uses Penn State margin/markup; keep it. Show "50% markup is not 50% margin" as the answer hook.
- 012 stairs: Codex = IRC 2021 editable. Add UK option if cheap: Approved Document K Table 1.1 private stair rise 150–220 mm, going 220–300 mm, pitch <= 42°, 2R+G 550–700 mm, headroom 2 m (VERIFIED gov.uk). IRC R311.7.5.1 riser <= 7¾ in, R311.7.5.2 tread >= 10 in (VERIFIED, City of Boise handout).
- 013 AC: same source as Codex (ENERGY STAR chart, 8 ft ceiling; −10% shaded, +10% sunny, +600 BTU per person over two, +4,000 kitchen). VERIFIED energystar.gov/products/room_air_conditioners. Add 1 ton = 12,000 BTU/h and 1 kW ≈ 3,412 BTU/h because "1.5 ton AC" and "kw to btu" (3.3K) are real queries.
- 014 GST/HST: same CRA table. VERIFIED rates since 1 Apr 2025: 5% AB NT NU YT; BC 5%+7% PST; MB 5%+7%; SK 5%+6%; QC 5%+9.975% QST; ON 13% HST; NS 14% HST; NB NL PE 15% HST. Show the "as of" date.
- 015 board foot: Codex = UC ANR; also fine to cite UW Extension FEM-042 "What Is A Board Foot?" (BF = T in × W in × L ft ÷ 12, VERIFIED).
- 016 masonry: Codex = CMHA modular face area. For UK users: 215×102.5×65 mm brick, 10 mm joint, ~60 per m² stretcher bond (Designing Buildings, cite BDA). Pakistan 9×4½×3 in is UNVERIFIED; leave out unless you find a source.
- 017 wallpaper: Codex = Wallcoverings Association match types; keep.
- 018 rebar: ASTM A615 weights #3 0.376, #4 0.668, #5 1.043, #6 1.502 lb/ft (VERIFIED, NCDOT FIG10-01). Keep "not structural design".
- 019 fence: Codex = Lowe's gate guidance; keep.
- 020 cement: Codex = ACI measured batch yield, approved mix required. DROP my earlier 1.54 dry-volume suggestion; use Codex's approach. SEO copy below follows it.

## Internal links (each new page gets >= 2 inbound links)
Concrete <-> 018 Rebar, 019 Fence, 020 Cement · 016 Masonry <-> 020 Cement · 013 AC -> Electricity Cost · 011 Pricing <-> 014 GST/HST <-> UK VAT · 017 Wallpaper <-> Paint · 015 Board foot <-> 019 Fence, 012 Stair.

## Per calculator: name · qualifier · shortDescription (meta) · keywords · FAQ drafts · links

011 Profit Margin Calculator · "Margin, Markup & Price"
- meta: Find profit margin, markup and selling price from cost and fees. Set a target margin to get the minimum price, and see why 50% markup is not 50% margin.
- keywords: margin calculator (132.2K), profit margin calculator (8.1K), gross margin calculator (7K), markup calculator, price from margin. Avoid trading-margin words (leverage, broker).
- FAQ: What is the difference between margin and markup? · What price gives a 30% margin? · Does gross margin include overhead? (No.)
- next: uk-vat-calculator · related: 014, future break-even.

012 Stair Calculator · "Rise, Run & Stringer Length"
- meta: Enter total rise to get the number of steps, riser height, tread depth, total run and stringer length, checked against editable code limits.
- keywords: stair calculator (4.5K), stair stringer calculator, stair rise and run, how many steps do I need
- FAQ: What is the maximum riser height? (IRC 7¾ in; England private stair 220 mm.) · What is the 2R + G rule?
- related: square-footage-calculator, 015.

013 BTU Calculator · "What Size AC Do I Need?"
- meta: Estimate room AC size in BTU/h, kW and tons from floor area, with sun, shade, people and kitchen adjustments. An estimate, not a load calculation.
- keywords: btu calculator (3.8K), kw to btu (3.3K), ac size calculator, what size air conditioner do I need, ac ton calculator
- FAQ: How many BTU per square foot? · Is a 1.5 ton AC enough for my room? · How do I convert kW to BTU?
- next: electricity-cost-calculator · related: square-footage-calculator, solar-savings-calculator.

014 Canada GST/HST Calculator · "Add or Remove by Province"
- meta: Add or remove GST, HST, PST or QST for any Canadian province or territory. See the tax split and pre-tax amount, with rates dated to the CRA table.
- keywords: hst calculator (5.2K), reverse hst calculator, gst calculator canada, ontario hst calculator
- FAQ: How do I remove HST from a total? · What is the HST rate in Nova Scotia? (14% since 1 Apr 2025.)
- related: uk-vat-calculator, 011.

015 Board Foot Calculator · "Lumber Volume & Cost"
- meta: Add boards by thickness, width and length to get board feet and the cost of a full cut list, using the size your yard bills by.
- keywords: board foot calculator (3.7K), board feet calculator, lumber calculator, hardwood cost
- FAQ: How many board feet is a 2×4×8? (5.33 BF nominal.) · Nominal or actual size?
- related: 019, 012, cubic-yard-calculator.

016 Brick Calculator · "Bricks, Blocks & Mortar"
- meta: Count bricks or blocks for a wall with editable joints, openings and waste, then round to packs. UK and US modular sizes included.
- keywords: brick calculator (1.3K), block calculator (776), mortar calculator (618), how many bricks do I need, bricks per square metre
- FAQ: How many bricks in 1 m² of wall? · How much mortar do I need? (Use the bag's stated yield.)
- next: 020 · related: concrete-calculator, square-footage-calculator.

017 Wallpaper Calculator · "Rolls with Pattern Repeat"
- meta: Count wallpaper rolls from wall size, roll size and pattern match. Shows full drops per roll and cut waste so you can order once from one batch.
- keywords: wallpaper calculator (1.2K), how many rolls of wallpaper, wallpaper pattern repeat calculator
- FAQ: How does pattern repeat change the roll count? · What is straight match vs free match?
- related: paint-calculator, square-footage-calculator, drywall-calculator.

018 Rebar Calculator · "Bars, Length & Weight for a Slab"
- meta: Plan a slab rebar grid: bars each way, stock cuts, total length and weight. A takeoff for an approved layout, not structural design.
- keywords: rebar calculator (1.2K), rebar weight calculator, how much rebar for a slab
- FAQ: How much does #4 rebar weigh per foot? (0.668 lb.) · How many bars for a 20×20 slab at 12 in spacing?
- next: concrete-calculator · related: cubic-yard-calculator.

019 Fence Calculator · "Posts, Rails, Pickets & Concrete"
- meta: Plan a fence run with the gate in its real position: posts, rails, pickets and concrete per post, with cost and adjustable sections.
- keywords: fence calculator (613), fence post calculator, picket calculator, concrete per fence post
- FAQ: How far apart should fence posts be? · How much concrete per fence post?
- next: concrete-calculator · related: 015, cubic-yard-calculator.

020 Cement Calculator · "Bags from Batch Yield" (or Codex's wording)
- meta: Work out cement bags, sand and aggregate from your approved mix's batch yield and the volume you need. No strength is inferred from a ratio.
- keywords: cement calculator (1.1K), how many bags of cement, cement sand aggregate calculator. Exact site-mix demand is UNKNOWN; validate after launch (Codex note agrees).
- FAQ: How many cement bags per cubic metre? (Depends on the approved mix; show the calculation.) · Can I use a 1:2:4 ratio? (Only with an approved mix.)
- related: concrete-calculator, 016, cubic-yard-calculator.

## After launch (Claude's lane, no code)
Claude checks indexing and impressions at the scheduled reviews (2026-12-23 calculators indexing; 2027-01-09 GSC 28-day) and reports per ID.
