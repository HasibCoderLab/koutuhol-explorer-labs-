# Koutuhol Explorer Labs — কৌতূহল Explorer Labs

A bilingual (Bangla-first, English via `next-intl`) science & curiosity media site.
**Question. Explore. Discover.**

Built with Next.js 16 (App Router, Cache Components + Partial Prefetching), React 19,
Tailwind CSS v4, shadcn/ui on Base UI, `react-icons`, Motion, React Hook Form + Zod,
Resend, and a client-only 3D space scene built with `three`, `@react-three/fiber` and
`@react-three/drei`.

- Bangla (default): `/bn`
- English: `/en`
- Dark theme only (no light mode, no theme toggle)

---

## Getting started

Requirements: Node.js 20.9+ and pnpm. (`pnpm test` uses Node's native TypeScript type stripping and needs Node.js 22.18+.)

```bash
pnpm install
cp .env.example .env.local   # optional for local dev; forms need Resend keys to send
pnpm dev
```

Open <http://localhost:3000> — it redirects to `/bn` (or `/en` by browser language).

### Scripts

| Command          | What it does                                  |
| ---------------- | --------------------------------------------- |
| `pnpm dev`       | Start the development server                  |
| `pnpm build`     | Production build                              |
| `pnpm start`     | Serve the production build                    |
| `pnpm lint`      | ESLint (`eslint-config-next`)                 |
| `pnpm test`      | Validation/security unit tests (`node:test`)  |
| `pnpm typecheck` | TypeScript with `--noEmit`                    |

### Environment variables

Copy `.env.example` to `.env.local` and fill in what you need:

| Variable                      | Purpose                                                                 |
| ----------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`        | Canonical origin for metadata, Open Graph, sitemap and robots.          |
| `NEXT_PUBLIC_YOUTUBE_URL`     | The YouTube channel link (header, hero, footer, JSON-LD).               |
| `RESEND_API_KEY`              | Resend API key for the question and contact forms (required).           |
| `RESEND_FROM`                 | Verified sender address on a Resend domain (required; no fallback).     |
| `CONTACT_TO_EMAIL`            | Inbox receiving question + contact submissions (required).             |
| `NEXT_PUBLIC_ADS_ENABLED`     | Reserved: ads stay off and render nothing unless `"true"` + real ad content. |

All three Resend values are required; sender and recipient are read only from
`RESEND_FROM` and `CONTACT_TO_EMAIL` (there is no hardcoded fallback sender).
Without them the forms stay fully validated on the client, and the API returns
`503 { code: "not_configured" }`, which the UI shows as a localized, honest message
("Message delivery is not configured yet…"). Nothing pretends to send.

#### YouTube link — one place only

The channel URL is stored in one place (`NEXT_PUBLIC_YOUTUBE_URL`, read by `src/content/site.ts`). Leave it empty until the real Koutuhol Explorer Labs channel exists: while it is empty, YouTube buttons and the JSON-LD `sameAs` field stay hidden. No other social link is shown; add real URLs to `siteConfig.socialLinks` only when they exist.

---

## Project structure

```
content/stories/<slug>/{bn,en}.mdx   Story MDX (frontmatter + body)
content/blog/<slug>/{bn,en}.mdx      Blog MDX (frontmatter + body)
messages/{bn,en}.json        All UI copy (nav, sections, forms, metadata, errors)
public/brand/                Logo mark / lockup crops + OG image (YT-Logo-Same.png)
public/textures/             2K planet textures (Solar System Scope, CC BY 4.0) + CREDITS.txt
public/space/starfield.svg   Static CSS fallback star layer
src/app/[locale]/            Localized pages (bn, en)
  page.tsx                   Home (hero + 5 sections)
  explore/ categories/ categories/[slug]/ blog/ blog/[slug]/ stories/[slug]/
  about/ research-policy/ contact/ not-found.tsx  error.tsx  [...rest]/page.tsx
src/app/api/messages/route.ts  POST endpoint for question + contact forms
src/app/sitemap.ts robots.ts   SEO routes (sitemap includes MDX story/blog URLs)
src/components/home/         Home sections (hero, documentaries, shorts, categories, research, question)
src/components/content/      ContentCard, article header, sample notice, references, related
src/components/ads/          Empty, reserved ad slot components (invisible by default)
src/components/space/        Client-only 3D scene (canvas, sun, planets, particles, asteroids, comets)
src/components/forms/        QuestionForm, ContactForm + shared status parts
src/components/ui/           shadcn/ui primitives (Base UI, icons from react-icons)
src/content/                 Typed content data (categories, topics, research tiers, site)
src/lib/content/             MDX registry, types, lookup helpers, labels
src/i18n/                    next-intl routing / navigation / request config
src/lib/                     Metadata helper, JSON-LD builder, Zod schemas, fetch wrapper, CTA styles, cached time
src/proxy.ts                 next-intl middleware
```

### Routes

- `/bn`, `/en` — home page
- `/explore` — sample stories + searchable/filterable upcoming topics
- `/categories`, `/categories/[slug]` — all eight categories and per-category pages (statically generated for every slug × locale)
- `/blog` — searchable/filterable blog listing
- `/blog/[slug]` — blog article detail page (MDX)
- `/stories/[slug]` — story detail page (MDX, video slot, claim tier, references, related)
- `/about`, `/research-policy`, `/contact` — story/values/palette, three research tiers + process, contact form
- Unknown paths inside a locale render the localized 404.

---

## Editing content

All content lives in typed modules under `src/content/`:

- **Categories** (`categories.ts`): eight pillars; the first three in `featuredCategoryIds`
  (Human Science & Psychology, What If? & Hypothetical Science, Real-World Mysteries)
  get the featured card treatment. Each has a CSS-only `art` description and a `react-icons/lu` icon key.
- **Topics** (`topics.ts`): every entry is a planned topic with `status: "coming-soon"`.
  The home "Latest Documentaries" and "Shorts" sections and the category/explore lists read
  from here. No invented video IDs, view counts, dates or links are stored — do not add
  them until the videos are actually published.
- **Stories & blog (MDX)**: long-form content lives under `content/stories/<slug>/{bn,en}.mdx` and
  `content/blog/<slug>/{bn,en}.mdx`. Each file exports `frontmatter` (slug, kind, locale,
  category, title, summary/excerpt, claimType, sample, references, optional youtubeId,
  featuredImage, publishedAt, readingMinutes) plus the MDX body. Add both locale files and
  register them in `src/lib/content/registry.ts`; listings, detail pages, related content,
  sitemap and metadata pick them up automatically. `src/lib/content/` holds the types and
  lookup helpers. The only published entries right now are one clearly marked sample story
  and one sample blog post (`sample: true`, shown with a “Sample” badge and notice).
- **Research tiers** (`research.ts`): Established Fact / Hypothesis / Speculation with
  bilingual labels, descriptions and accent colours.
- **Site config** (`site.ts`): brand names, tagline, URLs, future social links, texture credit.

UI strings are in `messages/bn.json` and `messages/en.json`. When adding a key, add it to
both files — TypeScript checks message keys used with `useTranslations`/`getTranslations`.
Each claim tier keeps its colour (cyan = fact, blue = hypothesis, purple = speculation) on
the home band and the research policy page.

---

## 3D space background

`src/components/home/hero-section.tsx` sits over `<SpaceBackdrop />` (mounted from the home
page). The scene is composed with the Sun and planets on the right (desktop) or upper area
(phones) so the hero copy column stays clear; planets keep their natural texture colours,
while branding colours are used for stars, nebula glow and UI.

Highlights:

- Sun with slowly rotating textured sphere + animated shader corona, eight planets, Saturn's
  rings (UV-remapped from the Solar System Scope radial strip), Earth's atmosphere and orbiting Moon.
- Layered shader stars, a slowly rotating spiral galaxy in brand colours, the Milky Way band,
  fbm-shader nebula planes, instanced low-poly asteroids that drift toward the camera along the
  outer screen edges (never over the hero text), and occasional shader-tailed comets.
- Gentle camera parallax from pointer position and scroll.

Performance & accessibility:

- The scene component is **client-only** and code-split (`next/dynamic` with `ssr: false`),
  mounted from a short timer chain in a client effect after the hero text has painted
  (deferred decision → WebGL probe → scene chunk).
- **Lower detail on phones or ≤ 4 logical cores**: fewer stars/galaxy points/asteroids/nebula,
  lower geometry segments, no MSAA, DPR capped at 1.25 (vs 1.75 on desktop).
- **Pauses** (`frameloop="never"`) when the hero scrolls out of view (IntersectionObserver) or
  the tab is hidden (`visibilitychange`).
- **`prefers-reduced-motion: reduce`**: the 3D scene is never mounted; the static CSS starfield
  and reveal overrides keep the page calm and readable. Motion listens live for changes.
- **No WebGL / context loss / runtime error**: an error boundary and context watcher unmount the
  canvas so the static CSS space layer remains. A `<noscript>` rule keeps reveal blocks visible.
- The scene fades in over 1.4s once textures resolve, so the static CSS background is always
  visible underneath (the WebGL canvas is transparent).

Scene math helpers live in `src/components/space/space-math.ts`. The ESLint config disables
React Compiler's `immutability`/`refs` rules only for the imperative three.js modules inside
`src/components/space/`.

---

## Forms & validation

- Validation: each form has ONE strict Zod schema in `src/lib/validation.ts`
  (discriminated by `kind: "question" | "contact"`). The same factories power
  client-side validation (localized messages from `Forms.errors.*`) and server-side
  validation in `src/app/api/messages/route.ts`. Input is trimmed, min/max lengths
  are enforced, email is strict, categories use the allowlist, unknown fields and
  control characters are rejected, and the server always re-validates.
- Forms: `QuestionForm` (home `#ask`) and `ContactForm` (contact page) use React Hook
  Form + `zodResolver`, Base UI Select via `Controller`, a hidden `website` honeypot,
  inline errors, an in-flight double-submit guard, a `submissionId` idempotency key,
  `aria-live` success panel, `sonner` toast and a localized privacy note under the form.
- API security: `POST` only (`405` otherwise), same-origin `Origin` check (`403`),
  JSON content type (`415`), 16 KB body limit (`413`), strict schema validation (`400`),
  honeypot (silent `200`), minimum 3-second fill-time check (`429 too_fast` with
  `Retry-After`), per-IP rate limit (5 requests / 10 min, `429 rate_limited` with
  `Retry-After`), and a double-submit guard: client in-flight lock, in-memory
  `submissionId` claim (repeat gets silent `200` with no second email), and Resend's
  `Idempotency-Key` (same submission id + payload is deduplicated by Resend for 24 h,
  which also covers retries landing on another serverless instance). In-memory rate
  limiting/duplicate tracking is best-effort and **not reliable on Vercel**
  (serverless instances/cold starts); configure Vercel Firewall or a shared store
  such as Upstash Redis for production-grade rate limiting (do not add a package
  without approval).
- Email: sender/recipient come only from `RESEND_FROM` / `CONTACT_TO_EMAIL`;
  visitor email is used only as `replyTo`; no auto-reply; all user content is escaped
  in the HTML body; headers are sanitized; Resend errors return a friendly localized
  message without internal details and logs never include visitor data.
- API behavior: `400 invalid`, `403 forbidden`, `413 too_large`, `415 invalid`,
  `429 rate_limited`, `429 too_fast`, `503 not_configured` (missing env),
  `502 send_failed`, `200 ok`.
- Update `.env.local` to actually receive mail; you can POST JSON such as
  `{ "kind": "question", "name": "...", "email": "...", "category": "what-if", "question": "...", "website": "", "formStartedAt": 1700000000000, "submissionId": "manual-test-12345" }`
  with a matching `Origin` header and `Content-Type: application/json`.
  `formStartedAt` is the client timestamp in ms and must be at least 3 seconds old.

---

## Cache Components, i18n & Next.js notes

- `next.config.ts` keeps `cacheComponents: true` and `partialPrefetching: true`. They work
  with `next-intl` because `src/i18n/request.ts` reads the locale with `next/root-params`.
  If a future `next-intl` upgrade breaks this, turn both flags off and note it in the PR.
- Under Cache Components, route handlers and pages must not export `runtime`/`dynamic`/
  `revalidate` segment config. **Do not call `new Date()` directly in server components** —
  use `getCurrentYear()` / `getBuildTimestamp()` from `src/lib/site-time.ts` (cached with
  `"use cache"`), e.g. for the footer year and sitemap timestamps.
- Client-side filter UIs avoid `useSearchParams` on purpose so pages remain static. If you add
  it, wrap the component in `<Suspense>`.
- `[...rest]` catch-all delegates unknown paths inside a locale to the localized 404.
- Long-form MDX content is loaded through `src/lib/content/registry.ts` (static imports, no
  runtime filesystem access) and rendered with the styled components in `src/mdx-components.tsx`.
  Story/blog detail pages emit Article JSON-LD; the layout emits Organization + WebSite JSON-LD.
- Vercel Analytics and Speed Insights are included in the root layout.

---

## Design tokens

Dark theme only. Brand palette (defined in `src/app/globals.css`):

| Token           | Hex       |
| --------------- | --------- |
| Deep Space      | `#050711` |
| Midnight Navy   | `#0B1024` |
| Electric Cyan   | `#00D9FF` |
| Neon Blue       | `#168BFF` |
| Explorer Purple | `#A855F7` |
| Magenta         | `#D946EF` |
| Pure White      | `#F8FAFC` |
| Muted Silver    | `#9CA3AF` |

Signature gradient: Cyan → Blue → Purple. Typography: Hind Siliguri (bn headings) +
Noto Sans Bengali (bn body); Space Grotesk (en headings) + Inter (en body). Utility classes
such as `.text-gradient-brand`, `.glass-panel`, `.static-space`, `.stars-layer` and
`.hero-rise` live in `globals.css`. Shared CTA styles come from `brandButton()` in
`src/lib/button-styles.ts`.

---

## Credits

- Planet, Moon, Saturn ring and Milky Way textures: [Solar System Scope](https://www.solarsystemscope.com/textures/),
  licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See
  `public/textures/CREDITS.txt`; attribution is also shown in the site footer.
- Icons: [react-icons](https://react-icons.github.io/react-icons/) (Feather via `react-icons/lu`, Simple Icons via `react-icons/si`).
- UI primitives: [shadcn/ui](https://ui.shadcn.com/) on [Base UI](https://base-ui.com/).
- Fonts: Google Fonts via `next/font` (Hind Siliguri, Noto Sans Bengali, Space Grotesk, Inter).
