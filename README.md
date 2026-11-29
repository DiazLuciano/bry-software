# Bry Software — landing page

Static, single-page site for Bry Software. Plain HTML, CSS and vanilla JavaScript: no framework, no bundler, no build step. Netlify serves the repository root directly.

## Structure

```
index.html                  Page markup (Spanish default)
css/style.css               All styles, mobile-first, 768px / 1024px breakpoints
js/i18n.js                  Language loading, DOM translation, localStorage
js/script.js                Mobile menu, active nav, carousel, Netlify form
locales/es.json             Spanish copy (default)
locales/en.json             English copy (same keys as es.json)
netlify.toml                Publish root, security + cache headers
favicon.ico                 Root fallback for clients that request /favicon.ico
assets/                     Product mockups and OG image
brand/                      New logo masters, web-sized derivatives, icons, manifest
```

## Brand assets

The current brand package lives in `brand/`: `logo.png` / `logo-dark.png` (white wordmark, for dark surfaces), `logo-light.png` (dark wordmark, as delivered), `bry-symbol.png` (1024×1024), `bry-profile.png`, and `icons/` (favicons, Apple touch icon, PWA icons and `site.webmanifest`). The masters are 1420×570 transparent PNGs; `brand/README.md` documents the extraction.

The header uses `brand/logo-light-web-320.png`, a 320px web derivative with the `Bry` and `SOFTWARE` lines set to the brand navy (`#0B0E1C`). The delivered `logo-light.png` keeps the `SOFTWARE` line white, so it disappears on a white header; the web derivative fixes only that contrast. The footer uses `brand/logo-white-320.png`, and the About signature uses `brand/bry-symbol-96.png`. Full-size masters stay in `brand/` for future use; the page never loads them.

Header logo heights are 50px (mobile), 54px (768px) and 60px (1024px+); the footer logo is 56px. `assets/og-bry-software.png` is rendered from the white web logo. Favicons and the manifest are linked from `brand/icons/`; a copy of the favicon also sits at the repository root for clients that request `/favicon.ico` directly.

## Run locally

Translations are fetched with `fetch()`, so the page must be served over HTTP — opening `index.html` with `file://` will not load the locale files.

```bash
cd bry-software
python -m http.server 8137
# open http://127.0.0.1:8137/
```

## Deploy to Netlify

1. Push this folder to a Git repository and connect it in Netlify, or drag the folder into the Netlify dashboard.
2. Build command: leave empty. Publish directory: `.` (already set in `netlify.toml`).
3. After the first deploy, open **Forms** in the Netlify dashboard and confirm the `contacto` form was detected.
4. Add a form notification (email or Slack) so submissions reach you.

The form works without JavaScript (Netlify's default success page). With JavaScript it submits via `fetch` to `/`, shows an inline success message, and keeps an email fallback on failure.

## Editing translations

- Every translated element uses a `data-i18n` key. Images use the same attribute and receive the value as `alt`.
- Placeholders use `data-i18n-placeholder`; `aria-label` and `aria-roledescription` use `data-i18n-aria-label` / `data-i18n-aria-roledescription`.
- Both locale files must keep exactly the same keys. `hero.headline`, `projects.items.0.title`, etc. are resolved by dot path.
- The Spanish copy is also hardcoded in `index.html` as a no-JS/first-paint fallback. When you edit `locales/es.json`, update the matching HTML text too, so the two never drift.
- Default language is always Spanish. The browser's `Accept-Language` is deliberately ignored. A saved choice lives in `localStorage` under `bry-lang`.
- Adding a language: add the code to `SUPPORTED` in `js/i18n.js`, create `locales/<code>.json` with identical keys, and add a button in both language switchers.

The page sets `<html lang>` and updates the title, meta description and Open Graph/Twitter titles on switch. `{year}` inside `footer.copyright` is replaced at runtime.

## Replace before launch

These are placeholders or representative content, not real client material:

- **Email:** `hola@brysoftware.com` (contact section, footer, form fallback, JSON-LD).
- **Social links:** `https://www.linkedin.com/company/bry-software` and `https://github.com/bry-software`.
- **Project case studies:** the three projects and their descriptions are illustrative examples. Replace them with real work (and real images) or label them as examples.
- **Testimonials:** "Laura G.", "Martín R." and "Carolina S." are fictional placeholders. Replace them with approved client quotes and correct roles, or remove the section.
- **Project images:** `assets/proyecto-*.svg` and `assets/hero-producto.svg` are custom SVG mockups drawn for this build. Swap them for real screenshots when available; keep the same aspect ratio (1200×800 for projects, 1200×900 for the hero) or adjust `aspect-ratio` in CSS.
- **OG image:** `assets/og-bry-software.png` is Spanish-only. Make `og:image` an absolute URL once the domain is known, and add a canonical link.

`DESIGN.md`, `LICENSE` and this README are served publicly because Netlify publishes the root. Move them out of the publish directory if you prefer.

## Design system

The site follows `DESIGN.md`: indigo palette (`#4f46e5` primary, `#312e81` strong, `#c7d2fe` soft, `#eef2ff` surface, `#1e1b4b` text), Geist typography, 4/8/12/16/24/32/48 spacing, 8–12px radii plus pill controls, and restrained motion. The supplied logo's purple → blue gradient is used only in the brand mark and product mockups.

Breakpoints are exactly `768px` and `1024px`. The header collapses into an accessible disclosure menu below 1024px. The carousel uses native CSS scroll-snap for touch/swipe, with arrow buttons, dots, Home/End/arrow keys and a polite live region; it has no autoplay. Reduced-motion preferences disable smooth scrolling and transitions.

## Checks performed

- ES/EN locale key parity: 104 keys each; every `data-i18n` key resolves.
- axe-core 4.10.2 (WCAG 2.0/2.1/2.2 A + AA): 0 violations at 1440px and 390px, menu open and closed.
- No horizontal overflow at 320, 390, 768, 1024 and 1440px.
- Language persistence, rapid EN→ES switching, carousel arrows/dots/keyboard, mobile menu Escape/link focus, form pending/success/error states tested in a real browser.
- Form markup includes `data-netlify="true"`, `netlify`, `method="POST"`, matching hidden `form-name`, and a `bot-field` honeypot.
