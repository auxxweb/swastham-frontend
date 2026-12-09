# Swastam Interiors — website

Marketing site for Swastam Interiors LLP (Edayar Industrial Area, Kochi), built with React 19, Vite and React Router. Every route is prerendered to static HTML at build time. The output is a plain static folder that works on GitHub Pages, Netlify, Cloudflare Pages or any static host.

## CMS, publishing and related repositories

- Content can be managed in **Swastam Studio** ([swastham-adminpanel](https://github.com/auxxweb/swastham-adminpanel)) through the API ([swastham-backend](https://github.com/auxxweb/swastham-backend)). Set `VITE_API_URL` to connect.
- Without it, or whenever the API is down, the site shows its complete built-in content from `src/data/fallback/`. See [docs/FALLBACK_SYSTEM.md](docs/FALLBACK_SYSTEM.md).
- `.github/workflows/pages.yml` tests, builds and publishes the site to GitHub Pages on every push to `main`.
  - `BASE_PATH` (default `swastham-frontend`) lets it run as a project site at `https://auxxweb.github.io/swastham-frontend/`. Set it to `/` with a custom domain.
  - See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
- The homepage villa 3D walkthrough is fixed in code (`src/config/villaJourney.js`) and isn't managed in the CMS.
- `npm test` runs the fallback tests. `npm run export:fallback` regenerates the backend's seed data; it needs the backend repo checked out next to this one as `../backend`.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 (client-rendered, hot reload)
npm run build      # client bundle + SSR bundle + prerender → dist/
npm run preview    # serve dist/ at http://localhost:4173
npm run lint       # oxlint
npm run images     # regenerate responsive images from assets-src/
```

Requires Node 20 or newer.

## How the build works

1. `vite build` builds the client bundle into `dist/`.
2. `vite build --ssr src/entry-server.jsx` builds a server renderer into `dist-ssr/`.
3. `scripts/prerender.mjs` renders every route to `dist/<route>/index.html` and also writes:
   - `dist/404.html`
   - `sitemap.xml`
   - `robots.txt`

   It then deletes `dist-ssr/`.

Every page reaches crawlers and no-JS visitors with its full content, titles, meta tags and JSON-LD. In the browser, React hydrates the markup only when it was rendered for the current URL. If it was not, for example when a host's SPA fallback serves another page's HTML, React renders the page fresh instead.

New routes go in **`src/routes.jsx`**. Prerendered URLs are listed in **`scripts/prerender.mjs`**: services, project collections and blog posts are added automatically from the data files.

## Environment

Copy `.env.example` to `.env` if you need to override either value. `.env` files are git-ignored. Never commit real credentials.

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_SITE_URL` | Canonical origin for canonical tags, sitemap, Open Graph | `https://swastaminteriors.com` |
| `VITE_GOOGLE_SCRIPT_URL` | Google Apps Script web-app URL that stores form submissions | read at runtime from `public/form-config.json` |

## Forms

The contact, careers (with CV upload) and newsletter forms POST JSON to the same Google Apps Script web app the previous site used. The payload is `{ formType, submittedAt, pageUrl, ...fields }`, and the field names are unchanged, so the existing sheet keeps working.

- **Endpoint:** `public/form-config.json`, or `VITE_GOOGLE_SCRIPT_URL` at build time.
- **Request:** sent as `text/plain` so the browser makes no CORS preflight.
- **Success:** shown only when the script returns JSON. A response of `{"ok": false}` or `{"result": "error"}`, or any network or HTTP error, shows an error message with phone and WhatsApp fallbacks.
- **Spam protection:**
  - a hidden honeypot field (`website`)
  - a minimum fill time of 2.5 s
  - client-side validation of phone, email and CV type and size (PDF/DOC/DOCX, 5 MB maximum)

After deploying, send one real test enquiry and confirm it lands in the sheet.

## Content

All copy and business data lives in `src/data/`:

| File | Contents |
| --- | --- |
| `site.js` | Company details (address, phones, email, Instagram, map), navigation, WhatsApp link builder |
| `services.js` | Services, service groups, turnkey and process steps |
| `projects.js` | Project collections and individual projects (see "Before launch") |
| `content.js` | Values, manufacturing stages, testimonials, FAQs, careers, form options |
| `blogs.js` | Journal posts |
| `legal.js` | Privacy policy and terms |
| `images.js` | Image registry: alt text, gallery category, caption |

### Images

Source images live in `assets-src/projects/` and `assets-src/brand/`. Running `npm run images` writes:

- AVIF, WebP and JPG at 480, 800 and 1024 px to `public/images/projects/`
- trimmed logos, the OG share image and app icons to `public/images/brand/`
- `src/data/image-meta.json`, which holds the intrinsic size and dominant colour used for placeholders

To add a photo:

1. Drop it into `assets-src/projects/`.
2. Run `npm run images`.
3. Register it in `src/data/images.js`.

Use real Swastam work only.

## The villa journey ("From Structure to Soul")

The home page's pinned scroll journey is configured in `src/config/villaJourney.js`: chapter timings, copy, scroll length and frame paths.

**Current state:** the photorealistic Blender render has not been delivered yet. The journey runs on a procedural illustrated walkthrough (`src/animation/villa/`). It is drawn live on canvas and labelled on screen as an "Illustrative visualisation".

**When the render arrives:**

1. Follow [`docs/villa-frames.md`](docs/villa-frames.md) to export and place the frames.
2. Set `frames.desktop.count` and `frames.mobile.count`.

Captions, the chapter rail, preloading and the fallback all keep working. If frames fail to load, the illustration takes over automatically.

**Reduced motion and low-power devices:** visitors with reduced motion enabled, or on low-power devices, get a static four-image version. Screen readers get a chapter list.

## Deployment

### GitHub Pages (current host)

`.github/workflows/deploy.yml` builds the site and publishes `dist/` with GitHub Actions on every push to `main`. To enable it:

1. Go to **Repository → Settings → Pages → Source** and choose **GitHub Actions**.
2. Keep the custom domain `swastaminteriors.com`. `public/CNAME` carries it into the build.
3. Push to `main`.

GitHub Pages serves `404.html` for unknown URLs, and every real route has its own `index.html`, so no SPA redirect hack is needed.

### Other static hosts

- **Build command:** `npm run build`
- **Output directory:** `dist`
- Do **not** enable "rewrite all routes to index.html". Prerendered folders already cover every route, and `404.html` handles the rest.

## Before launch

- **Project details.** The projects in `src/data/projects.js` were carried over from the live site: names, clients, areas, durations and years. Several of their photos do not match the project type, so confirm each project with the team, or set `published: false`, before launch.
- **Commercial imagery.** The commercial and office service pages currently use residential renders. Replace them with real commercial photography when available.
- **Manufacturing photography.** The four manufacturing stages use line diagrams because there are no factory photos yet. Set `photo` on each stage in `content.js` once photos exist.
- **Forms.** Send a test enquiry, a careers application with a CV, and a newsletter signup, then confirm each one arrives in the sheet.

## Project structure

```
src/
  animation/villa/   canvas renderer: procedural scene + frame-sequence loader
  components/        layout, home sections, forms, ui primitives, gallery, villa
  config/            villa journey configuration
  data/              all content (see above)
  lib/               seo/head manager, JSON-LD schema, form submission, motion hooks
  pages/             one file per route
  styles/            tokens, base, components, sections, villa, pages
scripts/             image optimisation, prerender
dev/                 local QA scripts (Playwright) — not part of the build
```
