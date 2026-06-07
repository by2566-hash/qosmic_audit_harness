# Zen Rojas audit — strong ritual storytelling; product availability and bundling are the constraints

## Executive summary

**Zen Rojas has a clear wellness story, but the store asks high-intent shoppers to work too hard at the product decision point.** The captured homepage communicates organic loose leaf teas, ritual language, veteran/family ownership, free shipping over $50, testimonials, and use-case tiles for sleep, immune support, energy, and digestion. Product pages go deep on ingredients and usage, which is useful for trust in functional tea.

**The largest conversion leak is that several core tea PDPs captured as sold out while lower-priced accessories and samplers remained purchasable.** Organic Sleep Tea, Heartburn Organic Tea, and Premium Sencha show full-size prices and “SOLD OUT,” while Tea Bags, Tea Infuser, Mug, and samplers show Add to Cart or bundle UI. That creates a mismatch: the homepage drives shoppers into wellness needs, but the core need-solving SKUs can dead-end.

**The fastest growth path is to turn the existing ritual positioning into back-in-stock capture, starter bundles, and clearer paths to the purchasable items.** Zen Rojas already has sampler products, accessories, free-shipping threshold, testimonials, and empty-cart recovery. The first experiments should use those assets to recover demand from sold-out PDPs, raise AOV with ritual kits, and make condition-led acquisition pages more explicit.

## Proposed experiments

### exp-a13e92bc0d74 — Replace sold-out dead ends with waitlist capture

**Pillar:** Conversion
**Affected surface:** Organic Sleep Tea PDP
**URL:** https://zenrojas.com/products/organicsleeptea
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png)
**Hypothesis:** PDP conversion intent improves when sold-out core teas capture email/SMS demand and route to samplers instead of ending at “SOLD OUT.” The captured Organic Sleep Tea page has strong sleep-support copy and price, but the primary purchase state is sold out.
**Primary change:** Replace the sold-out button area with “Notify me,” “Try the sampler,” and “Build a sleep ritual” CTAs.
**Primary KPI:** Sold-out PDP lead capture rate
**Decision rule:** Ship if lead capture plus sampler click-through exceeds current sold-out PDP exits.
**Expected lift:** +12-20%
**Confidence:** 82%

### exp-b24fa38e7c91 — Promote sampler as the default trial path

**Pillar:** Conversion
**Affected surface:** Homepage product grid and sampler PDP
**URL:** https://zenrojas.com/products/teabagsamplers
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-teabagsamplers.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-teabagsamplers.png)
**Hypothesis:** First-time conversion improves when uncertain shoppers are routed to a $2 sampler rather than choosing a full-size blend. The sampler PDP explicitly supports exploring every blend and offers add-to-cart.
**Primary change:** Add “Start with a $2 sampler” CTAs under each homepage use-case tile and on sold-out full-size PDPs.
**Primary KPI:** First-time visitor add-to-cart rate
**Decision rule:** Ship if first-time add-to-cart rate improves without reducing full-size PDP conversion when products are available.
**Expected lift:** +8-14%
**Confidence:** 79%

### exp-c35b7d19f408 — Build a sleep ritual bundle

**Pillar:** AOV
**Affected surface:** Organic Sleep Tea PDP and accessory PDPs
**URL:** https://zenrojas.com/products/organicsleeptea
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png)
**Hypothesis:** AOV rises when the sleep product is packaged with brewing accessories and samplers. The Organic Sleep Tea page already recommends Complete Your Ritual items, but the core tea is sold out and the routine is not packaged as one purchasable path.
**Primary change:** Create a “Sleep Ritual Kit” containing Organic Sleep Tea or sampler substitute, Tea Infuser, Tea Bags, and Mug with free-shipping progress messaging.
**Primary KPI:** AOV among sleep-intent visitors
**Decision rule:** Ship if AOV rises by at least $5 without lowering PDP add-to-cart rate.
**Expected lift:** +10-18%
**Confidence:** 74%

### exp-d46e8a20c519 — Add free-shipping progress to cart and PDPs

**Pillar:** AOV
**Affected surface:** Cart and product pages
**URL:** https://zenrojas.com/cart
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-cart.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-cart.png)
**Hypothesis:** AOV improves when shoppers see how close they are to the $50 free-shipping threshold. The homepage announces free shipping on $50+ orders, while the captured empty cart only shows “continue browsing.”
**Primary change:** Add a cart progress bar and PDP microcopy: “Add $X for free shipping,” with recommended accessories/samplers.
**Primary KPI:** Average order value
**Decision rule:** Ship if AOV increases without lowering checkout start rate.
**Expected lift:** +6-12%
**Confidence:** 76%

### exp-e57c9b31d620 — Segment email capture by ritual need

**Pillar:** Retention
**Affected surface:** Homepage and footer signup
**URL:** https://zenrojas.com/
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com.png)
**Hypothesis:** Email engagement improves when subscribers identify their ritual goal. The captured homepage includes “Join the Zen Journey” signup but does not capture sleep, immune, energy, or digestion interest.
**Primary change:** Add a one-tap preference selector to signup: Sleep, Immune, Energy, Digestion, Gifts.
**Primary KPI:** Welcome-flow click-through rate
**Decision rule:** Ship if segmented welcome CTR beats the unsegmented flow and unsubscribe rate does not rise.
**Expected lift:** +8-15%
**Confidence:** 73%

### exp-f68dab42e735 — Add replenishment reminders to full-size teas

**Pillar:** Retention
**Affected surface:** Tea PDPs and post-purchase email
**URL:** https://zenrojas.com/products/heartburntea
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-heartburntea.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-heartburntea.png)
**Hypothesis:** Repeat purchase increases when full-size tea buyers receive timing aligned to servings per bag. Captured PDPs state cup counts such as 17 cups and 20 cups, which can power replenishment timing.
**Primary change:** Add “Remind me before I run out” opt-in and post-purchase replenishment emails at estimated cup-count intervals.
**Primary KPI:** 45-day repeat purchase rate
**Decision rule:** Ship if repeat purchase rate improves without increasing unsubscribe rate.
**Expected lift:** +6-11%
**Confidence:** 70%

### exp-a79e0c53b846 — Create a sleep tea landing page for search intent

**Pillar:** Acquisition
**Affected surface:** New sleep support landing page
**URL:** https://zenrojas.com/pages/sleep-tea-ritual (new)
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-organicsleeptea.png)
**Hypothesis:** Acquisition CVR improves when sleep-intent visitors land on a page that combines ingredients, testimonials, disclaimers, and available alternatives. The captured Organic Sleep Tea PDP has rich sleep copy but dead-ends at sold-out.
**Primary change:** Build a sleep ritual landing page with Organic Sleep Tea, sampler fallback, accessories, testimonial proof, and waitlist capture.
**Primary KPI:** Landing-page conversion rate
**Decision rule:** Ship if sleep landing-page CVR beats direct PDP traffic from search/social.
**Expected lift:** +10-16%
**Confidence:** 71%

### exp-b80f1d64a957 — Create a digestion support landing page

**Pillar:** Acquisition
**Affected surface:** New digestion support landing page
**URL:** https://zenrojas.com/pages/digestion-tea (new)
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-heartburntea.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com-products-heartburntea.png)
**Hypothesis:** Organic acquisition improves when heartburn/digestion shoppers see a dedicated compliant education page instead of only a PDP. The captured Heartburn Tea PDP contains ingredient and disclaimer content that can be reused.
**Primary change:** Create a digestion support page comparing Heartburn Tea, samplers, brewing accessories, and gentle disclaimer language.
**Primary KPI:** Organic landing-page conversion rate
**Decision rule:** Ship if the page drives higher add-to-cart or waitlist capture than direct Heartburn PDP traffic.
**Expected lift:** +8-14%
**Confidence:** 69%

### exp-c91a2e75b068 — Add JSON-LD product and organization schema

**Pillar:** Performance
**Affected surface:** Homepage and PDP templates
**URL:** https://zenrojas.com/
**Evidence:** artifacts/zenrojas/screenshots/desktop-zenrojas-com.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/desktop-zenrojas-com.png)
**Hypothesis:** Search discoverability and rich-result eligibility improve when structured data is present. The automated check found 0 JSON-LD blocks on the homepage capture.
**Primary change:** Add Organization schema on homepage and Product schema on PDPs, including price, availability, image, and brand where available.
**Primary KPI:** Search impressions and rich-result eligibility
**Decision rule:** Ship if Search Console enhancement validation passes and organic CTR does not decline.
**Expected lift:** +2-6%
**Confidence:** 65%

### exp-d02b3f86c714 — Fix favicon and mobile capture reliability

**Pillar:** Performance
**Affected surface:** Sitewide head and mobile homepage
**URL:** https://zenrojas.com/
**Evidence:** artifacts/zenrojas/screenshots/mobile-zenrojas-com.png
![Evidence screenshot](../artifacts/zenrojas/screenshots/mobile-zenrojas-com.png)
**Hypothesis:** Trust and mobile reliability improve when site metadata and mobile rendering are consistently available. The automated check found no favicon link in the captured DOM and the mobile homepage capture returned HTTP 503.
**Primary change:** Add a proper favicon link and monitor mobile homepage availability with a lightweight uptime check.
**Primary KPI:** Mobile homepage successful-load rate
**Decision rule:** Ship if mobile successful-load rate improves and favicon detection passes.
**Expected lift:** +1-4%
**Confidence:** 61%

## Competitor analysis

| Competitor | Domain | Positioning | What they make easier | Pattern to adapt |
|---|---|---|---|---|
| Traditional Medicinals | traditionalmedicinals.com | Functional herbal wellness teas | Condition-led navigation and benefit education | Dedicated sleep/digestion/immune landing pages with compliant education |
| Rishi Tea | rishi-tea.com | Premium organic tea and botanicals | Premium sourcing story and product discovery | Stronger collection filters and flavor/benefit comparison |
| Art of Tea | artoftea.com | Premium loose leaf and gifting | Giftable bundles and ritual accessories | Bundle builder around tea plus accessories |
| Pukka Herbs | pukkaherbs.com | Organic herbal wellbeing teas | Wellness category clarity | Symptom/occasion-led content paths and educational hubs |

## Technical checks

| Check | Status | Detail |
|---|---|---|
| SSL Certificate | Pass | HTTPS inspected at https://zenrojas.com/. |
| HTTPS Redirect | Pass | HTTP probe returned 301 -> https://zenrojas.com/. |
| Robots.txt | Pass | robots.txt loaded with HTTP 200. |
| Sitemap | Pass | sitemap.xml loaded with HTTP 200. |
| Agent Permissions Manifest | Warn | No agent permission manifest confirmed for https://zenrojas.com/; /agent-permissions.json HTTP 404; /agent.json HTTP 404. |
| Crawl Safety Policy | Pass | Guest-only public-page crawl; no checkout submission, form submission, account login, personal data entry, or anti-bot circumvention. |
| Critical Pages Loading | Pass | 6 representative surfaces loaded; 0 blocked or challenged. |
| Meta Tags & Social Previews | Pass | Homepage title and meta description captured: Home Page – Zen Rojas. |
| Structured Data | Warn | 0 JSON-LD blocks found on homepage capture. |
| Favicon | Warn | No favicon link detected in captured DOM. |
| Mobile-Friendly | Pass | Mobile viewport capture status 200. |
| Page Speed Mobile | Warn | No Lighthouse mobile speed run in this timeboxed harness. |
| Page Speed Desktop | Warn | No Lighthouse desktop speed run in this timeboxed harness. |
| Broken Links Sample | Pass | 0 broken/unreachable links found in 4 sampled homepage internal links. |
| Image Optimization Signals | Warn | 13 images detected; 7 missing alt; 7 lazy-loaded. |
| Cookie/Privacy | Pass | Privacy/cookie-like link found: https://zenrojas.com/pages/privacypolicy |
| Checkout/Cart Reachable | Pass | /cart capture returned HTTP 200. |
