# Phase 1 — Independent UX and visual learning audit

15 November 2026 · Live Khizooology · Desktop Chromium and emulated phones

Production was the test target. Local and remote `main` pointed to `0d0d233`. The local `claude-dev` worktree was also at that commit, while remote `claude-dev` (`ee765d7`) was 28 commits behind main and zero ahead. Source inspection used main. This audit used first-hand production observations and did not consult the other audit.

## TEST MATRIX

The initial render matrix covered 1440×900, 390×844, 375×667 and 320×568 in both light and dark. Each of the nine routes below returned HTTP 200 in that matrix. No document-wide horizontal overflow or uncaught page exceptions were recorded during those initial checks. The first Tab reached the skip link on every route. Interaction checks were narrower as listed below.

| Surface | Live interaction or reading check | First-visit judgment |
|---|---|---|
| [Homepage](https://khizooology.com/) | Keyboard activation of skip link moved focus to main. Checked visible module paths and first-screen screenshots. | The body copy identifies art, tools and interactive worlds. At 320×568 the first CTA is cut at the fold and the second is lower. |
| [Toolooo](https://khizooology.com/toolbox/) | Searched for Retry Storm, tried an unmatched term, recovered, selected Simulate and saw 25 of 100. | The hero explains the categories. The finder itself starts around 659 px down at 320×568. |
| [Infooo](https://khizooology.com/infooo/) | Chose Life & Human, reducing 16 worlds to the Human Atlas card. Checked card labels and direct routes. | The featured collection supplies a concrete entry. Independent worlds have category and topic cues. |
| [Artooo](https://khizooology.com/artworks/) | At 320 light, 375 dark and 390 light, opened More tags, filtered Nature, opened 1st Day At Sea by keyboard, checked Tab containment, Escape restoration and browser Back. At 390, decoded the full image in both themes. | Browse purpose is clear. The search and subject controls are far down the first visit. |
| [Portfolio](https://khizooology.com/my-portfolio/) | Checked rendered order, evidence headings and Discuss a project destination. | Work precedes skills. The portrait and vertical space delay the identity and work path on phones. |
| [Contact and Technical Clarity Review](https://khizooology.com/drop-a-vibe/) | Inspected direct WhatsApp, LinkedIn and mail links. Opened the offer process with Enter and verified price, fit check and deliverable. Also reviewed the offer on the Retry Storm tool. | Clear direct contact and clear scope. The offer is secondary to the surrounding task. |
| [Retry Storm Simulator](https://khizooology.com/toolbox/retry-storm-simulator/) | Activated Safer by keyboard and verified the result changed. Repeated copy and horizontal chart movement via ArrowRight worked at 320 light, 375 dark and 390 light. | Immediate value after reaching the controls. Narrow phones give metadata and preamble more space than the first scenario. |
| [Human Atlas](https://khizooology.com/infooo/human-atlas/) | Inspected rendered frame, launcher, loading state, initial theme colors and sources. Attempted the full guide interaction. See gaps. | The page names the experience and the guide offers a concrete starting point. The full model did not become ready in this browser setup. |
| [API Payload Doctor](https://khizooology.com/toolbox/api-payload-doctor/) | Used sample JSON, edited and restored inputs, reran, loaded an example and opened next actions. | A ready example answers a real API debugging question without needing private data. Clear first result after reaching the editor. |

The 5-second understanding, 10-second next action, 30-second value and two-minute depth targets were applied as first-visit heuristics. No visitor was timed or observed.

## P0

No verified P0. The Atlas viewer load is a verification gap because the reproduction used headless software rendering and has not been confirmed in a hardware-accelerated browser.

## P1

### UX-01 · Portfolio identity and work links are below the short-phone fold

- **Page and test** — Portfolio, 320×568 light screenshot, same layout measured in dark. The contact action was also below the initial viewport at 375×667 and 390×844. Desktop showed the identity and actions together.
- **Reproduce** — Open the page at the top on a short phone. Read the first screen without scrolling.
- **Observed** — The breadcrumb and portrait dominate. At 320×568 the name starts at y≈561 and is clipped by the viewport edge. Discuss a project starts at y≈960, and View selected work at y≈1016.
- **Impact** — Someone checking who Khizar is or looking for evidence has to scroll to learn both. The selected-work ordering further down already does its job.
- **Minimum improvement** — Give the name, role and one selected-work entry point priority in the existing mobile hero. Keep the portrait and evidence content.

### UX-02 · Retry Storm explains the experiment before it exposes the experiment

- **Page and test** — Retry Storm, 320×568 light and dark layout, with screenshot and live keyboard interaction in light. Also measured at 375×667 and 390×844.
- **Reproduce** — Open the tool at the top. Try to compare immediate retries with bounded jitter without first scrolling.
- **Observed** — Breadcrumbs, family and maturity, description, tags and the introductory message come first. At 320×568 Current starts at y≈606 and Safer at y≈658. The result is farther below. At 390×844 the presets are reachable on screen sooner. Once reached, the keyboard-operated preset changed ~4,216 attempts and recovery risk to ~4,034 attempts and low pressure for the same 3,360 original requests.
- **Impact** — The first short screen reads like a project description. The action that demonstrates the lesson is out of sight.
- **Minimum improvement** — Reduce the space and priority of supporting labels on narrow screens, and expose the first two existing scenarios beside the brief lesson. Preserve the chart, model and detailed explanations.

### UX-03 · Gallery search and subjects start below the initial browsing experience

- **Page and test** — Gallery, 1440×900 and all three phone sizes in both themes.
- **Reproduce** — Open Artworks. Look for a way to narrow the 170 works to a subject.
- **Observed** — The search begins at about y≈1,275 on a 320×568 phone, y≈1,221 at 375×667 and y≈1,229 at 390×844. It is also below the desktop fold at about y≈995. The gallery controls work after scrolling to them.
- **Impact** — Visitors looking for a subject or a known piece first pass the introduction and visual previews. The finder is useful but difficult to discover early.
- **Minimum improvement** — Add a descriptive jump from the existing hero to the gallery's existing search and subjects, or move the single finder earlier. Keep the artwork presentation and filter state.

## P2

### UX-04 · Homepage discovery starts just below the smallest first screen

- **Page and test** — Homepage, 320×568 in light and dark.
- **Reproduce** — Open at the top with no interaction.
- **Observed** — The first discovery button spans approximately y≈548–592. The viewport shows only its upper edge. View Portfolio follows at y≈604–648. The header menu remains available.
- **Impact** — Visitors can understand the premise but may miss the intended first action on a short phone.
- **Minimum improvement** — Trim narrow-screen hero spacing enough to show the complete first CTA. At 375 and 390 both existing buttons fit.

### UX-05 · Toolbox heading and counts take precedence over the finder

- **Page and test** — Toolooo hub, 320×568 and 375×667, both themes. Desktop and 390×844 also sampled.
- **Reproduce** — Open Toolbox and try to search immediately for “retry storm.”
- **Observed** — The search field is about y≈659–703 at 320×568 and y≈617–661 at 375×667. It precedes the results and works when reached. The initial page promotes the introductory heading and count blocks ahead of the finder.
- **Impact** — Returning visitors who know the task spend their first interaction scrolling or opening keyboard navigation.
- **Minimum improvement** — Reduce the space used by hub statistics on short phones or bring the single search field into immediate reach.

## WHAT ALREADY WORKS

- The homepage names three different activities, and the individual hub pages give them separate purposes. The smallest screen issue is CTA placement.
- At 390×844, Enter opened the header menu, Tab reached the Home link with a visible outline and Escape returned focus to the menu button.
- Toolooo's empty search provides recovery. The checked category routes and Infooo's Life & Human filter give meaningful destinations.
- Retry Storm's result states an understandable outcome, explains the extra load and gives a next action tied to dependency capacity. Supporting assumptions distinguish the 24-second model from a production load test. The small-screen chart is a named, keyboard-scrollable region. A safe result copied twice with visible feedback.
- API Payload Doctor is the practical tool sample because JSON shape problems recur in integration work, the example is usable immediately, and the diagnosis points to a concrete edit. Editing kept the old finding readable while marking it outdated. Restoring identical JSON restored current status. Rerunning updated the diagnosis, and the outdated view offered no Copy result action in the tested path. Next-action labels explained their purpose.
- In the App Deployment Journey reduced-motion sample, keyboard Start reached the completed state and keyboard opening and closing Explore more retained it. Replay remained available afterward.
- The Artooo sample kept Tab within the modal, restored focus on Escape and retained the Nature filter on browser Back. At 390×844, the 2160×1215 image decoded in both themes with `object-fit: contain`. The Sea tag measured 5.92:1 in light and 7.07:1 in dark using its rendered foreground and the translucent tag fill composited over the card. The 1st Day At Sea first-person text described visible details and related work explained its shared tags. This was a judgment of the sample copy, not a claim about authorship or the entire collection.
- Selected portfolio work precedes the skills list. Live work links and contribution labels help readers distinguish an artifact from a role claim. Discuss a project targets the contact page.
- The contact choices were 44 px tall in the sample. The Technical Clarity disclosure exposed the $99 price, fit check and written plan, with an explicit sensitive-data warning. Contact destinations were inspected without sending a message or entering an external share flow.

## SCREENSHOTS / EVIDENCE

Screenshots and raw browser observations were saved outside the repository to keep the deliverable to one Markdown file. Paths below refer to this machine.

- [Portfolio at 320×568, light](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/portfolio-top-320-light.png)
- [Retry Storm at 320×568, light](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/retry-top-320-light.png)
- [Homepage at 320×568, light](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/home-320-light.png) and [dark](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/home-320-dark.png)
- [Artwork modal at 390×844, light](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/art-decoded-390-light.png) and [dark](file:///C:/Users/khizar.imtiaz/AppData/Local/Temp/khizooology-browser-test-331815e63767482da06d9b7112d05a72/phase1-independent/art-decoded-390-dark.png)

## VERIFICATION GAPS

- **Human Atlas** — The iframe and guide launcher rendered. The software-rendered Chromium session still showed the anatomy loading state after 45 seconds in initial desktop attempts and after 90 seconds in a separate 320×568 attempt. Guide controls, search, layers, selection, relationship cards, camera behavior and theme switching with a selected structure could not be certified. The page exposes the dataset source and licensing disclosures. This was not a medical-accuracy review.
- The initial viewport/theme matrix is broader than the completed interaction runs. Some scripted interactions timed out or used locators that did not match the rendered control. Only confirmed outcomes are listed as working, and those timeouts are not logged as product defects.
- Recent Tools did not appear after a single detail-page visit in a fresh anonymous context. Coverage did not establish how it behaves after an explicit tool action, or how the full recommendation ordering changes with history.
- Keyboard, focus and control dimensions were sampled. No screen reader, physical touch device, full contrast audit, cross-browser matrix, native share flow or real contact delivery was tested.

## RELEASE SIGNAL

`P1 UX DEFECTS REQUIRE REVIEW`
