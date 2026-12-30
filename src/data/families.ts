import { monsters } from './monsters';

import type { FamilyId } from './familyIds';
export type { FamilyId } from './familyIds';

export interface Family {
  id: FamilyId;
  name: string;
  icon: string;
  question: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howToUse: string;
  color: string;
  /** A 1200×630 social card for the family page and its tools; omit to use the site card. */
  socialImage?: { src: string; alt: string };
}

// The original five families share the Toolooo accent.
const TOOLOOO_COLOR = monsters.find((m) => m.id === 'toolooo')!.color;

export const families: Family[] = [
  {
    id: 'check',
    name: 'Check',
    icon: '🩺',
    question: "What's wrong? Is this okay?",
    description: 'Diagnose a payload, a file, a config — find out what\'s broken before it breaks you.',
    seoTitle: 'Check Tools | Toolooo',
    seoDescription: 'Inspect API payloads, JWT timing, CORS rules, print readiness, schemas, and environment configs with visual browser-only diagnostic tools.',
    intro: 'Check tools turn unclear symptoms into a reviewable list of findings. They focus on the structure, timing, headers, dimensions, or configuration you provide so you can see what deserves attention before debugging the wider system.',
    howToUse: 'Start with a real but safely handled sample, review every finding in context, and confirm important issues against the authoritative server, schema, printer, or deployment. These tools diagnose; they do not silently change your data.',
    color: TOOLOOO_COLOR,
  },
  {
    id: 'simulate',
    name: 'Simulate',
    icon: '🧪',
    question: 'What happens if I change this?',
    description: 'Watch the consequence play out — traffic, load, latency, risk — before it happens for real.',
    seoTitle: 'Simulate Tools | Toolooo',
    seoDescription: 'Explore retries, queues, caching, latency, capacity, webhooks, responsive content, and other system behavior through interactive visual simulators.',
    intro: 'Simulate tools make cause and effect visible. Change one assumption at a time and watch traffic, queues, latency, capacity, cost, or layout respond without touching a production system.',
    howToUse: 'Begin with the closest preset or a known baseline, change one control, and compare the shape of the result. Treat the model as a way to understand direction and tradeoffs rather than as an exact forecast of a real system.',
    color: TOOLOOO_COLOR,
  },
  {
    id: 'decide',
    name: 'Decide',
    icon: '⚖️',
    question: 'Which option makes more sense?',
    description: 'Weigh real tradeoffs against your own priorities — transparent scoring, not absolute verdicts.',
    seoTitle: 'Decide Tools | Toolooo',
    seoDescription: 'Compare databases, architectures, technology stacks, build-versus-buy choices, and project pricing against the priorities you select.',
    intro: 'Decide tools expose the tradeoffs behind a choice. They combine your priorities with visible scoring or cost assumptions so the recommendation can be questioned instead of accepted as a black box.',
    howToUse: 'Set priorities that match the current project, inspect why each option gained or lost points, and test how the result changes when a priority moves. The leading option is a fit for those inputs, not a universal winner.',
    color: TOOLOOO_COLOR,
  },
  {
    id: 'plan',
    name: 'Plan',
    icon: '📐',
    question: 'How should I arrange/build/size this?',
    description: 'Work out the layout, the fit, the sizing — visually, before you commit to it.',
    seoTitle: 'Plan Tools | Toolooo',
    seoDescription: 'Plan frames, paper layouts, pagination, timeouts, project quotes, roadmaps, campaigns, and other practical constraints with visual tools.',
    intro: 'Plan tools turn dimensions, timing, scope, and dependencies into a layout you can inspect. They help surface collisions and fit problems while changes are still cheap.',
    howToUse: 'Enter the constraints you know, review the proposed fit or risk, and keep enough margin for the constraints the model cannot see. Verify the final plan against vendor specifications, project agreements, or system limits.',
    color: TOOLOOO_COLOR,
  },
  {
    id: 'create',
    name: 'Create',
    icon: '🛠️',
    question: 'Make something useful for me.',
    description: 'Generate a real, downloadable asset — grids, guides, exports — built right in your browser.',
    seoTitle: 'Create Tools | Toolooo',
    seoDescription: 'Create drawing grids, crop guides, bleed and safe-area layouts, value studies, and perspective grids locally in your browser.',
    intro: 'Create tools produce practical visual guides from your image or dimensions. The source stays in the browser while you adjust the result and, where supported, export a usable asset.',
    howToUse: 'Choose or upload the source, match the settings to the destination, and inspect the preview before exporting. Recheck dimensions, color, crop, and compatibility in the final art or print workflow.',
    color: TOOLOOO_COLOR,
  },
  {
    id: 'calculators',
    name: 'Calculators',
    icon: '🧮',
    question: 'What do my numbers add up to?',
    description: 'Enter your figures to calculate a result and see how it was worked out.',
    seoTitle: 'Money, Business, Home & Travel Calculators | Toolooo',
    seoDescription: 'Compare mortgages, vehicle costs, ad returns, stock orders, building materials and energy use. Check the assumptions and copy your estimates in your browser.',
    intro: 'Plan a project, compare financial scenarios or check shifts, deadlines, electronics and shipping costs. Each calculator shows its formula and assumptions. Switch between US and metric measurements where relevant. Your numbers stay in your browser.',
    howToUse: 'Check the units, enter your values, and read the result alongside the formula. If a value is uncertain, try another estimate to see how much it matters.',
    color: '#4D86B5',
    socialImage: {
      src: '/images/site/calculators-social.png',
      alt: 'Toolooo calculators for concrete, roofing, paint, drywall, tile, gravel, room area, UK VAT, electricity and solar, beside a calculator showing 12 ft × 10 ft × 4 in = 1.48 cubic yards',
    },
  },
];

export const getFamilyById = (id: string): Family | undefined =>
  families.find((f) => f.id === id);
