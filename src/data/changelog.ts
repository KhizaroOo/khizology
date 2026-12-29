export interface Release {
  /** Release day in Pakistan time (YYYY-MM-DD). Leave empty until the release is live: undated entries are not published. */
  date: string;
  title: string;
  changes: string[];
  links?: { label: string; path: string }[];
}

/** Newest first. Record only changes a visitor can see. */
export const releases: Release[] = [
  {
    date: '2026-12-30',
    title: 'Slope, tax and aircon calculators do more',
    changes: [
      'Slope Calculator works back from a known rise, run or slope length, shows the ratio, and has a conversion table for percent, degrees and 1 in N.',
      'Canada Sales Tax Calculator shows a rate table for every province and territory.',
      'BTU & AC Size Calculator shows kilowatts and an aircon size chart by room area.',
      'Slope, triangle, molarity, shipping volume and carbon footprint calculators always show the inputs a chosen method needs.',
      'Artwork pages load a screen-size picture first. Fullscreen still opens the original.',
    ],
    links: [
      { label: 'Slope Calculator', path: '/toolbox/slope-calculator' },
      { label: 'Canada Sales Tax Calculator', path: '/toolbox/canada-sales-tax-calculator' },
      { label: 'BTU & AC Size Calculator', path: '/toolbox/btu-ac-size-calculator' },
    ],
  },
  {
    date: '2026-12-29',
    title: 'Printooo and The Silent Summit',
    changes: [
      'Printooo offers 100 printable templates, print calibration and PDF packs you can create in your browser.',
      'The Silent Summit joins the Artooo gallery with its own page.',
    ],
    links: [
      { label: 'Printooo', path: '/print' },
      { label: 'The Silent Summit', path: '/artworks/the-silent-summit' },
    ],
  },
  {
    date: '2026-12-28',
    title: 'Smoother artwork viewer',
    changes: ['The artwork viewer keeps your place in the gallery when you close a picture.'],
    links: [{ label: 'Artooo gallery', path: '/artworks' }],
  },
  {
    date: '2026-12-25',
    title: 'Ten artworks get their own pages',
    changes: ['Ten drawings now have a page with the artist’s notes, a fullscreen view and a link you can share.'],
    links: [
      { label: 'Portal to the Past', path: '/artworks/portal-to-the-past' },
      { label: 'Whale Trip', path: '/artworks/whale-trip' },
    ],
  },
  {
    date: '2026-12-21',
    title: 'Toolooo reaches 200 tools and 100 calculators',
    changes: [
      'Twenty calculators added, including subnet, fraction, triangle, number base, UK stamp duty, standard deviation, volume, slope, time zone and tip.',
    ],
    links: [
      { label: 'Subnet Calculator', path: '/toolbox/subnet-calculator' },
      { label: 'Volume Calculator', path: '/toolbox/volume-calculator' },
      { label: 'Time Zone Converter', path: '/toolbox/time-zone-converter-calculator' },
    ],
  },
  {
    date: '2026-12-20',
    title: 'Forty more calculators',
    changes: [
      'Work and money: time card, business days, budget, mortgage affordability, APR, rental yield and salary increase.',
      'Everyday and study: date, time, percentage, grade, GPA, running pace, sample size and cups to grams.',
      'Building and engineering: voltage drop, Ohm’s law, watts to amps, grout, asphalt and freight class.',
    ],
    links: [
      { label: 'Time Card Calculator', path: '/toolbox/time-card-calculator' },
      { label: 'Percentage Calculator', path: '/toolbox/percentage-calculator' },
      { label: 'Asphalt Calculator', path: '/toolbox/asphalt-calculator' },
    ],
  },
  {
    date: '2026-12-18',
    title: 'Thirty new calculators',
    changes: [
      'Materials: board foot, brick and block, wallpaper, rebar, fence, paver patio, decking and insulation.',
      'Money: profit margin and markup, Canada sales tax, compound interest, loan comparison, debt payoff, mortgage payment and rent vs buy.',
      'Energy and travel: BTU and AC size, EV charging cost, fuel cost and heat pump running cost.',
    ],
    links: [
      { label: 'Profit Margin & Markup Calculator', path: '/toolbox/profit-margin-markup-calculator' },
      { label: 'Loan Comparison Calculator', path: '/toolbox/loan-comparison-calculator' },
      { label: 'Brick & Block Calculator', path: '/toolbox/brick-block-calculator' },
    ],
  },
  {
    date: '2026-12-10',
    title: 'The first calculators',
    changes: ['Ten calculators open in the Toolooo toolbox: concrete, roofing, square footage, UK VAT, paint, solar savings, cubic yards, drywall, electricity cost and tile.'],
    links: [
      { label: 'Concrete Calculator', path: '/toolbox/concrete-calculator' },
      { label: 'Tile Calculator', path: '/toolbox/tile-calculator' },
    ],
  },
];

export const publishedReleases = releases.filter(release => release.date);
