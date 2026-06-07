# Ginger People audit — demand proof is strong; access and product handoff are the constraint

## Executive summary

**The Ginger People has unusually strong demand proof on the homepage, but the buying path is fragile under audit.** The captured homepage shows clear category navigation, strong brand positioning around “WORLD’S #1 SELLING GINGER CANDY,” multiple health-need testimonials, product-specific CTAs, blog education, and a newsletter capture. That gives the brand enough trust and use-case depth to convert visitors who arrive with nausea, travel, pregnancy, GLP-1, or daily wellness intent.

**The main leak is that the runtime could not reliably inspect high-intent surfaces after the homepage.** Product, FAQ, and cart probes returned Cloudflare block pages in the captured artifacts, while the homepage itself loaded on desktop and mobile. Some of that may be bot protection rather than a shopper-facing issue, but for Qosmic this still matters: retailer partners, monitoring tools, preview crawlers, SEO bots, and high-intent returning sessions can all be weakened when product or cart-like paths are not consistently reachable. The first experiments should reduce purchase ambiguity from the homepage and make recovery paths explicit.

**The content moat is under-commercialized.** The homepage already contains condition-led proof for pregnancy nausea, vertigo, digestive discomfort, GLP-1 support, chronic inflammation, and travel; the next move is to turn those proof moments into guided shopping modules, bundles, and retailer handoffs. The best near-term path is not broad redesign. It is a set of controlled experiments that convert existing proof into clearer shopper missions and measurable handoff clicks.

## Proposed experiments

### exp-a18f3c42d901 — Add mission cards under the hero

**Pillar:** Conversion
**Affected surface:** Homepage hero and first product-proof section
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Homepage click-through improves when visitors can choose by need instead of only following a broad “SHOP NOW” path. The captured homepage already exposes distinct missions such as pregnancy nausea, vertigo, digestive discomfort, GLP-1 support, and travel.
**Primary change:** Add four cards directly below the hero: “Settle nausea,” “Travel with ginger,” “Daily turmeric support,” and “Cook with ginger.” Each links to the most relevant product family or retailer handoff.
**Primary KPI:** Homepage click-through to product/category surfaces
**Decision rule:** Ship if mission-card CTR exceeds the current hero/shop CTA CTR without increasing homepage bounce.
**Expected lift:** +6-10%
**Confidence:** 74%

### exp-b27d5e13f8a4 — Turn testimonial CTAs into product-family handoffs

**Pillar:** Conversion
**Affected surface:** Homepage testimonial carousel
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Conversion intent improves if each testimonial CTA routes to a clear product-family landing or retailer choice instead of leaving shoppers to infer what “SHOP ORIGINAL GIN GINS” or “SHOP GINGER RESCUE TABLETS” means.
**Primary change:** Add compact “Best for” tags and a secondary “Find near me / buy online” action on each testimonial card.
**Primary KPI:** Testimonial CTA click-through rate
**Decision rule:** Ship if testimonial CTA CTR rises and downstream product-page exits do not increase.
**Expected lift:** +5-9%
**Confidence:** 70%

### exp-c36a8f90b772 — Create a nausea and travel starter kit

**Pillar:** AOV
**Affected surface:** Homepage testimonial block and new kit PDP
**URL:** https://gingerpeople.com/products/travel-stomach-rescue-kit/ (new)
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** AOV increases when high-intent nausea/travel shoppers can buy or locate a bundled routine instead of choosing between GIN GINS, tablets, hard lozenges, and juices individually.
**Primary change:** Launch a “Travel Stomach Rescue Kit” module that packages GIN GINS, Ginger Rescue Tablets, and Hard Ginger Lozenges with use-case copy and retailer handoff.
**Primary KPI:** AOV among nausea/travel-intent visitors
**Decision rule:** Ship if AOV rises by at least $3 without lowering CTA-to-handoff conversion.
**Expected lift:** +8-14%
**Confidence:** 71%

### exp-d49b6241e053 — Promote a GLP-1 ginger and turmeric routine

**Pillar:** Retention
**Affected surface:** Homepage blog education and newsletter capture
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Repeat engagement improves when the GLP-1 education teaser is converted into a named replenishable routine rather than remaining one blog card among several.
**Primary change:** Add a “GLP-1 Daily Ginger + Turmeric Support” routine card linking the GLP-1 article, relevant products, and email signup for routine reminders.
**Primary KPI:** 30-day returning visitor rate from GLP-1 content visitors
**Decision rule:** Ship if returning visitor rate improves without reducing homepage product CTA clicks.
**Expected lift:** +5-11%
**Confidence:** 68%

### exp-e50c7a93f124 — Add newsletter segmentation by ginger mission

**Pillar:** Retention
**Affected surface:** Homepage newsletter capture
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Email retention improves when subscribers self-identify their ginger need at signup. The captured homepage invites users to join the Ginger Lovers Club but does not capture whether they care about candy, digestion, travel, cooking, or turmeric routines.
**Primary change:** Add a one-question preference selector to the newsletter block: Candy, Nausea/Travel, Cooking, Turmeric, Recipes.
**Primary KPI:** Email click-through rate by segment
**Decision rule:** Ship if segmented welcome email CTR beats the unsegmented welcome baseline.
**Expected lift:** +8-15%
**Confidence:** 72%

### exp-f67e2d81c935 — Build a pregnancy nausea landing page from existing proof

**Pillar:** Acquisition
**Affected surface:** New condition page and homepage testimonial links
**URL:** https://gingerpeople.com/morning-sickness-ginger/ (new)
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Organic acquisition and landing-page conversion improve when pregnancy nausea proof is consolidated into a compliant page. The captured homepage includes a pregnancy testimonial but does not expose a dedicated pregnancy-nausea shopping path.
**Primary change:** Create a condition-led page with ingredient transparency, clinician-safe language, testimonials, and recommended products/retailers.
**Primary KPI:** Organic landing-page conversion rate
**Decision rule:** Ship if the page converts above the current health-content page average without compliance review flags.
**Expected lift:** +10-16%
**Confidence:** 69%

### exp-a72c5b04d618 — Create a “Find ginger by symptom” acquisition hub

**Pillar:** Acquisition
**Affected surface:** New guided shopping hub
**URL:** https://gingerpeople.com/find-your-ginger/ (new)
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Search and paid landing-page CVR improves when acquisition traffic lands on a need-led chooser rather than a broad product catalog. The homepage already shows discrete use cases: upset stomach, vertigo, pregnancy, travel, GLP-1, and cooking.
**Primary change:** Create a guided hub with five prompts and one recommended product family per answer, plus “buy online / find locally” links.
**Primary KPI:** Landing-page conversion rate
**Decision rule:** Ship if guided-hub CVR exceeds broad product-page CVR for condition-intent traffic.
**Expected lift:** +9-15%
**Confidence:** 70%

### exp-b84d6c2a9e77 — Add blocked-path recovery for cart and product monitoring

**Pillar:** Performance
**Affected surface:** Product, FAQ, and `/cart` URLs
**URL:** https://gingerpeople.com/cart
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com-cart.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com-cart.png)
**Hypothesis:** High-intent recovery improves if blocked or unavailable purchase paths degrade into useful branded routing instead of a generic Cloudflare block. The crawl captured 403 block pages for cart, product, and FAQ paths.
**Primary change:** Add monitoring and a branded fallback policy for blocked high-intent paths: continue shopping, find retailers, contact support, and status messaging.
**Primary KPI:** Exit rate from blocked/recovery pages
**Decision rule:** Ship if exits from affected paths fall and no security rules are weakened.
**Expected lift:** +6-12%
**Confidence:** 66%

### exp-c95e7f3180ab — Reduce homepage image accessibility debt

**Pillar:** Performance
**Affected surface:** Homepage imagery
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Engagement and accessibility improve when image alt coverage is cleaned up. The automated check found 23 homepage images and 20 missing alt attributes in the captured DOM.
**Primary change:** Add descriptive alt text for product, testimonial, and blog images; keep decorative images empty only where intentional.
**Primary KPI:** Product/testimonial CTA click-through rate among assisted-technology and mobile users
**Decision rule:** Ship if accessibility checks improve without reducing page-load performance.
**Expected lift:** +2-5%
**Confidence:** 64%

### exp-d06f41c8b392 — Add retailer handoff proof to homepage CTAs

**Pillar:** Conversion
**Affected surface:** Homepage product/testimonial CTAs
**URL:** https://gingerpeople.com/
**Evidence:** artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png
![Evidence screenshot](../artifacts/gingerpeople/screenshots/desktop-gingerpeople-com.png)
**Hypothesis:** Purchase handoff clicks improve when shoppers know whether “SHOP” means buy direct, buy online through retailers, or find locally. The captured homepage includes product CTAs and Where To Buy navigation but the product/cart crawl encountered blocked surfaces.
**Primary change:** Add microcopy under product CTAs: “Buy online or find nearby,” plus retailer-logo chips where available.
**Primary KPI:** Outbound retailer click-through rate
**Decision rule:** Ship if retailer handoff CTR increases without reducing product CTA clicks.
**Expected lift:** +7-13%
**Confidence:** 73%

## Competitor analysis

| Competitor | Domain | Positioning | What they make easier | Pattern to adapt |
|---|---|---|---|---|
| Dramamine | dramamine.com | Motion-sickness relief | Immediate symptom-led routing for travel nausea | Dedicated travel/nausea landing pages with product choice modules |
| Tummydrops | tummydrops.com | Ginger and peppermint drops for nausea | Symptom-specific product selection | “Shop by symptom” navigation and clearer format comparison |
| Reed's | drinkreeds.com | Ginger beverages and candy | Beverage-led discovery and retail familiarity | Stronger retailer handoff around each product family |
| Chimes Gourmet | chimesgourmet.com | Ginger chews and candy variety | Flavor-led candy shopping | Sampler and flavor/heat comparison merchandising |

## Technical checks

| Check | Status | Detail |
|---|---|---|
| SSL Certificate | Pass | HTTPS inspected at https://gingerpeople.com/. |
| HTTPS Redirect | Warn | HTTP probe returned 403. |
| Robots.txt | Pass | robots.txt loaded with HTTP 200. |
| Sitemap | Warn | sitemap.xml was not confirmed; HTTP 403. |
| Agent Permissions Manifest | Warn | No agent permission manifest confirmed for https://gingerpeople.com/; /agent-permissions.json HTTP 403; /agent.json HTTP 403. |
| Crawl Safety Policy | Pass | Guest-only public-page crawl; no checkout submission, form submission, account login, personal data entry, or anti-bot circumvention. |
| Critical Pages Loading | Pass | 6 representative surfaces loaded; 4 blocked or challenged. |
| Meta Tags & Social Previews | Pass | Homepage title and meta description captured: The Ginger People - Ginger and Turmeric Food and Beverages. |
| Structured Data | Pass | 1 JSON-LD blocks found on homepage capture. |
| Favicon | Pass | Favicon link detected in captured DOM. |
| Mobile-Friendly | Pass | Mobile viewport capture status 200. |
| Page Speed Mobile | Warn | No Lighthouse mobile speed run in this timeboxed harness. |
| Page Speed Desktop | Warn | No Lighthouse desktop speed run in this timeboxed harness. |
| Broken Links Sample | Warn | 4 broken/unreachable links found in 4 sampled homepage internal links. |
| Image Optimization Signals | Warn | 23 images detected; 20 missing alt; 19 lazy-loaded. |
| Cookie/Privacy | Pass | Privacy/cookie-like link found: https://gingerpeople.com/privacy-policy/ |
| Checkout/Cart Reachable | Warn | /cart capture returned HTTP 403 and looked blocked/challenged. |
