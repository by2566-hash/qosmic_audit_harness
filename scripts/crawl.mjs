#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_USER_AGENT,
  normalizeStoreUrl,
  slugFromUrl,
  classifySurface,
  buildTechnicalCheck,
  absoluteUrl,
  safeFileName,
  selectRepresentativeUrls,
  summarizeText,
  fetchWithTimeout,
  detectBlocked,
  dedupeUrls,
  buildSurfaceInsights,
  buildAgentComplianceChecks
} from './crawl_lib.mjs';

const [, , rawUrl, rawSlug] = process.argv;
if (!rawUrl) {
  console.error('Usage: npm run crawl -- <store_url> <slug>');
  process.exit(1);
}

const baseUrl = normalizeStoreUrl(rawUrl);
const slug = rawSlug || slugFromUrl(baseUrl);
const root = process.cwd();
const artifactDir = path.join(root, 'artifacts', slug);
const screenshotDir = path.join(artifactDir, 'screenshots');
const pageDir = path.join(artifactDir, 'pages');
fs.mkdirSync(screenshotDir, { recursive: true });
fs.mkdirSync(pageDir, { recursive: true });

function writeJson(name, data) {
  fs.writeFileSync(path.join(artifactDir, name), JSON.stringify(data, null, 2));
}

async function loadPlaywright() {
  try {
    const mod = await import('playwright');
    return mod.chromium;
  } catch (error) {
    console.error('Playwright is not installed. Run `npm install` before crawling.');
    throw error;
  }
}

async function inspectPage(page, url, surface, viewportName) {
  let response = null;
  let status = 0;
  let blocked = false;
  let error = null;
  const startedAt = new Date().toISOString();
  const fileBase = `${viewportName}-${safeFileName(url)}`;
  const screenshotPath = path.join('artifacts', slug, 'screenshots', `${fileBase}.png`);
  const textPath = path.join('artifacts', slug, 'pages', `${fileBase}.txt`);
  const htmlPath = path.join('artifacts', slug, 'pages', `${fileBase}.html`);

  for (let attempt = 1; attempt <= 1; attempt++) {
    try {
      response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 8000 });
      status = response?.status() || 0;
      await page.waitForTimeout(150);
      break;
    } catch (err) {
      error = `${err.name}: ${err.message}`;
      if (attempt === 2) break;
      await page.waitForTimeout(1200);
    }
  }

  let title = '';
  let metaDescription = '';
  let html = '';
  let text = '';
  let links = [];
  let imageStats = { total: 0, missingAlt: 0, lazy: 0 };
  let hasFavicon = false;
  let structuredDataCount = 0;

  try {
    title = await page.title();
    metaDescription = await page.locator('meta[name="description"]').first().getAttribute('content').catch(() => '') || '';
    html = await page.content().catch(() => '');
    text = await page.locator('body').innerText({ timeout: 3000 }).catch(() => '');
    links = await page.$$eval('a[href]', anchors => anchors.map(a => a.href)).catch(() => []);
    imageStats = await page.$$eval('img', imgs => ({
      total: imgs.length,
      missingAlt: imgs.filter(img => !img.getAttribute('alt')).length,
      lazy: imgs.filter(img => img.loading === 'lazy' || img.getAttribute('loading') === 'lazy').length
    })).catch(() => imageStats);
    hasFavicon = await page.locator('link[rel*="icon"]').count().then(count => count > 0).catch(() => false);
    structuredDataCount = await page.locator('script[type="application/ld+json"]').count().catch(() => 0);
    blocked = detectBlocked(status, text || html);
    await page.screenshot({ path: path.join(root, screenshotPath), fullPage: true }).catch(() => null);
    fs.writeFileSync(path.join(root, textPath), summarizeText(text, 8000));
    fs.writeFileSync(path.join(root, htmlPath), html.slice(0, 50000));
  } catch (err) {
    error = error || `${err.name}: ${err.message}`;
  }

  return {
    url,
    finalUrl: page.url(),
    surface,
    viewport: viewportName,
    status,
    blocked,
    error,
    title,
    metaDescription,
    screenshotPath,
    textPath,
    htmlPath,
    textSummary: summarizeText(text),
    links: dedupeUrls(links).slice(0, 80),
    imageStats,
    hasFavicon,
    structuredDataCount,
    capturedAt: startedAt
  };
}

async function checkFetch(url, label, passDetail, warnDetail) {
  try {
    const response = await fetchWithTimeout(url, { timeoutMs: 5000 });
    if (response.ok) return buildTechnicalCheck(label, 'Pass', passDetail(response));
    return buildTechnicalCheck(label, response.status === 404 ? 'Warn' : 'Warn', `${warnDetail}; HTTP ${response.status}.`);
  } catch (error) {
    return buildTechnicalCheck(label, 'Warn', `${warnDetail}; ${error.name}.`);
  }
}

async function probeAgentManifests(baseUrl) {
  const base = new URL(baseUrl);
  const paths = ['/agent-permissions.json', '/agent.json'];
  const probes = [];
  for (const manifestPath of paths) {
    const target = new URL(manifestPath, base).toString();
    try {
      const response = await fetchWithTimeout(target, { timeoutMs: 5000 });
      probes.push({ path: manifestPath, url: target, status: response.status, ok: response.ok });
    } catch (error) {
      probes.push({ path: manifestPath, url: target, status: 0, ok: false, error: error.name });
    }
  }
  return probes;
}

async function buildTechnicalChecks(baseUrl, pages) {
  const url = new URL(baseUrl);
  const checks = [];
  const homepage = pages.find(p => p.surface === 'homepage' && p.viewport === 'desktop') || pages[0];
  const cart = pages.find(p => p.surface === 'cart');
  const criticalLoaded = pages.filter(p => ['homepage', 'product', 'collection', 'cart', 'content'].includes(p.surface) && p.status && p.status < 500);

  checks.push(buildTechnicalCheck('SSL Certificate', url.protocol === 'https:' && homepage?.status && homepage.status < 500 ? 'Pass' : 'Warn', url.protocol === 'https:' ? `HTTPS inspected at ${baseUrl}.` : 'Input did not resolve as HTTPS.'));

  try {
    const httpUrl = new URL(baseUrl); httpUrl.protocol = 'http:';
    const response = await fetchWithTimeout(httpUrl.toString(), { redirect: 'manual', timeoutMs: 5000 });
    const location = response.headers.get('location') || '';
    checks.push(buildTechnicalCheck('HTTPS Redirect', response.status >= 300 && response.status < 400 && location.startsWith('https') ? 'Pass' : 'Warn', `HTTP probe returned ${response.status}${location ? ` -> ${location}` : ''}.`));
  } catch (error) {
    checks.push(buildTechnicalCheck('HTTPS Redirect', 'Warn', `HTTP redirect probe failed: ${error.name}.`));
  }

  checks.push(await checkFetch(new URL('/robots.txt', url).toString(), 'Robots.txt', r => `robots.txt loaded with HTTP ${r.status}.`, 'robots.txt was not confirmed'));
  checks.push(await checkFetch(new URL('/sitemap.xml', url).toString(), 'Sitemap', r => `sitemap.xml loaded with HTTP ${r.status}.`, 'sitemap.xml was not confirmed'));
  checks.push(...buildAgentComplianceChecks(baseUrl, await probeAgentManifests(baseUrl)));
  checks.push(buildTechnicalCheck('Critical Pages Loading', criticalLoaded.length >= 4 ? 'Pass' : 'Warn', `${criticalLoaded.length} representative surfaces loaded; ${pages.filter(p => p.blocked).length} blocked or challenged.`));
  checks.push(buildTechnicalCheck('Meta Tags & Social Previews', homepage?.title && homepage?.metaDescription ? 'Pass' : 'Warn', homepage?.metaDescription ? `Homepage title and meta description captured: ${homepage.title}.` : 'Homepage title or meta description missing from captured evidence.'));
  checks.push(buildTechnicalCheck('Structured Data', (homepage?.structuredDataCount || 0) > 0 ? 'Pass' : 'Warn', `${homepage?.structuredDataCount || 0} JSON-LD blocks found on homepage capture.`));
  checks.push(buildTechnicalCheck('Favicon', homepage?.hasFavicon ? 'Pass' : 'Warn', homepage?.hasFavicon ? 'Favicon link detected in captured DOM.' : 'No favicon link detected in captured DOM.'));

  const mobile = pages.find(p => p.viewport === 'mobile' && p.surface === 'homepage');
  checks.push(buildTechnicalCheck('Mobile-Friendly', mobile?.status && mobile.status < 500 && !mobile.blocked ? 'Pass' : 'Warn', mobile ? `Mobile viewport capture status ${mobile.status}.` : 'No mobile viewport capture available.'));
  checks.push(buildTechnicalCheck('Page Speed Mobile', 'Warn', 'No Lighthouse mobile speed run in this timeboxed harness.'));
  checks.push(buildTechnicalCheck('Page Speed Desktop', 'Warn', 'No Lighthouse desktop speed run in this timeboxed harness.'));

  const internalLinks = dedupeUrls((homepage?.links || []).filter(link => {
    try { return new URL(link).hostname.replace(/^www\./, '') === url.hostname.replace(/^www\./, ''); } catch { return false; }
  })).slice(0, 4);
  let broken = 0;
  for (const link of internalLinks) {
    try {
      const response = await fetchWithTimeout(link, { method: 'HEAD', timeoutMs: 3500 });
      if (response.status >= 400) broken += 1;
    } catch {
      broken += 1;
    }
  }
  checks.push(buildTechnicalCheck('Broken Links Sample', broken === 0 ? 'Pass' : 'Warn', `${broken} broken/unreachable links found in ${internalLinks.length} sampled homepage internal links.`));

  const img = homepage?.imageStats || { total: 0, missingAlt: 0, lazy: 0 };
  checks.push(buildTechnicalCheck('Image Optimization Signals', img.total && img.missingAlt <= Math.ceil(img.total * 0.4) ? 'Pass' : 'Warn', `${img.total} images detected; ${img.missingAlt} missing alt; ${img.lazy} lazy-loaded.`));

  const allLinks = dedupeUrls(pages.flatMap(p => p.links || []));
  const privacyLink = allLinks.find(link => /privacy|cookie-policy|cookies-policy|data-policy|terms/i.test(link));
  checks.push(buildTechnicalCheck('Cookie/Privacy', privacyLink ? 'Pass' : 'Warn', privacyLink ? `Privacy/cookie-like link found: ${privacyLink}` : 'No privacy/cookie link found in sampled links.'));
  checks.push(buildTechnicalCheck('Checkout/Cart Reachable', cart?.status && cart.status < 400 && !cart.blocked ? 'Pass' : cart?.status === 404 ? 'Fail' : 'Warn', cart ? `/cart capture returned HTTP ${cart.status}${cart.blocked ? ' and looked blocked/challenged' : ''}.` : '/cart was not captured.'));

  return checks;
}

async function main() {
  const chromium = await loadPlaywright();
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: DEFAULT_USER_AGENT,
    viewport: { width: 1440, height: 1200 },
    locale: 'en-US',
    timezoneId: 'America/New_York'
  });
  const page = await context.newPage();

  const homepage = await inspectPage(page, baseUrl, 'homepage', 'desktop');
  const urls = selectRepresentativeUrls(baseUrl, homepage.links || []);
  const pages = [homepage];
  for (const url of urls.slice(1, 5)) {
    const surface = classifySurface(url);
    pages.push(await inspectPage(page, url, surface, 'desktop'));
  }

  const mobileContext = await browser.newContext({ userAgent: DEFAULT_USER_AGENT, viewport: { width: 390, height: 844 }, isMobile: true, locale: 'en-US', timezoneId: 'America/New_York' });
  const mobilePage = await mobileContext.newPage();
  pages.push(await inspectPage(mobilePage, baseUrl, 'homepage', 'mobile'));
  await browser.close();

  const technicalChecks = await buildTechnicalChecks(baseUrl, pages);
  const surfaceInsights = buildSurfaceInsights({ inputUrl: rawUrl, normalizedUrl: baseUrl, pages });
  const manifest = {
    slug,
    inputUrl: rawUrl,
    normalizedUrl: baseUrl,
    crawlStartedAt: new Date().toISOString(),
    strategy: 'bounded representative storefront crawl; no checkout/form submission; blocked pages logged as evidence',
    compliancePolicy: {
      mode: 'guest_public_read_only',
      noCheckoutSubmission: true,
      noFormSubmission: true,
      noAccountLogin: true,
      noPersonalDataEntry: true,
      noAntiBotCircumvention: true,
      blockedPagesRecordedAsEvidence: true,
      agentManifestChecked: true
    },
    pages,
    technicalChecksPath: path.join('artifacts', slug, 'technical_checks.json'),
    surfaceInsightsPath: path.join('artifacts', slug, 'surface_insights.json')
  };
  writeJson('manifest.json', manifest);
  writeJson('technical_checks.json', technicalChecks);
  writeJson('surface_insights.json', surfaceInsights);
  console.log(`Wrote ${pages.length} page artifacts, ${technicalChecks.length} technical checks, and surface insights to artifacts/${slug}`);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
