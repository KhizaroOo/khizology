// Only public product metadata crosses this boundary. Never pass input values here.
import { familyIds } from '../data/familyIds';

export type Consent = 'accepted' | 'declined';
const consentKey = 'khizooology-analytics-consent';
const measurementId = (import.meta.env.PUBLIC_GA_MEASUREMENT_ID || '').trim();
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined };
let choice: Consent | null = null;
let initialized = false;
let loaded = false;
let started = false;
let listenersAttached = false;
let earningObserver: IntersectionObserver | null = null;
let earningViewed = false;
const infoooOnce = new Set<string>();
const earningExperimentId = 'technical-clarity-review-001';


function localPreview() {
  if (import.meta.env.DEV || typeof window === 'undefined') return true;
  return ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(new URL(window.location.href).hostname);
}

export function configured() { return /^G-[A-Z0-9]{6,20}$/.test(measurementId); }
export function consent(): Consent | null {
  if (typeof window === 'undefined') return null;
  if (!initialized) {
    initialized = true;
    try {
      const saved = localStorage.getItem(consentKey);
      if (saved === 'accepted' || saved === 'declined') choice = saved;
    } catch { /* Use this page's in-memory choice if storage is unavailable. */ }
  }
  return choice;
}
// Only known public referral hosts; never forward private hosts, paths or URL state.
const publicReferralHosts = new Set(['google.com', 'google.co.uk', 'google.com.pk', 'bing.com', 'duckduckgo.com', 'search.yahoo.com', 'github.com', 'linkedin.com', 'news.ycombinator.com', 'dev.to', 'peerlist.io', 'producthunt.com', 'alternativeto.net', 'indiehackers.com', 'uneed.best', 'medium.com', 'hashnode.com', 'threads.net', 'tiktok.com', 'discord.com', 'discordapp.com', 'm.facebook.com', 'l.facebook.com', 'lm.facebook.com', 'l.instagram.com', 'reddit.com', 'youtube.com', 'facebook.com', 'instagram.com', 'pinterest.com', 'x.com', 't.co', 'chatgpt.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com', 'copilot.com', 'foundrlist.com', 'toools.design', 'saashub.com', 'devhunt.org', 'nicklaunches.com', 'peerpush.com', 'awesomeindie.com', 'startupranking.com', 'sideprojectors.com', 'launchingnext.com', 'openhunts.com', 'launchboard.dev', 'twelve.tools', 'console.dev', 'javascriptweekly.com', 'frontendfoc.us', 'json-schema.org']);
function safeReferrer() {
  try {
    const referrer = new URL(document.referrer);
    return ['https:', 'http:'].includes(referrer.protocol) && !referrer.username && !referrer.password && !referrer.port && publicReferralHosts.has(referrer.hostname.replace(/^www\./, '')) ? `${referrer.protocol}//${referrer.hostname}/` : '';
  } catch { return ''; }
}
function pageMetadata() {
  // The server-generated canonical is fixed, never location.href or user URL state.
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
  const page = new URL(canonical || 'https://khizooology.com/');
  return { page_location: `https://khizooology.com${page.pathname}`, page_referrer: safeReferrer(), page_title: document.title };
}
function campaignMetadata() {
  const query = new URL(window.location.href).searchParams;
  const entries = ['utm_source', 'utm_medium', 'utm_campaign'].map(name => query.getAll(name));
  if (entries.some(values => values.length !== 1)) return {};
  const [campaign_source, campaign_medium, campaign_name] = entries.map(([value]) => value.trim().toLowerCase());
  const publicId = /^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)*$/;
  const privatePrefix = /^(?:https?|gh[pousr]|github_pat|sk|pk|xox[baprs]|bearer|secret|password|token|apikey|api_key)[-_]/;
  if (![campaign_source, campaign_medium, campaign_name].every(value =>
    value.length <= 64 && !privatePrefix.test(value) && publicId.test(value))) return {};
  return { campaign_source, campaign_medium, campaign_name };
}
function command(...args: unknown[]) {
  const w = window as unknown as AnalyticsWindow;
  if (typeof w.gtag !== 'function') return false;
  w.gtag(...args);
  return true;
}
export function loadAnalytics() {
  if (!configured() || localPreview() || consent() !== 'accepted' || loaded) return;
  loaded = true;
  const w = window as unknown as AnalyticsWindow;
  w[`ga-disable-${measurementId}`] = false;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () { w.dataLayer!.push(arguments); };
  command('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  command('consent', 'update', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  command('js', new Date());
  command('config', measurementId, { ...pageMetadata(), ...campaignMetadata(), send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: 'none', cookie_flags: 'SameSite=Lax;Secure' });
  command('event', 'page_view', pageMetadata());
  const script = document.createElement('script');
  script.id = 'khizooology-ga';
  script.async = true;
  script.referrerPolicy = 'no-referrer';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  script.onerror = () => { w[`ga-disable-${measurementId}`] = true; w.dataLayer = []; stopEarningOfferObservation(); };
  document.head.appendChild(script);
  observeEarningOffers();
}
export function setConsent(value: Consent) {
  const wasLoaded = loaded;
  choice = value;
  initialized = true;
  try { localStorage.setItem(consentKey, value); } catch { /* Keep in memory. */ }
  if (value === 'accepted') loadAnalytics();
  else if (typeof window !== 'undefined') {
    stopEarningOfferObservation();
    const w = window as unknown as AnalyticsWindow;
    w[`ga-disable-${measurementId}`] = true;
    w.dataLayer = [];
    document.getElementById('khizooology-ga')?.remove();
    // Disable first, then reload to remove Google's already-executed code and timers.
    try { for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.startsWith('_ga_')) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
    }
    } catch { /* Cookie access can be blocked; disabling and reload still apply. */ }
    if (wasLoaded) window.location.reload();
  }
  document.dispatchEvent(new Event('analytics-consent-change'));
}
function emit(name: string, params: Record<string, string | number>) {
  if (!configured() || consent() !== 'accepted' || !loaded || (window as unknown as AnalyticsWindow)[`ga-disable-${measurementId}`]) return;
  return command('event', name, { ...pageMetadata(), ...params });
}
// The Printooo editor supplies its registry so other pages never load the print model.
export function printAnalytics(templates: readonly { id: string }[]) {
  const ids = new Set(templates.map(t => t.id));
  return {
    exported(template_id: string, export_kind: 'pdf' | 'print', dated: boolean) {
      if (template_id === 'pack' ? export_kind !== 'pdf' : !ids.has(template_id)) return;
      if (!['pdf', 'print'].includes(export_kind) || typeof dated !== 'boolean') return;
      emit('print_export', { template_id, export_kind, dated: dated ? 'yes' : 'no' });
    },
    nextWeek() {
      emit('print_next_week', { template_id: 'weekly-planner' });
    },
  };
}

// Read only static offer/canonical metadata, never tool controls or link contents.
function earningSurface(offer: Element | null) {
  const surface = (offer as HTMLElement | null)?.dataset.earningSurface;
  if (!surface) return null;
  const parts = new URL(pageMetadata().page_location).pathname.split('/').filter(Boolean);
  const expected = parts.length === 1 && ['toolbox', 'drop-a-vibe'].includes(parts[0]) ? parts[0]
    : parts.length === 2 && parts[0] === 'toolbox' && toolMetadata()?.tool_slug === parts[1] ? parts[1] : null;
  return surface === expected ? surface : null;
}
function stopEarningOfferObservation() { earningObserver?.disconnect(); earningObserver = null; }
function observeEarningOffers() {
  if (earningViewed || earningObserver || !configured() || !loaded || localPreview() || consent() !== 'accepted' || typeof IntersectionObserver === 'undefined') return;
  const offers = [...document.querySelectorAll('[data-earning-offer]')];
  if (!offers.length) return;
  earningObserver = new IntersectionObserver((entries, observer) => {
    if (earningObserver !== observer || document.visibilityState === 'hidden' || consent() !== 'accepted' || (window as unknown as AnalyticsWindow)[`ga-disable-${measurementId}`]) return;
    for (const entry of entries) {
      const surface = earningSurface(entry.target);
      if (!entry.isIntersecting || entry.intersectionRatio < 0.5 || !surface) continue;
      if (emit('earning_offer_view', { experiment_id: earningExperimentId, surface })) {
        earningViewed = true;
        stopEarningOfferObservation();
        break;
      }
    }
  }, { threshold: 0.5 });
  offers.forEach(offer => earningObserver!.observe(offer));
}
function toolMetadata() {
  const node = document.querySelector<HTMLElement>('[data-tool-slug]');
  if (!node || !/^[a-z0-9-]+$/.test(node.dataset.toolSlug || '')) return null;
  const family = node.dataset.toolFamily || '';
  if (!familyIds.some(id => id === family)) return null;
  return { tool_slug: node.dataset.toolSlug!, tool_family: family, feature_level: Number(node.dataset.featureLevel) || 2 };
}
function sourceMetadata() {
  const path = new URL(pageMetadata().page_location).pathname.split('/').filter(Boolean);
  const module = ({ toolbox: 'toolooo', artworks: 'artooo', infooo: 'infooo', games: 'gameooo' } as Record<string, string>)[path[0]] || 'site';
  return { source_slug: path.at(-1) || 'home', source_module: module };
}
export function trackToolStart() {
  const metadata = toolMetadata();
  if (started || !metadata || consent() !== 'accepted' || !configured()) return;
  if (emit('tool_start', metadata)) started = true;
}
export function trackArtworkView(slug: string) {
  // Match a public SSR artwork record, never search text or an uploaded filename.
  if ([...document.querySelectorAll<HTMLElement>('[data-artwork-slug]')].some(node => node.dataset.artworkSlug === slug)) emit('artwork_view', { artwork_slug: slug });
}
export function trackToolExport(exportType: 'svg' | 'png' | 'json' | 'csv' | 'md' | 'txt') {
  const metadata = toolMetadata();
  if (metadata && ['svg', 'png', 'json', 'csv', 'md', 'txt'].includes(exportType)) emit('tool_export', { ...metadata, export_type: exportType });
}
export function trackToolResult(calculatorSlug?: string) {
  const metadata = toolMetadata();
  if (!metadata) return;
  if (calculatorSlug !== undefined) {
    if (metadata.tool_family !== 'calculators' || !/^[a-z0-9-]+-calculator$/.test(calculatorSlug)) return;
    metadata.tool_slug = calculatorSlug;
  }
  return emit('result_generated', metadata);
}
type SharedFeatureMetadata = { monster: 'toolooo' | 'artooo' | 'infooo'; content_type: 'tool' | 'artwork' | 'infooo_world'; slug: string; action: string };
function validSharedMetadata(metadata: SharedFeatureMetadata) {
  return ['toolooo', 'artooo', 'infooo'].includes(metadata.monster) && ['tool', 'artwork', 'infooo_world'].includes(metadata.content_type) && /^[a-z0-9-]+$/.test(metadata.slug) && ['copy_result', 'copy_link', 'result_share_options_opened', 'share_options_opened', 'open'].includes(metadata.action);
}
export function trackShareAction(metadata: SharedFeatureMetadata) {
  if (!validSharedMetadata(metadata)) return;
  const name = metadata.action === 'copy_result' ? 'result_copied' : 'share_action';
  emit(name, { monster: metadata.monster, content_type: metadata.content_type, slug: metadata.slug, action: metadata.action, ...sourceMetadata() });
}
export function trackRelatedContentClick(metadata: Omit<SharedFeatureMetadata, 'action'>, artworkSource?: string, next = false) {
  if (!validSharedMetadata({ ...metadata, action: 'open' })) return;
  const source = sourceMetadata();
  if (artworkSource && [...document.querySelectorAll<HTMLElement>('[data-artwork-slug]')].some(node => node.dataset.artworkSlug === artworkSource)) source.source_slug = artworkSource;
  emit(next ? 'try_next_click' : metadata.monster === 'artooo' ? 'related_art_click' : 'related_tool_click', { ...source, destination_slug: metadata.slug, destination_module: metadata.monster, content_type: metadata.content_type, ...(toolMetadata() || {}) });
}
function validToolId(value: string) { return /^[a-z0-9-]+$/.test(value); }
function trackToolLv3(event: 'tool_favorite' | 'tool_unfavorite' | 'tool_scenario_select' | 'tool_next_move' | 'tool_chain_next', toolId: string, extra: Record<string, string> = {}) {
  if (validToolId(toolId) && Object.values(extra).every((value) => /^[a-z0-9-]+$/.test(value))) emit(event, { tool_id: toolId, ...extra });
}
export function trackToolFavorite(toolId: string, favorite: boolean) { trackToolLv3(favorite ? 'tool_favorite' : 'tool_unfavorite', toolId); }
export function trackToolScenarioSelect(toolId: string, scenarioId: string) { trackToolLv3('tool_scenario_select', toolId, { scenario_id: scenarioId }); }
export function trackToolNextMove(toolId: string, targetToolId: string) {
  if (validToolId(toolId) && validToolId(targetToolId)) emit('try_next_click', { ...sourceMetadata(), source_slug: toolId, destination_slug: targetToolId, destination_module: 'toolooo', ...(toolMetadata() || {}) });
}
export function trackToolChainAction(event: 'tool_chain_next', toolId: string, chainId: string, targetToolId?: string) { trackToolLv3(event, toolId, { chain_id: chainId, ...(targetToolId ? { target_tool_id: targetToolId } : {}) }); }
export function trackContractDriftRun() {
  emit('contract_drift_run', { tool_id: 'api-payload-doctor' });
}

type InfoooAnalyticsMetadata = { world_slug: string; entity_id?: string; guide_id?: string };
function validInfoooMetadata(metadata: InfoooAnalyticsMetadata) {
  return /^[a-z0-9-]+$/.test(metadata.world_slug) && (!metadata.entity_id || /^[a-z0-9-]+$/.test(metadata.entity_id)) && (!metadata.guide_id || /^[a-z0-9-]+$/.test(metadata.guide_id));
}
// Infooo events carry only public world metadata. Never pass search text, viewer state, or personal information.
function emitInfoooOnce(name: string, world_slug: string, guide_id?: string) {
  if (!validInfoooMetadata({ world_slug, guide_id }) || guide_id === '') return;
  const key = JSON.stringify([name, world_slug, guide_id]);
  if (infoooOnce.has(key)) return;
  if (emit(name, guide_id === undefined ? { world_slug } : { world_slug, guide_id })) infoooOnce.add(key);
}
export function trackInfoooWorldStart(world_slug: string) { emitInfoooOnce('infooo_world_start', world_slug); }
export function trackInfoooEntityView(world_slug: string, entity_id: string) { if (validInfoooMetadata({ world_slug, entity_id })) emit('infooo_entity_view', { world_slug, entity_id }); }
export function trackInfoooGuideStart(world_slug: string, guide_id: string) { emitInfoooOnce('infooo_guide_start', world_slug, guide_id); }
export function trackInfoooGuideComplete(world_slug: string, guide_id: string) { emitInfoooOnce('infooo_guide_complete', world_slug, guide_id); }
export function trackAtlasViewerMessage(event: MessageEvent, viewer: Window | null) {
  if (!viewer || event.source !== viewer || event.origin !== window.location.origin) return;
  switch (event.data) {
    case 'khizooology:atlas:interact':
      trackInfoooWorldStart('human-atlas');
      break;
    case 'khizooology:atlas:guide-start':
      trackInfoooWorldStart('human-atlas');
      trackInfoooGuideStart('human-atlas', 'follow-the-blood');
      break;
    case 'khizooology:atlas:guide-complete':
      trackInfoooGuideComplete('human-atlas', 'follow-the-blood');
      break;
  }
}
export function trackInfoooShare(world_slug: string) { if (validInfoooMetadata({ world_slug })) emit('infooo_share', { world_slug }); }

export function trackInfoooCollection(action: 'start' | 'world', collection_slug: string, destination_slug: string) {
  if (!['start', 'world'].includes(action) || !/^[a-z0-9-]+$/.test(collection_slug) || !/^[a-z0-9-]+$/.test(destination_slug)) return;
  emit(action === 'start' ? 'infooo_collection_start' : 'infooo_collection_world_open', { ...sourceMetadata(), collection_slug, destination_slug });
}

export function initializeAnalytics() {
  loadAnalytics();
  if (listenersAttached) return;
  listenersAttached = true;
  const tool = document.querySelector('[data-tool-workspace]');
  const interaction = (event: Event) => {
    if (event.isTrusted && event.target instanceof Element && event.target.closest('input,textarea,select,button') && !event.target.closest('.share-foundation, [aria-label="Toolooo connections"]')) trackToolStart();
  };
  tool?.addEventListener('input', interaction, true);
  tool?.addEventListener('change', interaction, true);
  tool?.addEventListener('click', interaction, true);
  const channels: Record<string, string> = { 'instagram.com': 'instagram', 'linkedin.com': 'linkedin', 'facebook.com': 'facebook', 'twitter.com': 'twitter', 'wa.me': 'whatsapp', 't.me': 'telegram', 'threads.net': 'threads', 'tiktok.com': 'tiktok', 'snapchat.com': 'snapchat', 'pinterest.com': 'pinterest', 'discordapp.com': 'discord', 'github.com': 'github', 'medium.com': 'medium', 'codepen.io': 'codepen' };
  document.addEventListener('click', (event) => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const target = new URL(link.href);
    const channel = target.protocol === 'mailto:' ? 'email' : channels[target.hostname.replace(/^www\./, '')];
    const offerSurface = earningSurface(link.closest('[data-earning-offer]'));
    if (offerSurface && link.hasAttribute('data-earning-offer-cta')) {
      const contactMethod = target.origin === new URL(window.location.href).origin && target.pathname.replace(/\/$/, '') === '/drop-a-vibe'
        ? 'contact_page' : ['whatsapp', 'linkedin', 'email'].includes(channel) ? channel : null;
      if (contactMethod) emit('earning_offer_click', { experiment_id: earningExperimentId, surface: offerSurface, contact_method: contactMethod });
    }

    if (['email', 'whatsapp'].includes(channel) || (channel === 'linkedin' && (link.closest('.dav-connect') || sourceMetadata().source_slug === 'my-portfolio')) || (target.origin === new URL(window.location.href).origin && target.pathname.replace(/\/$/, '') === '/drop-a-vibe')) {
      const collection = link.dataset.infoooCollection;
      emit('contact_click', { ...sourceMetadata(), contact_type: channel || 'contact_page', ...(link.dataset.collectionAction === 'consulting' && collection && /^[a-z0-9-]+$/.test(collection) ? { collection_slug: collection } : {}) });
    }
  });
  document.addEventListener('click', (event) => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const collectionLink = event.target.closest<HTMLAnchorElement>('a[data-infooo-collection][data-collection-action]');
    if (collectionLink) {
      const action = collectionLink.dataset.collectionAction;
      const target = new URL(collectionLink.href);
      const segments = target.pathname.split('/').filter(Boolean);
      if ((action === 'start' || action === 'world') && target.origin === new URL(window.location.href).origin && !target.search && !target.hash && segments.at(-2) === 'infooo') {
        trackInfoooCollection(action, collectionLink.dataset.infoooCollection || '', segments.at(-1) || '');
      }
      return;
    }
    const link = event.target.closest<HTMLElement>('[data-related-content]');
    const monster = link?.dataset.relatedMonster;
    const contentType = link?.dataset.relatedContentType;
    const slug = link?.dataset.relatedSlug;
    if ((monster === 'toolooo' || monster === 'artooo') && (contentType === 'tool' || contentType === 'artwork') && slug && /^[a-z0-9-]+$/.test(slug)) {
      trackRelatedContentClick({ monster, content_type: contentType, slug }, link?.dataset.relatedSource, link?.dataset.discoveryAction === 'next');
      return;
    }
    const tag = event.target.closest<HTMLElement>('[data-artwork-tag]')?.dataset.artworkTag;
    if (tag && /^[a-z0-9-]+$/.test(tag)) { emit('artwork_tag_click', { ...sourceMetadata(), tag }); return; }
    const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!anchor) return;
    const target = new URL(anchor.href);
    if (target.origin !== new URL(window.location.href).origin) return;
    const destination = ({ toolbox: 'toolooo', artworks: 'artooo', infooo: 'infooo', games: 'gameooo' } as Record<string, string>)[target.pathname.split('/').filter(Boolean)[0]];
    const source = sourceMetadata();
    if (destination && destination !== source.source_module) emit('module_discovery', { ...source, destination_module: destination });
  }, true);
  if (document.querySelector('[data-earning-offer]')) {
    window.addEventListener('pagehide', stopEarningOfferObservation);
    window.addEventListener('pageshow', observeEarningOffers);
    document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' ? stopEarningOfferObservation() : observeEarningOffers());
  }
  window.addEventListener('storage', event => {
    if (event.key === consentKey) {
      if (event.newValue === 'accepted') { choice = 'accepted'; loadAnalytics(); }
      else setConsent('declined');
      document.dispatchEvent(new Event('analytics-consent-change'));
    }
  });
}
