export const DEFAULT_USER_AGENT = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export function normalizeStoreUrl(input) {
  if (!input || typeof input !== 'string') throw new Error('store URL is required');
  const raw = input.trim();
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  const url = new URL(withProtocol);
  if (!url.pathname) url.pathname = '/';
  return url.toString();
}

export function slugFromUrl(input) {
  const url = new URL(normalizeStoreUrl(input));
  return url.hostname.replace(/^www\./, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
}

export function classifySurface(input) {
  const url = new URL(input, 'https://placeholder.local');
  const path = url.pathname.toLowerCase();
  if (path === '/' || path === '') return 'homepage';
  if (path.includes('/products/')) return 'product';
  if (path.includes('/collections/')) return 'collection';
  if (path === '/cart' || path.includes('/cart')) return 'cart';
  if (path.includes('/blogs/') || path.includes('/blog') || path.includes('/pages/') || path.includes('faq') || path.includes('where-to-buy') || path.includes('contact')) return 'content';
  if (path.includes('privacy') || path.includes('terms') || path.includes('shipping') || path.includes('return')) return 'policy';
  return 'other';
}

export function buildTechnicalCheck(check, status, detail) {
  if (!['Pass', 'Warn', 'Fail'].includes(status)) {
    throw new Error(`Invalid technical check status: ${status}`);
  }
  return { check, status, detail };
}

export function sameHostname(a, b) {
  const left = new URL(a).hostname.replace(/^www\./, '');
  const right = new URL(b).hostname.replace(/^www\./, '');
  return left === right;
}

export function absoluteUrl(href, baseUrl) {
  try {
    return new URL(href, baseUrl).toString();
  } catch {
    return null;
  }
}

export function safeFileName(input) {
  const url = new URL(input);
  const path = `${url.hostname}${url.pathname}`.replace(/\/$/, '') || url.hostname;
  return path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 80) || 'page';
}

export function dedupeUrls(urls) {
  const seen = new Set();
  const out = [];
  for (const raw of urls) {
    if (!raw) continue;
    const url = raw.split('#')[0];
    if (!seen.has(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  return out;
}

export function selectRepresentativeUrls(baseUrl, discoveredLinks = []) {
  const base = new URL(baseUrl);
  const hostLinks = dedupeUrls(discoveredLinks)
    .filter(link => {
      try { return sameHostname(link, baseUrl); } catch { return false; }
    })
    .filter(link => !/\.(jpg|jpeg|png|gif|webp|svg|pdf|zip|mp4)(\?|$)/i.test(link));

  const fixedPriority = [
    base.toString(),
    new URL('/cart', base).toString(),
    new URL('/collections/all', base).toString(),
    new URL('/products', base).toString(),
    new URL('/pages/contact', base).toString(),
    new URL('/pages/faq', base).toString(),
    new URL('/blogs/news', base).toString(),
    new URL('/where-to-buy', base).toString()
  ];

  const bySurface = new Map();
  for (const link of hostLinks) {
    const surface = classifySurface(link);
    if (!bySurface.has(surface)) bySurface.set(surface, []);
    bySurface.get(surface).push(link);
  }

  const chosen = [base.toString(), new URL('/cart', base).toString()];
  for (const surface of ['product', 'collection', 'content', 'policy']) {
    let added = 0;
    for (const link of bySurface.get(surface) || []) {
      if (chosen.length >= 9 || added >= 2) break;
      chosen.push(link);
      added += 1;
    }
  }
  for (const link of fixedPriority) {
    if (chosen.length >= 10) break;
    chosen.push(link);
  }
  return dedupeUrls(chosen).slice(0, 10);
}

export function summarizeText(text, max = 2600) {
  return (text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 12000);
  try {
    const response = await fetch(url, {
      method: options.method || 'GET',
      redirect: options.redirect || 'follow',
      headers: { 'User-Agent': DEFAULT_USER_AGENT, ...(options.headers || {}) },
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

export function detectBlocked(status, text = '') {
  const sample = text.toLowerCase();
  return [401, 403, 429, 503].includes(status || 0) || sample.includes('cloudflare') || sample.includes('attention required') || sample.includes('checking your browser');
}


function textBlob(page = {}) {
  return [page.title, page.metaDescription, page.textSummary]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function linkBlob(page = {}) {
  return (page.links || []).join(' ').toLowerCase();
}

function hasPattern(value, pattern) {
  return pattern.test(value || '');
}

export function inspectSurfaceSignals(page = {}) {
  const text = textBlob(page);
  const links = linkBlob(page);
  const surface = page.surface || 'other';
  const productLike = surface === 'product' || /\/products\//i.test(page.url || '');
  const cartLike = surface === 'cart' || /\/cart(?:$|[/?#])/i.test(page.url || '');

  const navigation = {
    hasFaq: hasPattern(links, /faq|frequently-asked|help/),
    hasWhereToBuy: hasPattern(links, /where-to-buy|store-locator|find-a-store|retailers/),
    hasBlog: hasPattern(links, /\/blog|\/blogs|journal|learn/),
    hasPrivacy: hasPattern(links, /privacy|cookie|terms|policies/),
    collectionLinkCount: (page.links || []).filter(link => /\/collections\//i.test(link)).length,
    productLinkCount: (page.links || []).filter(link => /\/products\//i.test(link)).length
  };

  const trustAndAov = {
    freeShipping: hasPattern(text, /free shipping|free delivery/),
    emailCapture: hasPattern(text, /newsletter|email|sign up|subscribe/),
    discountSignal: hasPattern(text, /discount|save \d|% off|coupon|promo/),
    quizSignal: hasPattern(text + ' ' + links, /quiz|finder|recommendation|routine/),
    rewardsSignal: hasPattern(text + ' ' + links, /reward|loyalty|points/),
    bundleSignal: hasPattern(text, /bundle|kit|pack|set|starter/)
  };

  return {
    url: page.url || '',
    finalUrl: page.finalUrl || page.url || '',
    surface,
    viewport: page.viewport || 'unknown',
    status: page.status || 0,
    blocked: Boolean(page.blocked),
    evidence: {
      screenshotPath: page.screenshotPath || '',
      textPath: page.textPath || ''
    },
    product: productLike ? {
      title: page.title || '',
      hasPrice: hasPattern(text, /(?:\$|usd|cad|gbp|eur)\s?\d|\d+\.\d{2}/),
      hasAddToCart: hasPattern(text, /add to cart|add to bag|buy now|add -|add\s+\$/),
      soldOut: hasPattern(text, /sold out|out of stock|unavailable|notify me/),
      reviewSignal: hasPattern(text, /reviews?|ratings?|stars?|testimonials?/),
      subscriptionSignal: hasPattern(text, /subscribe|subscription|autoship|auto-ship|subscribe and save/),
      bundleSignal: trustAndAov.bundleSignal
    } : null,
    cart: cartLike ? {
      reachable: Boolean(page.status && page.status < 400 && !page.blocked),
      checkoutSignal: hasPattern(text, /checkout|check out|continue to checkout/),
      emptyCartSignal: hasPattern(text, /cart is empty|empty cart|your cart is currently empty/)
    } : null,
    navigation,
    trustAndAov,
    imageStats: page.imageStats || { total: 0, missingAlt: 0, lazy: 0 }
  };
}

export function buildSurfaceInsights(manifest = {}) {
  const pages = (manifest.pages || []).map(inspectSurfaceSignals);
  const productPages = pages.filter(page => page.product).length;
  const cart = pages.find(page => page.cart);
  const blockedPages = pages.filter(page => page.blocked).length;
  const trustSignals = {
    freeShipping: pages.some(page => page.trustAndAov.freeShipping),
    emailCapture: pages.some(page => page.trustAndAov.emailCapture),
    bundleSignal: pages.some(page => page.trustAndAov.bundleSignal),
    reviewSignal: pages.some(page => page.product?.reviewSignal),
    subscriptionSignal: pages.some(page => page.product?.subscriptionSignal)
  };
  const navigation = {
    hasFaq: pages.some(page => page.navigation.hasFaq),
    hasWhereToBuy: pages.some(page => page.navigation.hasWhereToBuy),
    hasBlog: pages.some(page => page.navigation.hasBlog),
    hasPrivacy: pages.some(page => page.navigation.hasPrivacy),
    productLinks: pages.reduce((sum, page) => sum + page.navigation.productLinkCount, 0),
    collectionLinks: pages.reduce((sum, page) => sum + page.navigation.collectionLinkCount, 0)
  };
  return {
    version: 1,
    storeUrl: manifest.normalizedUrl || manifest.inputUrl || '',
    generatedAt: new Date().toISOString(),
    summary: {
      pagesCaptured: pages.length,
      productPages,
      blockedPages,
      cartReachable: Boolean(cart?.cart?.reachable),
      trustSignals,
      navigation
    },
    pages
  };
}

export function buildAgentComplianceChecks(baseUrl, probes = []) {
  const found = probes.find(probe => probe.ok);
  const probeDetail = probes.length
    ? probes.map(probe => `${probe.path} HTTP ${probe.status || 'error'}`).join('; ')
    : 'No agent manifest probes were run.';
  return [
    buildTechnicalCheck(
      'Agent Permissions Manifest',
      found ? 'Pass' : 'Warn',
      found ? `${found.path} loaded for ${baseUrl} with HTTP ${found.status}.` : `No agent permission manifest confirmed for ${baseUrl}; ${probeDetail}.`
    ),
    buildTechnicalCheck(
      'Crawl Safety Policy',
      'Pass',
      'Guest-only public-page crawl; no checkout submission, form submission, account login, personal data entry, or anti-bot circumvention.'
    )
  ];
}
