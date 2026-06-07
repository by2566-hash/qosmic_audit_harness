import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeStoreUrl, classifySurface, buildTechnicalCheck, inspectSurfaceSignals, buildSurfaceInsights, buildAgentComplianceChecks } from '../scripts/crawl_lib.mjs';

test('normalizes bare domains to https URLs', () => {
  assert.equal(normalizeStoreUrl('gingerpeople.com'), 'https://gingerpeople.com/');
  assert.equal(normalizeStoreUrl('https://zenrojas.com/products/test'), 'https://zenrojas.com/products/test');
});

test('classifies common Shopify storefront surfaces', () => {
  assert.equal(classifySurface('https://x.com/products/hat'), 'product');
  assert.equal(classifySurface('https://x.com/collections/all'), 'collection');
  assert.equal(classifySurface('https://x.com/cart'), 'cart');
  assert.equal(classifySurface('https://x.com/blogs/news'), 'content');
});

test('technical check helper preserves pass warn fail status', () => {
  const check = buildTechnicalCheck('SSL Certificate', 'Pass', 'HTTPS loaded.');
  assert.deepEqual(check, { check: 'SSL Certificate', status: 'Pass', detail: 'HTTPS loaded.' });
  assert.throws(() => buildTechnicalCheck('Bad', 'Maybe', 'Nope'));
});


test('extracts Shopify surface primitives from product and navigation evidence', () => {
  const productPage = {
    url: 'https://example.com/products/sleep-tea',
    finalUrl: 'https://example.com/products/sleep-tea',
    surface: 'product',
    viewport: 'desktop',
    status: 200,
    blocked: false,
    title: 'Organic Sleep Tea - Zen Rojas',
    metaDescription: 'Herbal sleep tea with reviews.',
    screenshotPath: 'artifacts/demo/screenshots/pdp.png',
    textPath: 'artifacts/demo/pages/pdp.txt',
    textSummary: 'Organic Sleep Tea $24.00 Add to cart Subscribe and save Bundle with mug 124 reviews Free shipping over $50',
    links: [
      'https://example.com/pages/faq',
      'https://example.com/blogs/news',
      'https://example.com/policies/privacy-policy',
      'https://example.com/collections/teas'
    ],
    imageStats: { total: 3, missingAlt: 1, lazy: 2 }
  };
  const insight = inspectSurfaceSignals(productPage);
  assert.equal(insight.product.hasPrice, true);
  assert.equal(insight.product.hasAddToCart, true);
  assert.equal(insight.product.reviewSignal, true);
  assert.equal(insight.product.subscriptionSignal, true);
  assert.equal(insight.trustAndAov.freeShipping, true);
  assert.equal(insight.navigation.hasFaq, true);
  assert.equal(insight.navigation.hasBlog, true);
  assert.equal(insight.navigation.hasPrivacy, true);
});

test('builds a surface insights bundle from captured manifest pages', () => {
  const bundle = buildSurfaceInsights({
    normalizedUrl: 'https://example.com/',
    pages: [
      { url: 'https://example.com/', surface: 'homepage', viewport: 'desktop', status: 200, blocked: false, textSummary: 'Join our email list and shop bundles', links: ['https://example.com/products/a'], screenshotPath: 'artifacts/demo/screenshots/home.png' },
      { url: 'https://example.com/products/a', surface: 'product', viewport: 'desktop', status: 200, blocked: false, textSummary: '$18 Add to cart 25 reviews', links: [], screenshotPath: 'artifacts/demo/screenshots/pdp.png' },
      { url: 'https://example.com/cart', surface: 'cart', viewport: 'desktop', status: 200, blocked: false, textSummary: 'Your cart Checkout', links: [], screenshotPath: 'artifacts/demo/screenshots/cart.png' }
    ]
  });
  assert.equal(bundle.version, 1);
  assert.equal(bundle.summary.productPages, 1);
  assert.equal(bundle.summary.cartReachable, true);
  assert.equal(bundle.pages.length, 3);
});

test('builds agent compliance checks for manifests and guest-only crawl policy', () => {
  const checks = buildAgentComplianceChecks('https://example.com/', [
    { path: '/agent-permissions.json', status: 404, ok: false },
    { path: '/agent.json', status: 200, ok: true }
  ]);
  assert.deepEqual(checks.map(c => c.check), ['Agent Permissions Manifest', 'Crawl Safety Policy']);
  assert.equal(checks[0].status, 'Pass');
  assert.match(checks[0].detail, /agent\.json/);
  assert.equal(checks[1].status, 'Pass');
  assert.match(checks[1].detail, /Guest-only/);
});
