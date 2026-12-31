export const CONTACT = {
  whatsapp: 'https://wa.me/923007683396',
  linkedin: 'https://www.linkedin.com/in/khizar-imtiaz',
  email: 'khizar.imtiaz@gmail.com',
};

const brandHandle = '@khizooology';

// Only confirmed organization profiles belong in Organization.sameAs.
export const BRAND_SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/khizooology' },
  { label: 'Threads', href: 'https://www.threads.com/@khizooology' },
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61597866791164' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/khizooology' },
  { label: 'X', href: `https://x.com/${brandHandle.slice(1)}` },
  { label: 'Pinterest', href: 'https://www.pinterest.com/khizooology' },
  { label: 'CodePen', href: 'https://codepen.io/khizooology' },
  { label: 'Medium', href: 'https://medium.com/@khizar.imtiaz' },
] as const;

// Recheck the scheduled Awesome Indie badge on 5 May 2027.
export const LISTINGS = [
  {
    href: 'https://www.foundrlist.com/product/khizooology?utm_source=badge&utm_medium=embed',
    label: 'Featured on FoundrList',
    badge: { src: 'https://www.foundrlist.com/api/badge/khizooology', width: 150, height: 48 },
  },
  {
    href: 'https://www.saashub.com/khizooology-toolooo?utm_source=badge&utm_campaign=badge&utm_content=khizooology-toolooo&badge_variant=color&badge_kind=approved',
    label: 'Khizooology Toolooo approved on SaaSHub',
    badge: { src: '/images/badges/saashub-approved.png', width: 150, height: 50 },
  },
  {
    href: 'https://awesomeindie.com/product/khizooology?ref=badge',
    label: 'Khizooology — Launching soon on Awesome Indie.',
    badge: { src: '/images/badges/awesome-indie-launching-soon-light.svg', width: 184, height: 54 },
  },
  {
    href: 'https://devhunt.org/tool/retry-storm-simulator-toolooo',
    label: 'Retry Storm Simulator on DevHunt',
  },
];

export const SITE = {
  name: 'Khizooology',
  title: 'Khizooology — Art meets Code | Visual Tools & Original Art',
  description:
    'Explore original artworks by khizooo and free visual browser tools built by Khizar Imtiaz inside the monster-powered Khizooology universe.',
  domain: 'khizooology.com',
  author: 'Khizar Imtiaz',
  artistName: 'khizooo',
  brandHandle,
  authorHandle: '@khizaroo',
  tagline: 'Art meets Code.',
  subTagline: 'A monster-powered creative knowledge universe.',
  ogImage: '/images/site/khizooology-social.png',
  ogImageAlt: 'Khizooology — Art meets Code. Original art and visual browser tools by khizooo.',
  twitterCard: 'summary_large_image' as const,
  themeColor: '#f82d48',
  sameAs: [
    'https://github.com/KhizaroOo',
    CONTACT.linkedin,
    'https://www.instagram.com/khizooo_art',
  ],
};
