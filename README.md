# Hue Riverside Café — Astro Landing

A fast, zero-JavaScript brochure site for a small riverside café in Hue, Vietnam — built with Astro 7 + Tailwind CSS 4. Menu and journal content live in typed Content Collections, every page ships its own SEO tags, and the landing page scores 92–100 on Lighthouse mobile (median 95 across 6 runs — see below).

**Live demo:** https://phanthequanghuy04-png.github.io/astro-hue-cafe-landing/

**Author:** Quang Huy Phan — Frontend Developer (React, TypeScript, Tailwind CSS, Node.js), Hue, Vietnam.

## Lighthouse

Real measurements with Lighthouse 13.7.0. Full reports: [`docs/screenshots/lighthouse-mobile.report.html`](docs/screenshots/lighthouse-mobile.report.html) and [`docs/screenshots/lighthouse-desktop.report.html`](docs/screenshots/lighthouse-desktop.report.html) (2026-12-04 local preview runs), plus the 2026-12-05 re-measurement JSONs ([run 1](docs/screenshots/lighthouse-mobile-2026-12-05-run1.json), [run 2](docs/screenshots/lighthouse-mobile-2026-12-05-run2.json), [run 3](docs/screenshots/lighthouse-mobile-2026-12-05-run3.json), [desktop](docs/screenshots/lighthouse-desktop-2026-12-05.json)).

|  | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| **Mobile** | **92–100 (median 95)** | **100** | **100** | **100** |
| **Desktop** | **100** | **100** | **100** | **100** |

Mobile, measured 2026-12-05 (three runs on the production build, served locally: **94 / 92 / 100** — median 94; combined with the builder's 2026-12-04 runs of 94 / 96 / 99, the six-run range is 92–100 with median 95):

![Lighthouse mobile scores: Performance 96, Accessibility 100, Best Practices 100, SEO 100](docs/screenshots/lighthouse-mobile-scores.png)

Desktop, measured 2026-12-05:

![Lighthouse desktop scores: Performance 100, Accessibility 100, Best Practices 100, SEO 100](docs/screenshots/lighthouse-desktop-scores.png)

Core Web Vitals (mobile, 2026-12-05 runs): **LCP 1.7s** (< 2.5s), **CLS 0** (< 0.1), **FCP 0.8s**, **TBT 40–350ms** (varies run to run — see note below). Shipped JavaScript on the landing page: **0 KB external JS bundle** — no framework, no client JS file at all (the mobile menu and form validation are a few lines of inline vanilla JS; the FAQ is a native `<details>` element).

> **Honesty note on the mobile score.** Mobile Performance is **not a stable 96** — it fluctuates 92–100 between runs because Total Blocking Time (40–350ms) varies with CPU throttling noise on this 0-JS page (the main-thread cost is style/layout, not JavaScript; the report shows 0 scripts, 1 stylesheet, no render-blocking resources). The hero image already uses `fetchpriority="high"` + eager loading, and there is no diagnosed code fix for the variance — so no single "96" is claimed here. **A live-URL PageSpeed run could not be done from this environment**: the PageSpeed Insights API returned HTTP 429 (shared daily quota exhausted) and headless Chrome here cannot reach the internet through the egress proxy, so the re-measurement ran against the production build served locally — verified byte-identical to the deployed `gh-pages` files (`index.html` and hero image md5 match the live URL). A PageSpeed Insights run from a normal network is still worth doing to confirm the live number.

## What I built

| Area | Details |
|---|---|
| Pages | `/` landing, `/menu` (8 dishes), `/menu/[slug]` (one page per dish), `/journal` (3 stories), `/journal/[slug]`, custom 404 |
| Content | Content Collections (`menu`, `posts`) with Zod schemas — title 15–70 chars, description 120–170 chars, publishDate, 1–8 tags. A post missing a required field **fails the build** (verified) |
| SEO | Per-page title/description/canonical/OG image, `Seo.astro` component, JSON-LD `Restaurant` (+ `Article` on posts), `@astrojs/sitemap`, `robots.txt`, RSS feed — all return 200; 15/15 unique titles and descriptions |
| Images | `astro:assets` (AVIF/WebP via Sharp), responsive `srcset`, hero `fetchpriority="high"`, lazy loading below the fold, full alt text |
| Performance | 0 KB external JS bundle (only a few lines of inline vanilla JS), 26 KB CSS (6 KB gzip), `content-visibility` on below-fold sections, system font stack (no webfont downloads) |
| Accessibility | Skip link, semantic landmarks, one H1 per page, visible `:focus-visible` outlines, real `<label>`s on every form field, 24px+ touch targets, keyboard-tested mobile menu |
| Booking form | Validated client-side; posts to Formspree when a form ID is set in `src/data/site.ts` (free), otherwise shows a "call us" note instead of failing silently |

## Stack

Astro 7.4.14 · Tailwind CSS 4.3.5 (CSS-first `@theme`) · TypeScript (strict) · Content Collections + Zod · `@astrojs/sitemap` · `@astrojs/rss` · Sharp · GitHub Pages (free hosting)

## Run it

Requires Node.js **>= 22.22.3**.

```sh
npm install
npm run dev     # local dev server at http://localhost:4321
npm run build   # production build into ./dist/
npm run preview # serve the production build locally
```

Optional checks (needs the preview server running on port 4321):

```sh
npm run check:responsive  # Playwright: no horizontal overflow at 360/768/1440px, mobile menu, FAQ, form validation
```

## Project structure

```text
src/
  assets/            # original photos (generated for this demo), optimized by astro:assets
  components/        # Header, Hero, TrustBar, MenuCard, MenuHighlights, WhyUs,
                     #   Testimonials, Pricing, Faq, BookingForm, PostCard, Seo, Footer
  content/
    menu/            # 8 dishes (Markdown + Zod schema)
    posts/           # 3 journal stories (Markdown + Zod schema)
  content.config.ts  # collection definitions (Content Layer API + glob loader)
  data/site.ts       # single source of truth: name, address, hours, SEO, form ID
  layouts/Base.astro # <html>, <Seo>, header/footer, JSON-LD
  pages/
    index.astro      # landing page
    menu/index.astro + menu/[slug].astro   # getStaticPaths demo
    journal/index.astro + journal/[slug].astro
    rss.xml.ts       # RSS feed
    404.astro
  styles/global.css  # Tailwind 4 theme, brand palette, focus + FAQ styles
public/
  robots.txt  favicon.svg  og-*.jpg       # per-page Open Graph images
docs/screenshots/    # Lighthouse reports + responsive screenshots
scripts/check-responsive.mjs  # Playwright responsive + interaction checks
```

## Deploy

The live demo is served from GitHub Pages: the production build (`npm run build`) is published to the `gh-pages` branch. To redeploy after changes:

```sh
npm run build
# publish ./dist to the gh-pages branch (e.g. with `git subtree` or a small deploy script)
```

To deploy the same code elsewhere, set `base` in `astro.config.mjs` to `undefined` (and update `site.base` in `src/data/site.ts`) if the host serves the site at a root domain — Cloudflare Pages and Vercel both work with a plain `npm run build`. (A GitHub Actions workflow can replace the manual `gh-pages` publish once the repo token has the `workflow` scope.)

> **Cloudflare Pages (approved deploy target, not done yet):** the approved target is Cloudflare Pages (free, allows commercial use, clean root-domain URL), but this environment has no `wrangler` installed and no Cloudflare login, so the live demo stays on GitHub Pages for now. Moving it needs a browser/agent session that can log in to Cloudflare — the only code change needed is `base: undefined` in `astro.config.mjs` + `site.base` in `src/data/site.ts` (see above).

To connect the booking form, create a free form at [Formspree](https://formspree.io) and paste its ID into `formspreeId` in `src/data/site.ts`.

## Notes

- Demo content is fictional, written for this portfolio piece.
- All copy is original English, written for this demo — no template copy was reused.
- The café, address, phone number, reviews and testimonials are invented for the demo.
- Photos were generated for this demo; `astro:assets` converts them to AVIF/WebP at build time.
