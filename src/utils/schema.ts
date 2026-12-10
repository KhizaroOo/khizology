import { SITE } from '../data/site';
import {
  absoluteUrl,
  breadcrumbSchema,
  organizationId,
  organizationReference,
  pageId,
  personId,
  personReference,
  siteUrl,
  websiteId,
  websiteReference,
  type BreadcrumbItem,
  type SeoUrlContext,
} from './seo';

export function personSchema(context: SeoUrlContext) {
  return {
    '@type': 'Person',
    '@id': personId(context),
    name: SITE.author,
    alternateName: SITE.artistName,
    url: absoluteUrl('/my-portfolio', context),
    sameAs: SITE.sameAs,
  };
}

/**
 * SITE.sameAs holds Khizar's personal profiles, so it belongs on the Person
 * entity alone. No sameAs is claimed here: adding one would assert that those
 * accounts represent Khizooology itself. Add it only if a profile is genuinely
 * the organization's own.
 */
export function organizationSchema(context: SeoUrlContext) {
  return {
    '@type': 'Organization',
    '@id': organizationId(context),
    name: SITE.name,
    url: siteUrl(context),
    description: SITE.description,
    logo: absoluteUrl(SITE.ogImage, context),
    founder: personReference(context),
  };
}

export function websiteSchema(context: SeoUrlContext) {
  return {
    '@type': 'WebSite',
    '@id': websiteId(context),
    url: siteUrl(context),
    name: SITE.name,
    description: SITE.description,
    creator: personReference(context),
  };
}

interface WorldSchemaInput {
  slug: string;
  title: string;
  description: string;
}

/**
 * Infooo worlds previously emitted a bare WebApplication plus breadcrumbs, with
 * no WebPage, author or publisher. Routing them through the shared page graph
 * gives every world the same entity relationships a tool page already has.
 */
export function worldSchema(world: WorldSchemaInput, context: SeoUrlContext) {
  const path = `/infooo/${world.slug}`;
  return pageSchema({
    type: 'WebPage',
    path,
    name: world.title,
    description: world.description,
    extra: {
      mainEntity: {
        '@type': 'WebApplication',
        '@id': `${absoluteUrl(path, context)}#application`,
        name: world.title,
        description: world.description,
        url: absoluteUrl(path, context),
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'Any',
        isAccessibleForFree: true,
      },
    },
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Infooo', path: '/infooo' },
      { name: world.title, path },
    ],
  }, context);
}

interface PageSchemaInput {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ProfilePage';
  path: string;
  name: string;
  description: string;
  breadcrumbs?: BreadcrumbItem[];
  aboutCreator?: boolean;
  primaryImage?: string;
  extra?: Record<string, unknown>;
}

export function pageSchema(input: PageSchemaInput, context: SeoUrlContext) {
  const page: Record<string, unknown> = {
    '@type': input.type || 'WebPage',
    '@id': pageId(input.path, context),
    url: absoluteUrl(input.path, context),
    name: input.name,
    description: input.description,
    isPartOf: websiteReference(context),
    author: personReference(context),
    publisher: organizationReference(context),
    ...(input.aboutCreator ? { about: personReference(context) } : {}),
    ...(input.primaryImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: absoluteUrl(input.primaryImage, context) } } : {}),
    ...input.extra,
  };

  // Define the entities this page references, so every @id resolves on the
  // page that uses it rather than only on the homepage. isPartOf points at the
  // WebSite node, so that node has to be defined here too.
  const graph: Record<string, unknown>[] = [
    page,
    websiteSchema(context),
    personSchema(context),
    organizationSchema(context),
  ];
  if (input.breadcrumbs?.length) {
    const breadcrumb: Record<string, unknown> = breadcrumbSchema(input.breadcrumbs, context);
    const breadcrumbId = `${absoluteUrl(input.path, context)}#breadcrumb`;
    breadcrumb['@id'] = breadcrumbId;
    page.breadcrumb = { '@id': breadcrumbId };
    graph.push(breadcrumb);
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
