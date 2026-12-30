# DECISIONS.md — running decision log

Append every decision Ambrose makes in-session. Newest at the bottom.

## 2026-08-15 — Phase 0/1 build session

**Decisions made by Ambrose:**
- D-001: Website Supabase project is `ihurvtxmcyahvtcydmnf` (privatestock.co website; separate from PSM).
- D-002: Migration applied via Supabase CLI (`supabase login` + `link` + `db push`) after the MCP OAuth client was rejected ("Unrecognized client_id"); CLI stays the applier for now.
- D-003: Service role key handled by Ambrose only — Vercel env (`SUPABASE_SERVICE_ROLE_KEY`, Production + Preview, Sensitive) and local `.env.local`. Never in chat or committed files.

**Implementation choices made by Claude (flag to Ambrose if wrong):**
- I-001: Env naming follows current Supabase convention: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (matches PSM's publishable-key naming).
- I-002: `/admin` auth = email + password sign-in (Supabase Auth user created in dashboard) + `ADMIN_ALLOWED_EMAILS` env allowlist (default `ambrose@privatestock.co`). Magic links skipped for now (preview-URL redirect allowlisting friction).
- I-003: Brand Book pre-rendered to 44 committed JPEGs (`public/brand-book/`, ~9.5 MB) via `scripts/render-brand-book.mjs`; re-run the script when the PDF changes.
- I-004: Newsletter code format `PS15-XXXXXX` (unambiguous alphabet); Stripe promotion-code creation stubbed (`stripe_promotion_code_id = 'stub_pending_stripe'`) until `STRIPE_ENABLED=true` in phase 3. Duplicate signups return the existing code.
- I-005: Rewards waitlist uses the standard persona `Website Sign-up – Private Stock` per kickoff item 7 (supersedes the earlier `rewards-waitlist` tag idea in decision 5 of the build plan).
- I-006: Placeholder brand accents/taglines in `lib/brands.ts` and placeholder wordmark logo (inline SVG, currentColor) until Drive logo files land in `public/brand-assets/`.
- I-007: Hero hover-swap keeps the swapped asset while the cursor is over the nav item OR the hero itself; reverts ~600ms after leaving (reconciles build-plan decision 8 with the docx wording).
- I-008: `product_availability` PK uses `variant text not null default ''` (build-plan §4 version, which supersedes the generated-column sketch in PS-MANAGEMENT-CONTEXT §6).
- I-009: Mock PSM rows live in the real website DB with fixed `00000000-…` UUIDs, gated by `MOCK_PSM_DATA=true`; the publish pipeline will delete/replace them.
- I-010: First-party analytics send only after explicit consent "Accept"; age-gate + consent cookies are the only pre-consent cookies.

## 2026-08-15 — Design correction session (lovable screenshots)

**Decisions made by Ambrose:**
- D-004: Reference design = docs/reference/lovable/ screenshots. Everything BELOW the hero adopts that design system (white ground, hairline rules, condensed uppercase type, navy captions, 6-col product grids). The HEADER/HERO stays exactly as built per guardrail #5 — do NOT adopt the screenshots' white header bar or their nav labels (ABOUT US / DISPENSARY LOCATIONS / …).
- D-005: The screenshots show a Kush League row; the brand allowlist exclusion still stands. Copy the layout language only, with the four allowlisted brands.

**Implementation choices (flag if wrong):**
- I-011: Condensed face = Oswald (next/font, weights 500–700); Cormorant serif removed. Caption color sampled as dark navy `#24334a` (token `--color-caption`, easy to adjust).
- I-012: Seed catalog renamed to screenshot-style product names (6 per brand; Savage Squad names invented in the same style — not visible in screenshots). Merch seed renamed to SKU-style codes (TS-03, JC-08, …) since the screenshots caption merch with codes.

## 2026-08-15 — Full audit pass (lovable refs + docx images)

- A-01 (header/logo): `public/brand-assets/` did NOT exist despite being referenced as the real logo location. Created placeholder badge files at the canonical paths (`private-stock-white.svg`, `private-stock-black.png` via scripts/render-logo-png.mjs) — dropping the real Drive exports in with the same filenames swaps them site-wide with no code change. Header logo enlarged; black variant wired to light-themed heroes. Fullscreen menu restructured to the docx Jeeter reference (X top-left + logo, left-aligned link column, IG/FB icons below).
- A-02 (hero): fixed stay-while-hovered bug — a swap now persists while the cursor is anywhere over the hero (mousemove cancels the pending revert); leaving the hero section is the single ~600ms revert trigger.
- A-03 (banner): rebuilt as inset rounded card with optional corner badge ribbon per the docx Jeeter "Summer Essentials" reference; migration 0002 adds `content_banners.badge_text`. Confirmed no banner renders above any hero sitewide.
- A-04 (intro): verified verbatim copy + media placeholder — no change.
- A-05 (flip-book): converted to a pop-out — inline cover preview + OPEN THE BRAND BOOK button opens a full-screen overlay with the 44-page flip book (per-page arrows, drag/touch, keyboard, single-page mobile).
- A-06 (brand grid): screenshot-compare passed (titles/SEE MORE/hairlines/6-col cards/navy captions, four allowlisted brands); correction — brand name in the section title now links to the brand page.
- A-07 (merch grid): landing section now multi-row (12 SKU-caption cards, matching the docx/lovable multi-row reference); SEE MORE -> /apparel verified.
- A-08 (news): verified — landing card row (image/excerpt/READ MORE -> per-post SEO page), SEE MORE -> /news index listing all published posts, each with its own SSG page. No change.
- A-09 (FOLLOW US): social buttons corrected to pill shape with icon + label per the docx reference STRUCTURE (IG + FB only), kept in the light design system; scrolling strip unchanged.
- A-10 (newsletter): rebuilt as the docx split reference — lifestyle photo left (placeholder slot for the tracksuit shot at /placeholders/newsletter-photo.svg), black panel right with large JOIN OUR NEWSLETTER, one-line copy, inline email + cream Subscribe; same subscribers/persona/discount flow; 15% one-time/non-stackable messaging present in section, popup, and consent line.
- A-11 (product cards/detail): all catalog cards now have zoom + CLICK FOR MORE INFO hover; detail layout flipped to docx Jeeter reference (name/details left, large image right); added colored INDICA/SATIVA/HYBRID chip via migration 0003 catalog_products.strain_type (seeded on all 24 products); Buy Now list (name + See Menu both link to the store's product menu) with region map on the right verified.
- A-12 (gates/popups): verified — shared 21+ cookie across brand subpaths with brand-styled gate on direct entry; consent banner gated behind the age gate; popup once-per-session regardless of dismiss/answer, permanent after subscribe, never over an unanswered gate. No change.

## 2026-08-15 — Brand-site recreation session

**Ambrose's override rules (supersede the reference sites):**
- D-006 (A): Brand pages use the GLOBAL PS header over the brand hero; original site navs are not recreated; sections flow as a one-pager. Internal section-jumps only if proposed and approved.
- D-007 (B): Nothing renders above any hero. The SSS star-ticker marquee moves directly BELOW the SSS hero.
- D-008 (C): Newsletter offer is 15% off merch & apparel (one-time, non-stackable) — Higher Self's live "25% OFF ALL MERCH" ticker copy corrected to 15%.
- D-009 (D): Reference sites' hardcoded store lists replaced by our live availability/locator components (brand-filtered, MOCK_PSM_DATA until the publish pipeline).
- D-010 (E): Brand pages end with the global site footer; reference footers absorbed. SSS compliance paragraph kept as a brand-page block above the global footer (legally required copy).
- D-011 (F): Media pulled directly from Ambrose's own live sites into public/brand-pages/{brand}/; unpullable assets get labeled placeholders (list in session summary).

**Implementation notes:**
- I-013: Assets recovered — SSS: all 11 (incl. hero video + poster + merch shots + 4 YouTube IDs from the live embed). Higher Self: 7 (lifestyle-hero, logo, category shots, merch banner, both lifestyle photos). Outfitters: hero + speakeasy photos (base64-embedded in the live HTML, decoded). MISSING: TerpKings white logo (text placeholder used), Outfitters collection product photos (live site itself uses placeholder cards).
- I-014: Brand fonts (approximations): Higher Self = Poppins + Caveat script; SSS = Archivo Black display + mono labels; Outfitters = Oswald ultra-letterspaced. Swap when brand font files land.
- I-015: contact_messages table (migration 0004, service-role only RLS) + POST /api/contact + /admin/messages list; Outfitters contact strip uses placeholder sales@privatestock.co + Chicago, IL until Ambrose confirms (fake info@outfitters.com / +1 312 555-0100 dropped).

## 2026-08-15 — Header redesign (solid white bar)

**Decisions made by Ambrose:**
- D-012: The header becomes a SOLID WHITE bar that SITS ABOVE the hero (not overlaying it), all content black — hamburger, `private-stock-black.png` badge, condensed uppercase nav — per `docs/reference/lovable/01-header-hero.png`. This **reverses decision 9 and the original guardrail #5** ("overlaid on a full-bleed hero … white text with per-asset light/dark theme switching") for every non-brand page. Nav labels and order are unchanged (BRANDS / STORE LOCATOR / YOUR REWARDS / login / cart) — the reference's own labels are still not adopted (D-004 stands).
- D-013 (clarification, mid-session): **Brand landing pages are EXCLUDED from D-012.** `/outfitters`, `/higherself`, `/terpkings`, `/savagesquadstrains` keep the transparent overlay header on a top-flush hero, including the per-asset light/dark theme switching. Because of this, decision 9's contrast logic is NOT dead and `lib/luminance.ts` + `content_heroes.theme` remain live — the solid bar simply never reads the flag.
- D-014: Product detail pages (`/products/[brand]/[slug]`) count as product pages, not brand pages — they get the white bar. (Assumed from Ambrose's own enumeration, which listed "brand pages" and "product pages" separately; flag if wrong.)

**Implementation choices (flag if wrong):**
- I-016: One `Header` component with `variant="solid" | "overlay"` (solid is the default) rather than two components, so the structure/labels/hover behavior physically cannot drift between the two treatments.
- I-017: Solid-bar metrics read off the reference proportionally: bar `h-16` mobile / `h-24` desktop, logo `h-10`/`h-14`, nav `text-[12px]` at `tracking-[0.16em]`, inner rail `mx-auto max-w-screen-2xl px-6 md:px-12` so the logo lines up with the section content below it (same rail as BrandGrid/Footer).
- I-018: In solid mode the header + hero are wrapped in a `flex flex-col` div that carries the page's `heightClassName`, so the bar and hero TOGETHER fill the intended height (e.g. `h-svh` on the landing page) instead of the hero pushing a full viewport below the bar. Overlay mode is byte-for-byte the old layout.
- I-019: Hero hover-swap preserved in both modes — the mousemove/mouseleave revert handlers moved from the `<section>` to that wrapper, so the hovered region is still "nav item + hero" and the ~600ms revert fires only when the cursor leaves both. Mobile still shows the default asset only.
- I-020: 404 gained the header (it previously had none) and is now `flex min-h-svh flex-col` with the dark panel as `flex-1`.

## 2026-08-16 — Mobile header + fullscreen menu

**Decisions made by Ambrose:**
- D-015: The closed header and the open menu must be positionally identical — the hamburger and the X occupy the exact same x/y, and the logo neither moves nor resizes when the menu toggles. Left cluster sits on the normal page gutter, not centered.
- D-016: Mobile sizing bumps — the closed-header logo adopts the size it rendered at inside the open menu, then BOTH grow 20%; fullscreen menu item text and the IG/FB icons also grow 20%. The hamburger/X glyph keeps its current size.
- D-017: The fullscreen menu becomes a LEFT DRAWER on mobile (~83% of viewport) over a dimmed page, instead of covering the full viewport. Menu items share the hamburger/logo left gutter; social icons stay below CONTACT. From `md` up it stays full-bleed as before.

**Implementation choices (flag if wrong):**
- I-021: Bar geometry (height, gutter, gap, icon box, logo size) now lives in `components/site/header-chrome.ts` and is imported by BOTH `Header` and `FullscreenMenu`. The two states drifted precisely because each hard-coded its own values; a single source makes re-drift impossible. `FullscreenMenu` takes the header `variant` so brand pages' overlay header stays matched too.
- I-022: The hamburger (`h-6 md:h-7`) and the X (`h-7 md:h-8`) were DIFFERENT sizes. D-015 (same position) requires one box, so both now use the hamburger's size — the X shrinks 4px. Flag if you wanted the larger glyph instead; the header bar was treated as the anchor since it matches the lovable reference.
- I-023: D-016 scoped to mobile. Menu logo was `h-16` (64px) → both header and menu are now `h-[4.8rem]` (76.8px = 64 × 1.2). Desktop is untouched: header stays `md:h-16` (64px) in a 112px bar, so the MENU's desktop logo dropped `md:h-24` → `md:h-16` to match the header (that also removes a desktop-side jump that existed before).
- I-024: The mobile bar grew `h-[72px]` → `h-24` (96px) because a 76.8px logo does not fit a 72px bar. Consequence: mobile heroes lose 24px of height (header + hero still total one viewport). Desktop bar unchanged at 112px.
- I-025: Menu item text `text-3xl`→`text-4xl` (30→36px) mobile, `md:text-4xl`→`md:text-[2.7rem]` (36→43.2px); social icons `h-6`→`h-[1.8rem]` (24→28.8px). Menu nav gutter `px-8 md:px-24` → `px-6 md:px-12` to sit on the same left gutter as the hamburger/logo.
- I-026: Drawer is `w-[83%] max-w-[26rem] md:w-full md:max-w-none` with a `bg-black/60` backdrop that closes on tap (mobile only). The max-width cap keeps it drawer-shaped on large phones/small tablets below the `md` breakpoint.

**Verified** (real render at true viewport widths via same-origin iframes, closed + open states measured simultaneously):
- 375 / 390 / 430px: hamburger and X rects IDENTICAL `[28, 36, 24, 24]`; header logo and menu logo IDENTICAL `[72, 9.6, 76.8, 76.8]` — zero movement on toggle.
- Logo fits the 96px bar with 9.6px clearance top and bottom; no horizontal overflow at any width.
- Menu items render at 36px, single line each (40px tall), widest right edge 176.8px inside a 298.8–356.9px drawer.
- Brand/overlay header (/outfitters at 375px) also matches between states, with its own geometry unchanged (104px row, 64px logo, 28px glyph).
- Desktop (1920px) header unchanged: 112px bar, 64px logo, 28px glyph, nav 12px.

## 2026-08-16 (later) — Header sizing correction

The first pass of D-015/D-016 got the anchor backwards and scaled the wrong text.
Ambrose's correction, which supersedes those entries:

- D-018: **The expanded menu's old row is the ANCHOR, not the header.** The closed
  header's hamburger + logo move to where the X + logo used to sit — 20px gutter
  on mobile / 40px desktop, `py-5`, no `max-w-screen-2xl` rail, bar height derived
  from the logo. (The first pass did the reverse: it dragged the menu onto the
  header's reference-matched rail.)
- D-019: **+20% applies to the HEADER's nav text and login/cart icons** (12→14.4px,
  20→24px mobile / 22→26.4px desktop), which the first pass missed. The fullscreen
  menu's item text and IG/FB icons keep the +20% already applied — Ambrose chose
  "keep both" when asked.
- D-020: **Logo = the size it rendered at next to the X, +20%**, at BOTH breakpoints:
  mobile 64→76.8px, desktop 96→115.2px. Ambrose chose "desktop follows too" when
  asked, accepting that the desktop bar grows 112→155.2px and therefore **no longer
  matches the lovable reference's header proportions**. CLAUDE.md guardrail #5 now
  records this so a future session doesn't "restore" the shorter bar.

**Implementation notes:**
- I-027: Because both variants now use the same bar wrapper, `barClass`, `iconClass`
  and `iconStroke` collapsed to constants; `clusterClass`, `logoClass`, `navTextClass`
  and `navIconClass` stay variant-keyed. Solid hamburger adopted the old X's glyph
  (`h-7 md:h-8`, stroke 1.25) so it lands on the X's exact pixel.
- I-028: Brand/overlay pages were left entirely alone (bar 104px, logo 64px, glyph
  28px, nav 13px/20px icons) — they were excluded from the white-bar work and stay
  excluded from these bumps.
- I-029: Dropping `max-w-screen-2xl` means the right-hand nav now sits on the 40px
  viewport gutter on desktop rather than a centered 1536px rail. That follows from
  D-018 (the cluster must sit on the viewport gutter) — flag if the right side
  should keep the old rail.
- I-030: The hamburger's Y moves 38→44.4px on mobile relative to the old X. That is
  unavoidable: a 20%-taller logo grows the row it is vertically centred in. X and
  hamburger remain identical to each other, which is the invariant that matters.

**Verified** (both states rendered simultaneously, real viewports via same-origin iframes):
- 375 / 390 / 430px: hamburger and X identical `[24, 44.4, 28, 28]`; header and menu
  logos identical `[76, 20, 76.8, 76.8]` — x/y match the old menu row exactly; bar
  116.8px; nav icons 24px; drawer 83%; menu items 36px on the 20px gutter, single
  line, no overflow.
- 1440px: bar 155.2px; logo `[100, 20, 115.2, 115.2]`; glyph `[44, 61.6, 32, 32]`;
  nav text 14.4px visible; nav icons 26.4px; gutters 40px both sides.
- /outfitters at 375px: unchanged (bar 104px, glyph `[24,38,28,28]`, logo `[72,20,64,64]`),
  and still matched between closed and open states.

## 2026-08-16 — Landing restructure: CATALOG modal + Private Stock Brands section

- D-021: **"BRANDS" in the header is now "CATALOG", and it opens the Brand Book
  flip-book in a full-screen modal** instead of navigating to `/#brands`. The
  inline Brand Book section is gone from the landing page. Hover still swaps the
  hero (the seeded asset's `nav_target` stays `BRANDS`; the nav item carries a
  `heroTarget` alias so no data migration is needed). Modal: dark backdrop,
  close X, ESC and backdrop-click to close, body scroll locked while open.
- D-022: **New "PRIVATE STOCK BRANDS" section** takes the flip-book's place —
  full-bleed black, no divider rules, centered white heading, one row per brand
  alternating image-left / image-right, no product thumbnails. Order is editorial
  (Outfitters, Higher Self, TerpKings, Savage Squad Strains) and deliberately
  differs from `lib/brands.ts` order; descriptions are verbatim Brand Book copy.
  Each row has exactly two buttons: BUY NOW → `/store-locator?brand={slug}`,
  LEARN MORE → `/{slug}`.
- D-023: **`/store-locator` accepts `?brand={slug}`** and filters the list AND the
  map on load, with brand filter chips (ALL BRANDS + the four allowlisted brands).
  Unknown slugs fall back to "all" rather than rendering an empty page.
- D-024: **The intro section carries the landing page's only visual pointer to the
  catalog** — a "VIEW THE BRAND BOOK" outline button under the body copy, opening
  the same modal.

**Implementation notes:**
- I-031: Modal state lives in `components/site/catalog-context.tsx`, mounted once
  per public page in `app/(public)/layout.tsx`, so ANY trigger opens the same
  overlay. `useCatalog()` is safe outside the provider (reports unavailable) and
  both triggers degrade to a `/#brands` link when the rendered brand book is
  missing. `BrandBookSection.tsx` (the old inline cover + pop-out) was deleted.
- I-032: **Why drag was broken:** `FlipBook` listened for `pointerdown`/`pointerup`
  only — no `setPointerCapture`, no `draggable={false}` on the page images. The
  browser's native image drag hijacked the gesture, so the `pointerup` never
  arrived and nothing turned. Now: one captured pointer stream
  (down/move/up/cancel), a 6px axis lock (vertical intent hands the gesture back
  to the scroller), the book follows the pointer, and release past 48px snaps
  forward/back — anything shorter springs back, which is what keeps a click from
  reading as a drag. Arrows `stopPropagation` on pointerdown; keyboard arrows work
  on the focused book and, in the modal, at window level.
- I-033: `/store-locator` is now dynamically rendered (it reads `searchParams`),
  where it used to be static. Content still server-renders in the HTML, so SEO is
  unaffected; flag if the ISR cache matters more than the deep link.
- I-034: TerpKings has no photography in `public/brand-pages/terpkings/` (only a
  synthetic gradient SVG), so its row uses the labeled placeholder
  `/placeholders/hero-terpkings.png`. Swap when real art lands.
- I-035: The first `BrandGrid` row dropped its `border-t border-hairline` — it now
  butts against the black section, where a hairline reads as a grey line.

**Verified** (dev server, real Chrome; mobile via a 390px same-origin iframe):
- Desktop 1568px: CATALOG opens the modal; mouse drag left turns 1 → 2–3, drag
  right turns back, a 25px drag does nothing; arrow keys, arrow buttons, ESC and
  backdrop-click all work; `body.overflow` restores on close; hover on CATALOG
  still cross-fades the hero.
- Mobile 390px: single page; touch-pointer swipe left 1 → 2, swipe right back,
  short swipe no-ops; scroll locked. All four brand rows stack image-then-text.
- Intro "VIEW THE BRAND BOOK" opens the same modal and drag works from there too.
- `/store-locator?brand=outfitters` → 3 Outfitters stores, OUTFITTERS chip active,
  map plotted from the filtered set.
- Section order: hero → banner → intro → PRIVATE STOCK BRANDS → brand grid →
  Merch & Apparel → In the News → Follow Us → Newsletter → Footer.

## 2026-08-16 — Intro section: cultivation video

- D-025: **The intro section's static CULTIVATION placeholder is now a silent
  4:5 portrait video loop** (`/videos/intro-cultivation.mp4`), autoplay + muted +
  loop + playsInline + `preload="metadata"`, no controls. Layout is unchanged:
  copy and VIEW THE BRAND BOOK left, media right; on mobile it stacks below the
  copy at the same 4:5.
- D-026: **prefers-reduced-motion: reduce swaps the whole `<video>` for the
  poster still**, so the file never plays — and never downloads past metadata —
  for those users.

**Implementation notes:**
- I-036: The committed source was `intro-cultivation.mp4.mov` — 2160×2700 H.264
  at 22 Mbps, 33.5 MB, with an unused AAC track. Re-encoded to the filename the
  spec asked for: 1080×1350 (still exactly 4:5), CRF 26, preset slow, High@4.0,
  yuv420p, `-movflags +faststart`, audio stripped (`-an`) → **5.4 MB**. The .mov
  was removed. 1080 wide is ~1.5× the largest CSS width the column ever gets
  (688px at 1568px viewport).
- I-037: Poster is frame 1 at the same 1080×1350 (`-q:v 4`, 98 KB). It is real
  grow-room content, not a black fade-in frame, so nothing flashes empty.
- I-038: Because the container ratio (4:5) exactly matches the source ratio,
  `object-cover` crops nothing — letterboxing is impossible at any width.
- I-039: ffmpeg was not installed on this machine; added via `scoop install
  ffmpeg` (user-scope, no admin).

**Verified** (dev server, real Chrome; mobile via a 390px same-origin iframe):
- Desktop 1568px: media box 688×860 = ratio 0.800, `object-fit: cover`, poster
  painted, layout unchanged.
- Mobile 390px: box 323×404 = ratio 0.800, copy above the media (stacks below).
- Element attributes at runtime: autoplay ✓ muted ✓ loop ✓ playsInline ✓
  controls ✗ preload=metadata ✓ poster ✓.
- **NOT verified: actual playback.** This Chrome profile never reaches
  `loadedmetadata` for ANY mp4 — including `sss-hero.mp4`, already live on the
  site — even from a plain range-serving static server and even from a fully
  downloaded blob URL. The decoder is stalled in this browser, not in the file:
  ffprobe confirms H.264 High@4.0 / yuv420p / faststart moov. Needs a playback
  check on the Vercel preview.
- D-027: **Intro media height capped at 430px, with the 4:5 lock kept** — so the
  box shrinks to 344×430 and centers in the column rather than cropping to a
  letterbox slice. Ambrose chose "keep 4:5, shrink the box" when asked; the
  alternative (full 688px width, ratio 1.6, portrait cropped top and bottom) was
  rejected. Expressed as `max-w-[344px]` because 430 × 4/5 = 344 — capping the
  WIDTH bounds the height without a `max-height` overriding `aspect-ratio`.
  Mobile (323px column, 404px tall) is already under the cap and unchanged.
  Corners rounded `rounded-xl` (14px); the wrapper's existing `overflow-hidden`
  clips the video to it.
- D-028: **CATALOG added to the hamburger menu**, between PRODUCTS and APPAREL.
  The header's CATALOG item is `hidden md:inline-block`, so without this entry
  the catalog was unreachable on mobile anywhere except the landing page's intro
  link. Clicking it closes the drawer and opens the same modal; it degrades to
  the `/#brands` link when the brand book isn't rendered, same as the header.

## 2026-08-22 — TerpKings full brand page (replaces the v1 shell)

- D-029: **/terpkings is now the full TerpKings page** recreated from the Claude
  Design export `docs/reference/terpkings/terpkings-subpage.html` (CRT hero,
  FILE 01–06 consoles, SIGNAL FEED, JOIN THE COURT) under the shared overlay
  header and the shared site footer. All copy, hex values, specs, dossiers, lab
  readings and keyframes (`tkFlicker/tkStatic/tkBlink/tkMarquee/tkHum/tkRollbar`)
  are verbatim in `lib/terpkings-content.ts` + `components/brand/terpkings/`.
- D-030: **`content_heroes.page` for TerpKings is `"/terpkings"`** (leading
  slash), matching the existing convention (`'/'`, `/outfitters`, …) and
  `getHeroesForPage("/terpkings")`. The hero plays the page's DEFAULT video row
  (`pickHeroVideo`: default video, else first active video); no video row →
  gradient-only CRT exactly like the export's fallback. `HERO_TINT_OPACITY = 0.6`
  (named constant in `TKHero.tsx`) drives both the multiply tint and the screen
  highlight the video sits behind.
- D-031: **Hero media pipeline** — migration `0005_hero_media_bucket.sql`
  creates the public `hero-media` bucket (50 MB, mp4/jpeg/png/webp; applied to
  the website project). `/admin/heroes` mints a service-role signed upload URL,
  the browser PUTs straight to Storage (bypasses Vercel's request-body limit),
  then the row is inserted (one default per page) and the page revalidated.
  Rows can be made default / toggled active / re-themed / deleted.
- D-032: **Age gate on /terpkings is the export's "TERPKINGS OS v2.6 — SECURITY
  CHECKPOINT" terminal**, but it reads/writes the shared `ps_age_verified`
  cookie (guardrail #6), never the export's `tk_age_ok` localStorage. `[N] ABORT`
  shows an in-terminal "> ACCESS DENIED" line (site convention) instead of the
  export's redirect to google.com.
- D-033: **Headlines use the site's default sans (Geist) at weight 800** rather
  than loading the export's Poppins; VT323 is the only page-specific font, loaded
  with next/font/google and scoped (`--font-vt323` on the page `<main>`; the TK
  gate/popup apply it on their own roots and are mounted via `next/dynamic`).
- D-034: **JOIN THE COURT posts to `/api/subscribe`** (persona
  `Website Sign-up – TerpKings`, brand_context `TerpKings`, source_path
  `/terpkings`). The API requires consent, so a 21+/marketing-consent checkbox
  was added in terminal style (the export had none). Success renders
  "♛ TRANSMISSION CONFIRMED. LONG LIVE THE KINGS." and the one-time merch code.
  The 15% popup on /terpkings is a TK-terminal variant with the same suppression
  rules as every brand page.
- D-035: **FILE 06 ► SCAN navigates to `/store-locator?zip={value}`** (empty
  input keeps "> ERROR: ENTER COORDINATES FIRST."). `/store-locator` does not yet
  filter by `?zip` — follow-up once the live store feed lands.
- D-036: **Export footer dropped** — the shared Footer already carries the 21+ /
  keep-out-of-reach compliance line, so the export's TK footer + its longer
  compliance sentence (kept in `COMPLIANCE_LINE`) are not rendered.

**Implementation notes:**
- I-040: Textures converted to webp q80 (grain 1.59 MB → 314 KB, wood 1.73 MB →
  352 KB). Drip-pack + tube renders were 3000² PNGs on WHITE grounds; the white
  was removed by an edge-connected flood fill (threshold 232) before the webp
  encode so the renders float on the card's radial green. `rosin-vapes.png`
  disappeared from the folder mid-session (no webp made) → placeholder until it
  is re-dropped. Optional renders are existence-checked at build
  (`lib/terpkings-assets.ts`) and fall back to `TKPlaceholder`.
- I-041: Verified in headless Chrome over CDP (the Claude Chrome extension was
  not connected): desktop 1440 + mobile 390 full-page captures, no console
  errors; profile switch, dossier select, edu panel, locator/signup validation,
  VT323 resolution, `<title>` and og:image all checked. Lazy images below the
  fold don't appear in beyond-viewport captures — not a page bug.
- D-037: **Landing "Private Stock Brands" tiles are drop-in files** —
  `public/brand-assets/{slug}/{slug}-brand-tile.webp` (or `.png`) is used when
  present, else the row's legacy image. TerpKings row now uses
  `terpkings-brand-tile.webp` (converted from the 1080² PNG, 1.16 MB → 59 KB).
  Same 4:3 `object-cover` crop as the other rows (a square source loses ~12%
  top and bottom).
- I-042: Ambrose replaced the TerpKings brand tile with a 400×300 PNG (194 KB,
  under the 300 KB webp threshold) and removed the earlier webp; the row now
  references `terpkings-brand-tile.png` directly (D-037 lookup finds it either
  way). `rosin-vapes.png` (168 KB, white ground) re-landed → white knocked out
  and encoded as `rosin-vapes.webp` (20 KB), which `PRODUCTS[2].img` already
  pointed at, so UNIT TK-03 now shows the render instead of the placeholder.
- I-043: `<html data-scroll-behavior="smooth">` (root layout) — Next 16 stopped
  overriding CSS `scroll-behavior: smooth` during SPA navigations, so the
  TerpKings page's smooth in-page anchors made every route change INTO
  /terpkings animate from the previous scroll offset (landing "Learn More"
  appeared to load mid-page and scroll up). The attribute restores the
  pre-16 behavior: instant top on navigation, smooth for #anchors.

## 2026-08-22 — /admin build-out: locked decisions (foundation session)

**Decisions made by Ambrose:**
- D-038: **`catalog_products` is HYBRID** — a scheduled sync from the iHeartJane
  master sheet PLUS manual products. Field ownership on synced rows: the **sync
  owns** `name, brand, category, format, weight, thc_range, image_url`; the
  **admin owns** `is_active` (the Hide toggle), `description`,
  `terpene_profile`, `terp_category`, `sort_order` — the sync NEVER writes
  admin-owned fields. New synced products default to hidden
  (`is_active = false`) until reviewed in /admin. Kush League and Clusters rows
  in the sheet are skipped per the brand allowlist (guardrail #3).
- D-039: **Full merch commerce ships now**: Stripe (cards, Apple Pay, Google Pay,
  Link, Cash App Pay) AND PayPal as a second processor. Flat shipping $6.99,
  free at $75+. Stripe Tax everywhere — Stripe Tax API calculation is used for
  PayPal orders too so both rails charge identical tax.
- D-040: **Fulfillment is hybrid and manual**: every merch product carries
  `fulfillment_provider` (`'self' | 'printify' | 'tapstitch'`). Ambrose places
  printify/tapstitch orders himself via their white-label dashboards. NO
  provider API integrations.
- D-041: **Paid orders are worked in a new /admin Orders section** (PSM mirror
  deferred to W4).
- D-042: **Resend transactional email**: notify ambrose@privatestock.co on new
  orders + contact messages; order confirmations to customers. From address
  `notifications@privatestock.co`.
- D-043: **Contact page = one form with an inquiry-type dropdown**
  (consumer / retailer / press) writing to a `messages` table; retailer rows are
  the future feed for PSM W3 ingest.
- D-044: **Heroes are admin-managed on every public page; hover-swap mapping on
  landing only. Banners on landing only. Blog uses a rich text editor.**

## 2026-08-22 — Products + Apparel end-to-end session

**Decisions made by Ambrose:**
- D-045: **iHeartJane sheet → catalog_products column mapping approved as
  proposed** (tabs fetched by name via the gviz CSV endpoint, `headers=1`):
  brand ← "Brand" (case-insensitive allowlist match; template/unlisted brands
  skipped silently) · name ← "Product Name (Internal Use)" · category ← the
  tab (Flower / Pre-Rolls / Vapes / Edibles / Extracts / Tinctures / Topicals /
  Gear / Merch) · format ← "Brand Category" title-cased (Vape: + "Product
  Type") · weight ← pack-size columns per tab (Pre-Roll "5pk · 1.75g"; Vape
  non-standard size or size parsed from the name) · strain_type ← "Lineage" ·
  image_url ← Drive link → `https://lh3.googleusercontent.com/d/<ID>=w1200` (was `uc?export=view`; see D-063)
  (blank → image_missing; junk → quarantined) · thc_range untouched ·
  description + terp_category (TerpKings `[Fruit]` tag) seeded ONCE on insert,
  admin-owned after · "Jane Use" status ignored.

**Implementation choices (flag if wrong):**
- I-044: `sheet_row_ref = {tab}|{brand-slug}|{slug(name)}|{slug(weight)}` —
  the sheet's own instruction is to re-enter a product once per pack size, and
  the dry run showed 16 name-duplicates that were really 3.5g/7g/14g variants,
  so weight is part of the identity. The 3 remaining true duplicates (same
  name + size, e.g. Higher Self Chem Brulee) are stored quarantined
  "Duplicate of …". New slugs are `slug(brand + name)`, uniqueness-suffixed.
  Dry run at approval: 252 mapped (Outfitters 74, Higher Self 141, SSS 24,
  TerpKings 13) across Flower 91 / Pre-Rolls 131 / Vapes 30; 60 without an
  image link; 0 invalid rows.
- I-045: Public catalog reads now require `is_active AND (sync_status is null
  OR 'ok')` AND an allowlisted brand (`getCatalogProducts` /
  `getCatalogProductBySlug`), so quarantined / missing rows never render.
  Missing-from-sheet rows are also auto-hidden (`is_active=false`) per D-038.
- I-046: Daily cron = `vercel.json` → `GET /api/cron/sync-sheet` at 09:00 UTC,
  authenticated by `CRON_SECRET` (Vercel injects the bearer header); `?dryRun=1`
  supported. Admin "Sync from sheet" / "Dry run" buttons call the same runner
  through a server action and show added/updated/quarantined/missing.
- D-046 (implementation, flag if wrong): **every brand page now carries a live
  catalog grid** fed by `getCatalogProducts(brand)` — Outfitters (below The
  Collection), Higher Self (below the shop section), SSS (dark tone, below the
  drop), and TerpKings as a TK-styled "FILE 01-B // ACTIVE UNITS IN CATALOG"
  console under the marketing Arsenal (the export had no catalog grid; this is
  the only addition to that design). Empty states are styled; cards link to
  /products/{brand}/{slug}.

## 2026-08-22 — Commerce session (cart, Stripe, PayPal, orders)

**Implementation choices (flag if wrong):**
- I-047: **One pending-order flow for both rails.** Checkout start (Stripe
  session create / PayPal create-order) writes `orders` (status `pending`) +
  `order_items` snapshots (title, sku, variant, fulfillment_provider, image);
  the Stripe webhook / PayPal capture flips it to `paid` via the idempotent
  `finalizeOrderPaid`. Migration 0007 adds `pending`/`failed` statuses,
  `customer_name`, `paypal_capture_id`, `stripe_tax_calculation_id`,
  `discount_code_id`, `paid_at`/`shipped_at`, and the item snapshot columns.
- I-048: Stripe rail = hosted **Checkout Session** (address, tax, wallets, promo
  entry all on Stripe's page) with prices rebuilt from `merch_variants`; promo
  entered on our page is pre-applied (`discounts`), otherwise
  `allow_promotion_codes`. Success/cancel URLs derive from the request origin so
  previews never bounce to production.
- I-049: PayPal rail collects email + shipping address on /apparel/checkout
  first, runs **Stripe Tax `calculations.create`** on the same discounted lines
  + shipping (same tax codes) and passes item/shipping/tax/discount breakdown to
  PayPal, so both rails charge identical tax. Promo rules (single use, first
  order by email) enforced server-side; `redeemed_at` set on capture/webhook.
- I-050: Newsletter codes become real Stripe promotion codes (shared coupon
  `PS_NEWSLETTER_15`, max_redemptions 1, first_time_transaction) at signup when
  STRIPE_SECRET_KEY is present, else lazily on first use.
- I-051: Refund "marker" = `orders.status = 'refunded'` (admin flag); actual
  refunds happen in the processor dashboards, as the UI states.
- I-052: Customer order page access proof = Stripe session_id (owning this
  order), PayPal token, or matching email — no auth, no enumeration.
- I-053: **Test-mode pass (2026-08-22, local dev + Stripe CLI forwarding):**
  Stripe order `9d08e064` (M, promo PS15-ZT7EY2): $35.00 − $5.25 + $6.99
  shipping + $3.12 tax = $39.86, paid via webhook, PI stored, promo redeemed.
  Stripe order `7c7fe195` (L ×2): $70.00 + $6.99 + $7.35 = $84.34. PayPal
  order `52665ef9` (M): $35.00 + $6.99 + $3.68 = $45.67, capture id stored,
  Stripe Tax calc `taxcalc_1U7Rmp…`. Tax rule identical on both rails (Stripe
  Tax: 10.5% on goods for 60602, shipping untaxed in IL). Both emails (customer
  + staff, with printify tags) delivered via Resend — to the account-owner
  address only, because `privatestock.co` is not yet DNS-verified (records
  issued; see session summary). Items: `PS Test Tee` (slug ps-test-tee, 2
  variants, printify) — deactivate once real apparel is live.
- I-054: Vercel **preview deployments are behind Vercel Authentication**, so
  Stripe webhooks / PayPal can't reach them; the preview webhook endpoint
  (`we_1U7RIP…`) + `STRIPE_WEBHOOK_SECRET` are registered for the dev alias but
  will 401 until Deployment Protection is relaxed (or a protection-bypass token
  is appended to the webhook URL). Production needs its own endpoint + secret.
- I-055: The Stripe test keys belong to a sandbox named **"PS Management
  sandbox"** (shown on the hosted checkout header) — Stripe Tax head office was
  set via API to a Chicago placeholder (1 N State St, 60602) + an IL
  registration, TEST MODE ONLY; set the real head office / registrations before
  going live. `EMAIL_FROM` / `EMAIL_NOTIFY_TO` env overrides exist for the
  pre-verification period.

## 2026-08-22 — Remaining admin sections (Heroes, Banners, Blog, Subscribers, Contact/Messages)

**Implementation choices (flag if wrong):**
- I-056: Heroes admin groups by the spec page order; theme auto = top-band
  luminance (lib/luminance.ts) for images, `dark` for video, manual override
  per row. Landing nav targets are stored as the Header's hover keys
  (`BRANDS` for CATALOG, `STORE LOCATOR`, `YOUR REWARDS`); one asset per
  target; a hover asset can't be the default. Exactly one default per page is
  enforced in `saveHeroRow`/`updateHero`. The old `hero-media` bucket stays
  for existing URLs.
- I-057: Banner carousel: 6 s rotate, pause on hover/focus, 40 px swipe on
  touch, desktop arrows; `getBanners` already filters active + window + sort.
- I-058: Blog body is TipTap JSON stored in `blog_posts.body_md` (column name
  kept; renaming touches the seed and every reader for no gain — documented
  in lib/blog.ts). Slug locks once `published_at` is set. The three seeded
  placeholder posts were set to draft so "In the News" shows real posts only
  (it hides when there are none).
- I-059: Subscriber delete = removal request: row deleted, linked code
  `expires_at = now`, Stripe promotion code `active=false` when the id is real
  and Stripe is configured (stub ids skipped).
- I-060: /contact posts to `/api/messages` (service role insert, honeypot
  `website`, ≤5 per IP / 10 min in-instance + ≤5 per email / 10 min via DB);
  staff notification subject `[Contact · RETAILER] Name — Company`. The older
  Outfitters "GET IN TOUCH" form still writes `contact_messages` (brand-page
  form, unchanged); /admin/messages shows the new `messages` inbox.
- I-061: **Resend domain `privatestock.co` verified** — `EMAIL_FROM` /
  `EMAIL_NOTIFY_TO` overrides removed (none were in Vercel); `lib/email.ts`
  lazy readers fall back to `Private Stock <notifications@privatestock.co>` →
  `ambrose@privatestock.co` (test send id `3c87a7fc…` delivered). The
  Outfitters GET IN TOUCH form now posts to `/api/messages` as
  `inquiry_type = consumer` (subject folded into the body, source path
  appended) so every inquiry lands in /admin/messages; `/api/contact` and the
  `contact_messages` table are RETIRED (kept read-only for existing rows).

## 2026-08-22 — Production publish (dev → main)

- D-047: **dev is published to production (Vercel `main`) while privatestock.co DNS
  stays on the old site.** Production = the vercel.app domain for now.
  Production never shows mock PSM availability (`lib/showRealAvailability.ts`:
  `MOCK_PSM_DATA=true` + `VERCEL_ENV=production` → store locator "coming soon"
  + newsletter capture; product pages hide "Buy Now at the Below Locations";
  brand locators render empty). Stripe/PayPal remain in TEST mode on production
  until LAUNCH-CHECKLIST §B. Remaining pre-cutover work lives in
  `docs/LAUNCH-CHECKLIST.md` (created this session — it did not exist before).
- I-062: **Published 2026-08-22 by fast-forwarding `main` to `dev` (d1258ea → 3f43285)
  — no PR**: `gh` could not be authenticated for this Windows user during the
  session (no `%APPDATA%\GitHub CLI\hosts.yml`), Ambrose chose the fast-forward.
  Production deployment `ps-website-ksdx07kcb` ● Ready (49 s) at
  https://ps-website-alpha.vercel.app. Post-deploy (production URL): `/` hero +
  banner + 10 brand-row SEE MOREs + footer; `/terpkings` poster before video,
  preload=auto, video playing under the CRT layers (headless probe);
  `/products` 24 product links, product page without "Buy Now at the Below
  Locations" + Product JSON-LD; `/store-locator` coming-soon + newsletter, no
  mock leak; `/apparel` 12 links, detail renders, cart drawer opens;
  `/apparel/checkout` shows both rails configured (TEST keys); `/admin` → login;
  `/api/cron/sync-sheet` 401 without secret, `CRON_SECRET` present in
  Production; `/sitemap.xml` 48 URLs (host = privatestock.co — intended for the
  cutover, `NEXT_PUBLIC_SITE_URL` is unset in Vercel), `/robots.txt` OK.
  Gaps found: `STRIPE_WEBHOOK_SECRET` and `PAYPAL_ENV` exist only in Preview
  (production webhook endpoint not registered yet — LAUNCH-CHECKLIST §B); "In
  the News" on `/` is hidden until a real post is published.

## 2026-08-23 — Pre-cutover (privatestock.co DNS → production within the hour)

- D-048: **Test-era `discount_codes` rows are expired, not deleted.** They point at
  test-mode Stripe promotion codes and are dead in live mode; `pricing.ts` rejects
  `expires_at < now()` so they can no longer be applied at checkout. Applied
  directly to the Website Supabase project: 1 row (`PS15-ZT7EY2`, subscriber
  `ambrose+pstest1@…`, already redeemed) → `expires_at = 2026-08-23 14:54 UTC`.
- D-049: **Temporary WordPress catch-all redirects are the graceful floor until the
  full URL inventory lands.** `lib/redirects.ts` now exports `WORDPRESS_CATCHALL`
  (`/shop[/*]` → `/products`, `/blog[/*]` → `/news`, `/about-us` → `/about`,
  `/contact-us` → `/contact`, `/wp-content/*` + `/wp-includes/*` → `/`) and
  `WORDPRESS_301_MAP` (exact per-URL rules from the inventory — checked first);
  `next.config.ts` installs `ALL_REDIRECTS`. Anything else unrecognized
  (`/wp-login.php`, `/xmlrpc.php`, `/category/*`, `/feed`, arbitrary slugs…)
  falls through to `app/not-found.tsx` — the styled 404 with the full header nav
  and BACK TO HOME — never a bare error page. Verified on a local `next start`
  (308 with correct Location for every catch-all; 404 body contains PAGE NOT
  FOUND + nav for the rest). Next emits 308 for `permanent: true` — SEO-equivalent
  to 301.
- I-063: Production env (names only) now carries the live-mode set:
  `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`,
  `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV`, `NEXT_PUBLIC_SITE_URL`,
  plus `RESEND_API_KEY`, `CRON_SECRET`, Supabase trio, `MOCK_PSM_DATA`,
  `ADMIN_ALLOWED_EMAILS`, `REVALIDATE_TOKEN`. Values are Sensitive (unreadable via
  CLI); `NEXT_PUBLIC_SITE_URL` is confirmed from the deployed sitemap/canonical host.

## 2026-08-24 — Hero audio autoplay + click-to-mute + hero encode fix

Decisions D1–D6 arrived pre-made in the task brief; recorded here as D-050..D-055.

- D-050 (D1): **Hero audio is generic and per-asset opt-in**, not hardcoded to
  TerpKings. `content_heroes` gains `has_audio`, `audio_autoplay`,
  `audio_volume` (+ `media_url_mobile`, migration 0009) with `/admin/heroes`
  toggles. Runtime lives in `components/site/hero-audio.tsx`
  (useHeroAudio + HeroAudioButton), wired into HeroSwitcher and TKHero.
- D-051 (D2): **Autoplay-blocked fallback = muted playback + "TAP FOR SOUND"
  pill** (fades in ~600 ms). No interstitial; no latch-first-click-anywhere.
- D-052 (D3): **Mute choice persists for the browser session** via
  `sessionStorage` key `ps:hero-audio-muted` (the storage IS the store —
  useSyncExternalStore — so it survives client navigations).
- D-053 (D4): **Only the page's default hero plays audio**; hover-swapped
  heroes are always muted, restore on return without re-prompt. DB enforces at
  most one autoplay-audio hero per page (partial unique index) and
  video+has_audio (check constraint).
- D-054 (D5+D6): **Click on non-interactive hero area toggles mute** (first
  click mutes); volume clamped to the admin per-asset value, default 70.
  Uploads now pass `cacheControl: "31536000"` (immutable timestamped names).
- D-055: Gesture bridge = `ps:user-gesture` CustomEvent dispatched
  synchronously from the age-gate accept AND both cookie-consent buttons
  ("Essential only" too — a click is a gesture regardless of consent choice;
  hero audio is not a tracking script). Copy/design of both untouched.
- Implementation deviations from the brief (facts on the ground):
  - `content_heroes.page` stores a LEADING slash — backfill uses
    `'/terpkings'` (the brief's `'terpkings'` matches zero rows).
  - `/terpkings` has no hover-swap (TKHero renders the overlay header
    directly; nav targets are landing-only per D-044) — D4 is implemented
    generically in HeroSwitcher, and on /terpkings the default hero is always
    the visible one.
  - Poster generated from frame 0, not `-ss 3`, to keep the site's
    invisible poster→video crossfade (first-frame poster convention).
  - The brief's "attached" re-encoded files were not on disk; regenerated
    locally with the brief's exact ffmpeg recipes (ffprobe-verified).
- Storage bucket audit (LIST ONLY — no moves/deletes without Ambrose):
  canonical bucket = `heroes` (what /admin writes). Straggler in `hero-media`:
  `terpkings/1787441208071-short-video-output-….mp4` (49 MB, the OLD TerpKings
  video, referenced by inactive row 277ed540). Superseded 42 MB
  `heroes/terpkings/1787615023750-….mp4` also remains after the re-encode swap.

## Session — 2026-08-25 (age-gate flash, BRANDS dropdown, TerpKings hero, loop toggle)

- **I-063 — age-gate flash (root cause + fix).** `useAgeVerified` is a
  `useSyncExternalStore` whose SERVER snapshot is hard-coded `false`, so the
  gate ships inside the static HTML of every page for every visitor. An
  already-verified visitor therefore painted the gate and only lost it at
  hydration — the flash Ambrose reported, and on `/terpkings` it sat over the
  hero for exactly the window in which `HeroVideo` reveals itself on `playing`,
  which is why the video read as "stopped and restarted". The video was never
  actually interrupted.
  Rejected: reading the cookie server-side via `next/headers` — correct-looking,
  but `cookies()` opts the whole route out of static rendering, which breaks the
  SSG/SEO launch gate (guardrail #9) for every public page. Also rejected:
  `ssr: false` on the gate (no-JS visitors then get no gate at all).
  Chosen: the theme-flash pattern. A tiny synchronous inline script, rendered as
  the FIRST child of `<body>` in `app/layout.tsx`, tests the `ps_age_verified`
  cookie while the body is still parsing — before the gate markup exists — and
  stamps `html[data-age-ok="1"]`. `globals.css` hides `[data-age-gate]` under
  that attribute, so the gate never paints. Every gate root (the four in
  `AgeGate.tsx` plus `TKAgeGate`) carries `data-age-gate`. Static rendering,
  no-JS behaviour and the unverified path are all unchanged.
- **D-056 — BRANDS restored; REVERSES D-021.** Header item renamed CATALOG →
  BRANDS at Ambrose's direction. It is now a dropdown (`BrandsNav.tsx`):
  brands from the `lib/brands.ts` allowlist, then a divider, then **Catalog**
  which opens the Brand Book modal (the old click behaviour, moved one level
  down). Hover opens on pointer devices and still fires `navEnter("BRANDS")`
  for the hero swap; tap toggles on touch; Escape / outside-pointer / navigation
  close it. A `pt-3` bridge on the panel wrapper keeps the gap between bar and
  panel inside the hover region. Panel is white-on-white-bar for the solid
  treatment and near-black for the brand-page overlay.
  The item is visible at ALL widths (mobile included, per the request) — the
  other two nav links stay `hidden md:`. Mobile nav gap tightened `gap-5` →
  `gap-3` to fit the extra item; `md:` gaps unchanged.
  `NAV_TARGETS` label in `hero-config.ts` follows (value was already `BRANDS`).
  CLAUDE.md guardrail #5 rewritten so a future session does not "restore"
  CATALOG.
- **D-057 — hero video loop is per-asset.** New `content_heroes.video_loop`
  (`0010_hero_loop.sql`, `not null default true`, so every existing row keeps
  today's behaviour). Admin gets a `Loop ✓ / Loop off` toggle on video rows and
  a `no loop — plays once` badge. `HeroVideo` takes a `loop` prop; `HeroSwitcher`
  and `TKHero` pass the column through. `hero-audio.tsx` now refuses to call
  `play()` on an `ended` element in BOTH the unmute path and the
  visibilitychange restore — without that, unmuting or returning to the tab
  would silently auto-replay the very thing the toggle switched off.
- **TerpKings hero copy + position.** Tagline → `BROADCASTING FROM PROVIDENCE
  35974C` (kept the export's all-caps terminal treatment; the h1 has no CSS
  `uppercase`, so the casing lives in the string). The tagline, CTA row and
  scroll cue share one `justify-end` column, so the whole block moves together:
  `pb-[72px]` → `pb-[30px]`, about one line at the h1's size.

## Store locator auto-sync (2026-08-30) — D-058 … D-062

- **D-058 — PSM pushes to the website; the website never holds a PSM credential.**
  Resolves the contradiction between CLAUDE.md guardrail #1 ("no keys, no direct
  reads") and BUILD-PLAN §2 ("Edge Functions in the *website* project using a
  dedicated restricted key"). PSM's `publish_store_locator()` (pg_cron + pg_net,
  secrets in Supabase Vault) POSTs a curated payload to `POST /api/psm/publish`
  with `Authorization: Bearer <PSM_PUBLISH_SECRET>`; the website only ever
  *verifies* that secret. Same direction as W3 subscriber ingest. **W2's pull-RPC
  design is superseded.** The receiver fails closed: unknown or price-shaped keys
  → 400 with nothing written; zero stores → 400 with nothing deleted.

- **D-059 — Delivery-backed, tiered store inclusion.** The menu-check scraper sees
  only ~21 of 59 active dispensaries; 27 accounts return `suspect_zero` (Jane 10,
  Dutchie 9, bot_wall 4, unknown/Weedmaps 4) because they block scraping, not
  because we are off the shelf. Publishing menu-verified stores only would erase
  ~32 real stockists. So: a store publishes if it is an active-stage account with
  a delivery in the last 90 days (53 today). `availability_tier` = `live` when a
  successful check found allowlisted-brand products within 7 days (21), else
  `recent` (32). A blocked scrape downgrades the label; it never removes a store.
  `listed` stays reserved for the 6 accounts at 90–180 days, unpublished for now.

- **D-060 — Geocode via the US Census batch geocoder, not Google Places.** W1's
  original plan solved name→address matching; `retail_accounts` already has the
  addresses, so only address→coordinates remained. Census: free, no API key, no
  restriction on storing results. 49/59 matched exactly; 7 more via Nominatim
  (4 house-number, 3 street-centroid, tagged `nominatim` / `nominatim_street` in
  `retail_accounts.geocode_source`); 3 still unresolved and left null. Every point
  verified inside the Illinois bounding box before writing. A store without
  coordinates still lists — it just gets no pin.

- **D-061 — Locator shows brand chips AND product names.** Product rows come from
  `product_availability` and exist only for `live` stores (443 rows, 20 stores
  today), collapsed behind a `<details>` with a "checked N days ago" stamp. Map is
  Leaflet + CARTO Positron tiles (no API key, attribution rendered); list and map
  select each other. Stores are always listed even when unpinnable.

- **D-062 — Brand allowlist enforced on both sides.** `v_publish_stores` /
  `v_publish_availability` filter to the four allowlisted brands AND
  `/api/psm/publish` filters again against `lib/brands.ts`. Deliberate deviation
  from W2's "publish everything, filter on the website" — Kush League must not
  reach a public table even transiently. Cost: activating a brand is now a
  two-step switch (the PSM view's array + `lib/brands.ts`).

- **Latent bug fixed in passing.** `lib/data.ts` gated store data behind
  `mockPsmEnabled()` (`MOCK_PSM_DATA === "true" && showRealAvailability()`), so
  unsetting `MOCK_PSM_DATA` — the documented way to go live — would have returned
  an *empty* locator rather than the real one. The gate is now
  `availabilityVisible() = showRealAvailability()`, and the comment in
  `showRealAvailability.ts` is accurate again.

## Sheet-sync image URLs (2026-09-02) — D-063

- **D-063 — Drive images are stored as `lh3.googleusercontent.com/d/<ID>=w1200`,
  not `drive.google.com/uc?export=view&id=<ID>`.** Every synced image was blank on
  the site and in admin. The DB was fine (217 rows had a URL); the `uc?export=view`
  endpoint returns the PNG to a bare GET but **403 text/html** to a browser `<img>`
  fetch (`Sec-Fetch-Dest: image` + Referer) — Google has blocked hotlinking there
  since 2024. `lh3.googleusercontent.com/d/<ID>` (what Drive's own thumbnail
  redirect resolves to) serves inline under the same request; `=w1200` returns a
  resized copy instead of the ~1 MB originals. `normalizeImage()` now emits
  `driveImageUrl(id)`; lh3 links pasted into the sheet are normalized too.
  `image_url` is sheet-owned, so one SYNC FROM SHEET rewrites all rows.
  Manual products and `image_missing` rows (50, blank in the sheet) unaffected.
  Caveat: lh3 is also undocumented. Durable fix queued for a PRD: copy each image
  into website Supabase Storage at sync time and store that URL.

## Social Media strip (2026-09-02) — D-064

- **D-064 — FOLLOW US strip images are admin-managed at `/admin/social-media`;
  tiles open a lightbox, never a post.** New `content_social_images` table +
  `social` bucket (migration 0011, additive). Admin uploads 6–50 images at once
  (`SocialUploader`, multi-file, webp conversion as elsewhere), drags to
  reorder, shows/hides, deletes. Order is always the admin order — no
  randomization (Ambrose). Hard cap 50 active; soft warning under 6.
  `FollowUs` now takes `images` from `getSocialImages()` and falls back to the
  four placeholder PNGs when none are active. `SocialStrip` renders the set
  exactly twice with the −50% keyframe (the old ×3 jumped at the loop seam) and
  scales the duration by count (5 s/tile) so speed is constant. Clicking a tile
  opens a Dialog (≈80 % viewport, white card) with prev/next + arrow keys and
  the same IG/FB pills underneath — that repeat is the point of the feature.
  "Not downloadable" is deterrence only (context menu / drag / iOS long-press
  suppressed, transparent layer over the image, `.ps-nosave`); screenshots
  still work and Ambrose accepted that. Tracking via existing `data-track`
  clicks: `social:tile`, `social:cta:{ig|fb}:{strip|lightbox}` — consent-gated
  like every web_event. Section heading on the public page stays "Follow Us".

## Instagram only (2026-09-02) — D-065

- **D-065 — Facebook is gone from the site; Instagram is `https://www.instagram.com/privatestock_co/`.
  REVISES A-09 (IG + FB pills).** Ambrose removed Facebook from FOLLOW US and,
  when asked, from the Footer and hamburger menu too. The old handle
  `/privatestockcannabis` was wrong everywhere. URL now lives once in
  `lib/social.ts`; `SocialButtons`, `Footer` and `FullscreenMenu` import it.
  `FacebookIcon` stays in `social-icons.tsx` (unused) in case it returns.

## Auto-resize oversize images (2026-09-02) — D-066

- **D-066 — Admin image uploads never fail on size; the browser shrinks them.**
  The 10 MB bucket cap was enforced on the ORIGINAL file before the webp
  re-encode ever ran, so iPhone photos bounced at `/admin/social-media`. New
  `shrinkImage(file, {maxBytes, maxEdge})` in `lib/admin/upload.tsx`: decode →
  downscale to `maxEdge` → webp q80 → step quality to 0.5, then dimensions ×0.8,
  until ≤ cap (JPEG fallback where webp can't be encoded). Selection checks MIME
  only; size is validated after shrinking. Wired into `AdminUploader` (all
  buckets, maxEdge 4000) and `SocialUploader` (maxEdge 2000 — tiles are 208 px,
  lightbox ≈ 800 px). Verified headless on a 49 MB noise PNG → 6.9 MB.
  HEIC is still rejected (browsers can't decode it) — export as JPG first.

## Bigger FOLLOW US tiles (2026-09-02) — D-067

- **D-067 — Strip tiles are `calc(100vw − 3rem)` wide on mobile (one per screen,
  24 px each side, next tile peeking) and 600 px on desktop, still 4:5.** Was
  160 / 208 px. Marquee timing 7 s per tile. Ambrose's call from the phone view.

## Social tiles link to posts, video tiles (2026-09-02) — D-068

- **D-068 — Strip tiles may be images OR ≤ 15 s muted MP4 clips, and each may
  link to its Instagram post. REVISES D-064 ("tiles never link to posts").**
  Ambrose wanted to point at real posts, including collabs he doesn't hold the
  files for. Pulling media from Instagram was rejected on evidence: the official
  API returns a collab post only through the ORIGINAL publisher's media endpoint
  (Meta forum thread 1011039596753699; Socialinsider help doc), so it can't
  supply the collab media anyway; the embed iframe can't be cropped/autoplayed;
  oEmbed is thumbnail-only. Decision: download the image/MP4 (Instagram's own
  ⋯ → Download on Reels, or from the collaborator), upload it, paste the post
  link. Migration 0012 adds `link_url`, `media_type` (image|video, checked),
  `poster_url`; `social` bucket takes `video/mp4` ≤ 20 MB. Uploader probes MP4
  duration client-side (cap 15 s, no transcoding) and captures a webp poster at
  0.5 s. Strip: `<video muted loop playsInline>` plays only while ≥ 25 % in
  view (IntersectionObserver). A tile with a link opens the post in a new tab
  (`social:tile:post`); without one it opens the lightbox (`social:tile:lightbox`).
  Link validated to `instagram.com/{p|reel|reels|tv}/…`. Desktop tiles 600 px
  (folds D-067's 480 → 600).

## Auto-fit strip videos in the browser (2026-09-02) — D-069

- **D-069 — Over-limit MP4s are trimmed to 15 s, muted, scaled to ≤ 1080 px and
  re-encoded in the browser instead of being rejected.** D-068's "no
  transcoding" bounced the first real Reel (> 20 MB). `lib/admin/video-fit.ts`
  uses WebCodecs through `mediabunny` (successor of the deprecated mp4-muxer;
  demux + decode + encode + mux, lazy-imported so the admin bundle stays small):
  `Conversion` with `trim {0, 15}`, `audio.discard`, `fit: contain`, bitrate =
  (20 MB × 0.8 × 8) / seconds clamped 0.8–6 Mbps → always under the cap. H.264
  when the browser can encode it, VP9-in-MP4 otherwise; a browser with neither
  (old Safari/Firefox) gets a clear "use Chrome or trim first" error. Clips
  already within limits pass through untouched. ffmpeg.wasm rejected (30 MB
  download, minutes per clip). Fixed alongside: the uploader's `patch()` matched
  by object identity and missed every update after the first — now by id.

## FOLLOW US pills per brand (2026-09-02) — D-070

- **D-070 — Five Instagram pills, not one: Private Stock (`privatestock_co`),
  Outfitters (`outfitters_original`), Higher Self (`findhigherself`), TerpKings
  (`terpkingsofficial`), Savage Squad Strains (`savagesquadstrains`).** Handles
  live in `lib/social.ts` (`INSTAGRAM_PROFILES`); `SocialButtons` maps over
  them, wraps on mobile, and the lightbox shows the same row. Tracking key is
  `social:cta:ig:{profile}:{strip|lightbox}`. Footer / hamburger menu still
  show the single Private Stock icon (not asked; easy to extend).

## 2026-09-13 — Apparel shop rebuild (Jeeter-structure), Part A

Numbering note: the social-strip decisions D-063..D-070 (2026-09-02) landed on
`main` while this work was on `dev`; the apparel decisions were first logged as
D-063..D-073 and renumbered to D-071..D-081 on 2026-09-13 when the branches merged.

- **D-071 — Three apparel page types.** `/apparel` = showcase home, `/apparel/shop`
  = shop-all grid, `/apparel/collections/{slug}` = collection grid, `/apparel/{slug}`
  stays the PDP. Product slugs `shop`, `collections`, `cart`, `checkout`, `order` are
  reserved — rejected in admin AND by the DB check
  `merch_products_slug_not_reserved` (migration 0011).

- **D-072 — Category is a fine-grained text column grouped into tabs by config.**
  Nine values on `merch_products.category`, seven sub-nav tabs, mapped in
  `lib/merchCategories.ts` (same pattern as `lib/brands.ts`). No DB enum: the
  admin select and that file are the validation. Sub-nav filters with `?tab=`;
  brand filter = chips.

- **D-073 — Colour stays a variant dimension.** One card per product; swatches =
  distinct active colours; hover previews, click commits (image, ring, size-panel
  filter); "See All" past 4 colours; `?color=` carries to the PDP. Not sibling
  products. Images are tagged per colour/role through the jsonb contract in
  `docs/MERCH-MEDIA.md` and read only via `lib/merchImages.ts`.

- **D-074 — Stock is optional per variant.** `merch_variants.stock_qty` null =
  made to order (Printify/Tapstitch), never badged; a number = tracked,
  admin-entered in v1. Threshold per product (`low_stock_threshold`, default 3).

- **D-075 — Cart drawer opens on add.** `/apparel/cart` stays as the full page
  ("View cart"); the drawer's Check Out goes wherever the cart page's does.

- **D-076 — No Add to Cart from a card without a size.** The card button opens the
  same size picker as `+` unless the product is One Size (adds directly).

- **D-077 — Reduced motion.** Crossfade, sheet/modal slide and carousel animation
  become instant under `prefers-reduced-motion`; nothing else changes.

- **D-078 — Interstitial banners are collection-scoped.** `merch_collection_banners`
  keyed by collection + `insert_after`. `/apparel/shop` uses the banners of the
  reserved collection row `slug='all'` (editable, never deletable, never in the
  carousel).

- **D-079 — Home-page content is a singleton settings row.** `merch_settings`
  (one row, `id = true`): hero headline/subline/CTA, featured collection + CTA
  label, New Releases count. Hero MEDIA still comes from `content_heroes`
  (`page='/apparel'`) so `/admin/heroes` keeps working. Seed: headline "Fall 2026
  Drop", subline "Private Stock Apparel", CTA "View more" →
  `/apparel/collections/fall-2026`, featured = `essentials`.

- **D-080 — New Releases = newest by `released_at`.** Admin-editable, defaults to
  `created_at` (backfilled), so a re-import or edit never reshuffles the row.

- **Launch collections (Ambrose, 2026-09-13).** `Private Stock Essentials`
  (`essentials`) — every existing product assigned at migration time so the home
  page is populated on the first preview; `Fall 2026 Drop` (`fall-2026`) —
  created empty. Both get a placeholder `content_heroes` default row.

- **Hero page keys are routes, not `apparel:{slug}`.** `content_heroes.page` is a
  leading-slash route everywhere (`getHeroesForPage`, `revalidateFor`, the admin
  storage folder = `page.slice(1)`), so `merch_collections.hero_page` is a
  generated column: `/apparel/shop` for `all`, else
  `/apparel/collections/{slug}`. The brief's `apparel:{slug}` draft would have
  broken all three consumers.

- **`images` jsonb left as-is in the migration.** Production on `main` still
  reads it as `string[]`; converting rows would have broken the live `/apparel`.
  `lib/merchImages.ts` normalises both shapes forever.

- **D-081 — Reference measurements supersede the brief's placement guesses.**
  The brief's card/panel geometry was written from memory; jeeterapparel.com was
  captured and measured at 1440/390 on 2026-09-13
  (`docs/reference/jeeterapparel/2026-09-13/`). Ambrose: build to the REFERENCE
  for every row except the hero —
  card image 1:1, 4-up with the measured 13 px gutter; `+` quick-add bottom-left
  and always visible (desktop and mobile); `Low Stock` badge bottom-right; size
  picker = centered modal on desktop / bottom sheet on mobile, keeping the brief's
  interior rules (SIZE_ORDER, sold-out pills disabled, One Size adds directly,
  focus handling, Escape closes); desktop card hover swaps the name/price row to
  the size select + Add to Cart, with an image crossfade ONLY when the product has
  an image tagged `role='hover'`; collection title overlaid bottom-left on the
  banner with the tagline centered below; category tiles two side-by-side, near
  square; interstitials 2:1 desktop / ~2:3 mobile. **Hero: our existing hero
  system and ratios stay unchanged — the reference's 3.2:1 is NOT adopted.**
  Ratios recorded in `docs/MERCH-MEDIA.md`.

- **Migration history back-filled.** Three migrations applied through the
  Supabase MCP on 2026-09-02/09-09 (social strip) existed only in the remote
  history; their recorded statements are now saved verbatim as
  `supabase/migrations/2026…_*.sql` so `supabase db push` sees a consistent
  history. Going forward every schema change lands as a tracked file first.

## 2026-09-13 — Apparel shop rebuild, Parts B + C (admin + storefront)

- **Part B shipped in three commits** (Home tab, Collections tab, product form
  + variants). Hero pages for collections are listed and validated
  dynamically from `merch_collections.hero_page` — never hard-coded — so a
  collection created in admin appears in Heroes without a code change.
  `/apparel/shop` and `/apparel` are static entries. Migration 20260913160000
  seeded the missing `/apparel` default hero row (placeholder media).

- **Part C shipped in the order Ambrose set:** (1) queries + card + quick-add
  modal/sheet, (2) cart drawer, (3) `/apparel/shop`, (4)
  `/apparel/collections/[slug]`, (5) `/apparel` home, then (6) the brief's
  §6.8 PDP touch-ups. Built to the reference measurements (D-081); the hero
  system is untouched.

- **Category rule (Ambrose, 2026-09-13).** Products with no category still
  appear in Shop all, New Releases and their collection; they drop out only
  under a `?tab=` filter (the tab expands to a category IN-list).

- **Landing page untouched.** The landing "Merch & Apparel" section and
  `components/site/ProductCard` are unchanged; the shop card is
  `components/shop/ProductCard`.

- **`/apparel/cart` added.** D-075 said the full cart page "remains" — it
  never existed (only checkout and order). It now exists with the checkout
  page's chrome and shares `CartLines` / `CartSummary` with the drawer. The
  header cart icon already opened the drawer, so it was left as is.

- **Grid pages render per request.** `/apparel/shop` and
  `/apparel/collections/[slug]` read `?tab=`, `?brand=`, `?page=` from the
  URL, which makes them dynamic in Next; the brief's "ISR 300" applies to
  `/apparel` (no search params) and the PDP (which reads `?color=` on the
  client to stay static). Admin saves still call `revalidatePath` for all of
  them.

- **`next/image` allowed for the website Supabase storage host** via
  `images.remotePatterns` in `next.config.ts`; every shop image declares
  `sizes`. Legacy `<img>` usage elsewhere is unchanged.

- **Quick-add on a card.** `+`, the Add to cart text button and the hover
  row's outlined button all funnel through one handler: One Size adds
  directly; a size chosen in the hover row's select adds directly; otherwise
  the size modal (desktop) / bottom sheet (mobile) opens.

- **D-082 — Landing BRANDS hover-swap is the coded Brand Gallery Hero (Ambrose, 2026-09-18).**
  Hovering BRANDS on the landing now shows the interactive four-panel gallery
  (`components/site/BrandGalleryHero.tsx`, design handoff option 2a in
  `docs/design_handoff_brand_gallery_hero/`) instead of the admin-managed BRANDS
  image. Ambrose chose "BRANDS swap only": the landing DEFAULT hero and the
  STORE LOCATOR / YOUR REWARDS swaps stay admin-managed and unchanged; hero
  height stays one-screen (`h-svh`); Outfitters is expanded by default, no
  auto-cycle. Clicking anywhere on a panel navigates to that brand's page.
  This knowingly steps outside the admin static-image-swap system for this one
  slot: the four photos are code-owned WebPs in
  `public/brand-assets/gallery-hero/` (changing them is a code change, not an
  admin upload). `HeroSwitcher` gained `navTargetNodes` — a node keyed by nav
  target wins over the DB row and works even if the row is missing/inactive;
  inactive hero layers are now `inert` + `pointer-events-none`. The `/` BRANDS
  row in `content_heroes` is left in place (no DB change) and flagged "not
  shown" in /admin/heroes. Not mounted on touch devices (no hover there, so it
  could never appear). Geometry per README: S=90px, G=3px, flex 2.2/1, 550ms
  cubic-bezier(.2,.7,.2,1); 2×2 grid when the hero is under 900px wide.

- **D-083 — Touch swipe steps through the hover-swap heroes (Ambrose, 2026-09-18).**
  Supersedes D-082's "not mounted on touch devices". On devices with no hover,
  a horizontal finger swipe on the hero steps through exactly what desktop can
  reach by hover — default → each nav-target swap in admin sort order (landing:
  default → BRANDS gallery → STORE LOCATOR → YOUR REWARDS). Swipe left = next,
  right = previous, wraps at the ends, and stays where it lands (no revert
  timer). Pager dots at the bottom of the hero on touch only; tapping a dot
  jumps to that hero; dots go black on `theme: light` assets. Lives in
  `HeroSwitcher` so it is data-driven: any page whose heroes have nav-target
  rows gets it, pages with only a default hero get neither swipe nor dots.
  Vertical swipes still scroll (`touch-action: pan-y`; a swipe needs ≥40px and
  1.5× more horizontal than vertical travel). A swipe that ends on a gallery
  panel does not follow its link; a tap does. The gallery node mounts on touch
  2.5s after load or on first touch, so a phone's first paint doesn't pay for
  its images. Below 560px the gallery's 2×2 labels step down to 9px / 19px
  (handoff 11px / 28px doesn't fit a ~190px tile). Desktop hover unchanged.

- **D-084 — Hero swipe is iPad-only; phones reverted (Ambrose, 2026-09-18).**
  Narrows D-083. Ambrose reversed the phone swipe: on phones the hero is the
  default asset only, exactly as before D-083 — no swipe, no pager dots, and
  the Brand Gallery never mounts (no image download). The interactive gallery
  is for desktop (hover) and iPad. Since an iPad has no hover, it keeps D-083's
  swipe + dots as its only way to reach the gallery. "Tablet" = no-hover device
  with a viewport of at least 700px wide AND 600px tall (the height test keeps
  landscape phones out; iPad mini is 744×1133). An iPad with a trackpad/mouse
  reports hover and gets the desktop behaviour.

- **D-085 — Rewards earning mechanic is receipt scan, not QR scan (Ambrose, 2026-09-19).**
  Supersedes BUILD-PLAN §7 Phase 4 and PSM-CONTEXT §7 ("QR on packaging →
  scan → points"). A later feature lets a member scan a purchase receipt; an AI
  reader validates it and credits 1 point per dollar spent on that purchase.
  Points redeem for merch and accessories only, never cannabis — that clarifier
  belongs in the future How It Works section, not the hero. Receipt scanning,
  the points ledger, tiers and redemption are NOT built yet.

- **D-086 — Rewards compliance gate lifted (Ambrose, 2026-09-19).**
  Ambrose confirmed counsel sign-off on the D-085 mechanic (review date not
  recorded). Closes BUILD-PLAN Open Item 5 and the Phase 4 dependency.

- **D-087 — Consumer accounts: magic link only (Ambrose, 2026-09-19/20).**
  `/signup`, `/login`, `/account`, `/auth/callback`, `POST /account/logout`.
  No customer passwords. Signup collects first name, last name, login email,
  optional personal email, birthday (month + day, no year), ZIP, a required 21+
  box and an unchecked marketing opt-in. **Personal email** captures a personal
  address when someone signs up with a work one: backup contact only, stored
  unverified, never used for login or order matching, stored null when it
  equals the login email. The newsletter is touched ONLY when the opt-in box is
  checked — then login + personal addresses go through the same path as
  `/api/subscribe` (persona `Website Sign-up – Private Stock`, source_path
  `/signup`, 15% code; existing rows reused). Form values ride in
  `user_metadata.pending_profile` and become a `customer_profiles` row only
  after the link is verified (`lib/account/ensure-profile.ts`). Table:
  migration `20260920220536_customer_profiles` — RLS, owner select/update, no
  insert policy (service role only). `/account` lists paid orders whose
  `orders.email` equals the verified login email. Staff auth is unchanged:
  `/admin/login` password + `isAdminEmail()` allowlist; `proxy.ts` now also
  refreshes sessions on `/account`, `/login`, `/signup` but gates `/admin` only.

- **D-088 — Header login icon → `/account` (2026-09-20).** Supersedes build-plan
  decision 12 ("login → rewards waitlist"). Plain link, so static pages never
  read the session; `/account` redirects signed-out visitors to `/login`.

- **D-089 — Rewards hero replaces the admin hero on `/rewards` (Ambrose, 2026-09-19; built 2026-09-21).**
  `components/site/RewardsHero.tsx`, recreated from `design_handoff_rewards_hero/`
  (copy verbatim, no "launching soon" qualifier — Ambrose's call, knowing members
  cannot earn until receipt scanning ships). `/rewards` renders `<Header />` +
  the hero instead of `HeroSwitcher`: the `/admin/heroes` rows for page
  `/rewards` no longer render there (rows untouched) and the header hover-swap
  has nothing to swap on that page. "Sign up free" → `/signup`; "See how it
  works →" → `#how-it-works`, inert until that section is built. **Theme:** the
  handoff assumed the PS Management pale-blue `--accent`; this site's
  `--accent`/`--secondary` stay neutral and the hero gets its own tokens in
  `globals.css` (`--gold`, `--gold-deep`, `--gold-ink`, `--gold-ink-muted`,
  `--ps-blue`, `--ps-blue-deep`, `--ps-navy`); Poppins gains weight 300.
  **Card size:** the README says `width:240px`, but the handoff HTML has no
  box-sizing reset, so the reference screenshot shows 280px cards — the
  screenshot wins (`box-content`). Under 460px the card stage is 36px taller so
  the toast clears the gold card's footer. Floats stop under
  `prefers-reduced-motion`; each card keeps its tilt.

- **D-090 — Event RSVPs live on privatestock.co, not Zeffy (Ambrose, 2026-09-22).** The Kickback: Bud, Bombing & BBQ (Sun Oct 25, 2026, 1–6 PM, 2929 W Fullerton Ave, free, 21+) takes RSVPs at `/events/kickback` (URL chosen by Ambrose). One RSVP per person, no plus-ones; 21+ by checkbox with ID at the door (no DOB stored); mobile optional; marketing opt-in unchecked; RSVPs stay open through the event for walk-ups. Generic `events` table so the next event is a row, not a rebuild. PRD `claude/PRD-KICKBACK-RSVP.md` Rev 3.

- **D-091 — Integration rule rewritten: one ecosystem, two databases, API-connected (Ambrose, 2026-09-22).** Supersedes the "no connection in either direction" wording of guardrail #1. Data should flow both ways; the website still never holds a PSM database key. Website → PSM goes only through purpose-built PSM Edge Functions with a shared secret (`PSM_INGEST_TOKEN`, header `x-ps-ingest-token`): `ingest-event-rsvp` and `dispensary-directory` (`docs/psm-side/W4-event-rsvp-ingest.md`). Options rejected: a PSM service key on the website server (breach radius = all of PSM incl. payroll) and merging databases.

- **D-092 — Budtender comped plates: 50, first come; waitlist after (Ambrose, 2026-09-22).** A self-identified budtender at a licensed IL dispensary gives dispensary name + town/city and gets a free BBQ plate while plates last; #51+ join a plate waitlist that Ambrose releases manually (no auto-promote). Allocation is race-safe in `claim_rsvp()` (event row lock). Budtenders are told on the form, confirmation, ticket and every email to bring a valid IDFPR dispensary agent badge; badges are checked in person only, no badge numbers collected online. Counsel review: not needed (Ambrose).

- **D-093 — Scheduled reminders, email only (Ambrose, 2026-09-22).** Admin-editable schedule per event (absolute time or "N days from event day at HH:MM" CT), audience filters, merge-field templates, test send, per-recipient send log (unique per reminder+guest, so no duplicates), Resend batches of 100, bounce tracking via Resend webhook. Defaults: Oct 18 10:00, Oct 24 10:00, Oct 25 10:00 (all), Oct 26 11:00 (checked in). Trigger is pg_cron + pg_net in the website Supabase project every 10 min → `/api/cron/event-jobs` (Vercel Hobby crons are daily). SMS off: carriers/Twilio reject cannabis traffic (error 30940); schema keeps a `channel` column for a future cannabis-compliant provider.

- **D-094 — Event email identity (Ambrose, 2026-09-22).** From "The Kickback" <events@privatestock.co>, reply-to ambrose@privatestock.co. Reminder links use the guest's ticket token; cancel and unsubscribe need a button click on the ticket page (no GET side effects, so link scanners can't cancel tickets). Unsubscribe also sets `subscribers.consent_marketing = false` for that address.

- **D-095 — Every RSVP syncs to the PSM CRM with consent flagged; attribution via crm_qr_codes (Ambrose, 2026-09-22).** Contacts upsert by email; budtenders get `audience_type = budtender`, `role_title = Budtender` and `account_id` = the PSM account picked in the autocomplete (auto-link, D-024 in PRD); consent lands in new PSM columns `crm_contacts.marketing_opt_in(_at)` (approved migration). Source = one `crm_qr_codes` row "The Kickback 2026" + one `crm_signups` row per contact — no change to `crm_contacts.source`. Renegades of Funk get no list access.

- **D-096 — Check-in-only staff role (Ambrose, 2026-09-22).** `staff_roles` (email → `checkin`), managed at /admin/staff (creates a password account). Door staff sign in at /admin/login?next=/checkin/<slug> and can only use `/checkin/*`, which lives outside `/admin` so they never pass `isAdminEmail()`. Steps are one-way and timestamped with the staff email: check in → badge verified → plate given (plate requires badge; DB check constraint too).

- **D-097 — Dispensary autocomplete fed from PSM, IDFPR as cross-check (Ambrose, 2026-09-22).** `dispensaries` mirrors PSM `retail_accounts` (274 active; public-safe columns only) via `dispensary-directory`, refreshed daily by the cron and on demand in admin. IDFPR's adult-use list (271 active, updated 2026-01-09) matched 187 PSM license numbers; most of the rest are PSM rows holding old 280.x medical numbers or typos — a separate PSM data-cleanup task. Event palette tokens `kb-yellow` #f7d117 / `kb-blue` #2458d6 (from the sponsorship deck) are event-page-only.

- **D-098 — A guest who re-RSVPs as a budtender is upgraded in place (Ambrose, 2026-09-22).** Found in production testing: a confirmed guest who came back and ticked "I'm a budtender" got "already on the list" and silently no plate. `claim_rsvp()` now upgrades that row under the same event-row lock: budtender + dispensary set, plate reserved or waitlisted, CRM re-sync queued, new confirmation email (with the IDFPR badge block); ticket token, name, phone, consent and check-in state are kept. It returns `upgraded: true` and the form says "You're now on the list as a budtender". Every other repeat submit is unchanged. Migration `20260922180000_claim_rsvp_budtender_upgrade` (applied to production 2026-09-22, backward compatible; rollback = re-run the original definition from `20260922160000_events_rsvp.sql`).

## 2026-10-04 — TerpKings King Origins: star chart + Beat the Forecast

PRD: `claude/PRD-TERPKINGS-KING-ORIGINS.md` (Rev 2, signed off "proceed" 2026-10-04). PRD labels in parentheses. How-to: `docs/TERPKINGS-KINGS.md`.

- **D-099 — Floraxa's home world is Mars; the Bermuda seabed garden survives (PRD D1; Ambrose, 2026-10-04).** The time-travel element is dropped. On the chart Floraxa has a line to Mars plus a second Earth marker, "Bermuda seabed garden".

- **D-100 — v1 is the star chart plus one game, Beat the Forecast (PRD D2; Ambrose, 2026-10-04).** The other game concepts (Quadrantid Run, Parity, Root Signal, Lunar Still), live sky, live planet distances, per-King URL deep links, leaderboards and game audio are parked.

- **D-101 — Every world is drawn in the single TerpKings green; Earth is the only off-color node (PRD D3; proposed, accepted with "proceed" 2026-10-04).** Earth uses the page's existing amber `#FFB000`. One constant, `EARTH_COLOR` in `StarChart.tsx`, switches it.

- **D-102 — Two-band scale with a labelled break (PRD D4; proposed, accepted 2026-10-04).** Inner band (Venus, Earth, Moon station, Mars) in light-minutes; outer band (Arcturus, 55 Cancri, Kepler-51) log-scaled in light-years, 10 to 10,000 ly.

- **D-103 — King chart data is a static config, `lib/terpkings/kings.ts` (PRD D5; proposed, accepted 2026-10-04).** Dossier copy, videos and posters stay in `lib/terpkings-content.ts`; the two join on `id` === `slotId`.

- **D-104 — No server state for the game (PRD D6; proposed, accepted 2026-10-04).** No leaderboard, accounts or rewards points. The best result is kept in the visitor's localStorage only (`tk:forecast-best`).

- **D-105 — The chart lives inside FILE 03 as the King selector, not as a new section (PRD D7; proposed, accepted 2026-10-04).** Selecting a world selects that King exactly as a ▸ tab does. The tab list stays as the accessible text selector; chart, tabs and ←/→ share one selection state in `TKDossiers.tsx` (`selectKing`).

- **D-106 — The game opens as a TERPKINGS OS terminal overlay from a RUN FORECAST TEST control in Sur'Haze's dossier (PRD D8; proposed, accepted 2026-10-04).** Its code loads on click only.

- **D-107 — No counsel review before merge (PRD D9; Ambrose, 2026-10-04).**

- **D-108 — The King videos are the character visuals (PRD D10; Ambrose, 2026-10-04).** The chart adds no portraits and no bios; the dossier carries the story.

- **D-109 — Chart selection behaves exactly like a ▸ tab for sound (Ambrose, 2026-10-04).** Today a King change remounts the clip, which plays with sound when the browser allows it and the visitor has not muted. The chart adds no new unmute path and `TKKingVideo` is not changed; forcing clips muted until TAP FOR SOUND was rejected as a change to King-video behaviour.

- **D-110 — Named analytics events go through a consent-gated `trackEvent` (Ambrose, 2026-10-04).** `web_events` has no payload column and no DB change was allowed, so `trackEvent(eventType, detail)` in `components/site/Analytics.tsx` stores `detail` as a short JSON string in `element`. Events: `king_select` `{king, source: chart|tab|arrow}`, `forecast_start`, `forecast_complete` `{accuracy: 0-50|51-60|61-100}` — the bucket only, never the input sequence. It is a no-op unless the consent cookie is `accepted`.

- **D-111 — New TerpKings components sit beside their siblings (Ambrose, 2026-10-04).** `components/brand/terpkings/StarChart.tsx` and `ForecastGame.tsx`, not the PRD's `components/terpkings/`. `lib/terpkings/kings.ts` and `lib/terpkings/forecast.ts` as written.

- **D-112 — The chart reuses the page's hard-coded greens (Ambrose, 2026-10-04).** The TerpKings page has no CSS variables, so the chart uses the same literals (`#A8C64E`, `#D8F26E`, `#5B6E35`) rather than introducing `--tk-green`.

- **D-113 — FILE 03 layout (Ambrose, 2026-10-04).** The chart is a full-width row at the top of the dossier screen, above the unchanged name/video/tabs | dossier grid, with its height reserved (260 px on phones, 320 px from `md`). On phones it bleeds to the screen edge and uses short world labels; the full "world / star" name is in the readout under the chart.

- **D-114 — Predictor tests use Node's built-in runner (Ambrose, 2026-10-04).** `npm test` runs `node --test lib/terpkings/forecast.test.mjs`; no test dependency was added and CI is unchanged.

- **D-115 — Camera tween on chart selection removed (Ambrose, 2026-10-05); selection is immediate. Amends PRD King Origins §6.** Selecting a world on the star chart sets the shared selection at once on every device, the same path reduced motion already took; the chart's view never moves or scales. The tween, its animation-frame loop and the stalled-tween fallback timer are deleted from `StarChart.tsx`. The readout's distance counter still ticks up (final value shown instantly under reduced motion); meteor dashes, the Dulcir toggle and the selected-node highlight are unchanged.

- **D-116 — Store locator ZIP search returns the nearest five (Ambrose, 2026-10-21).** Typing a 5-digit Illinois ZIP ranks stores by straight-line distance from that ZIP's Census centroid (`lib/il-zip-centroids.ts`, 1,396 ZCTAs, loaded lazily) and shows the closest five with miles; any other text keeps the existing substring match on name / chain / city / zip / street. Five, not three: three is thin anywhere outside Chicago. No outside geocoding service, no visitor location, nothing to put behind consent. Stores without coordinates cannot be ranked and are omitted from ZIP results. A non-Illinois ZIP gets an explicit "isn't an Illinois ZIP" message.

- **D-117 — Retail-account geocoding becomes a weekly PSM job, not nightly (Ambrose, 2026-10-21).** 21 accounts had entered the publish set since the one-time W1 backfill with no coordinates. 16 were filled from the Census batch geocoder on 2026-10-21 (`geocode_source = 'census_batch_exact'`); the remaining 5 have CRM addresses Census cannot resolve. `docs/psm-side/W5-weekly-geocode.md` specs a Sunday pg_cron pair (fire requests 08:00 UTC, reconcile 08:20 UTC) that fills `latitude is null` rows only, exact matches inside the Illinois bounding box only. Applied only after a separate "proceed".

- **D-118 — Product pages match dispensary menus at the strain level (Ambrose, 2026-10-21; PRD-PRODUCT-PAGE-AVAILABILITY).** `catalog_products.strain_key` and `product_availability.strain_key` are generated columns computed by `public.strain_key(text)` (migration `20261022013053_strain_key`), mirrored in `lib/strainKey.ts`: brand, bracket tags, pipe category tags, format and size vocabulary stripped; real strain words kept ("Razz Gas", "Forbidden Fruit"). 799 of 871 availability rows matched on day one. `getAvailabilityForProduct()` joins on `(brand, strain_key)` and groups per store with the sizes seen (`variant`), the page's own size first.

- **D-119 — Product-page availability shows every format of the strain and all matching stores (Ambrose, 2026-10-21).** A flower page lists stores whose menu carries the strain as a vape or pre-roll too, labelled by chip ("Vape · 0.5g", "10pk · 3.5g"); no cap on the store count (the locator's nearest-five is for browsing the whole estate). The shared ZIP box (`components/site/useZipDistance.ts`, D-116) sorts by distance; default order is page-size matches, then live stores, then Chicago, then city. When no menu lists the strain the section shows the brand's stores and a link to `/store-locator?brand=`, never a dead end. Admin `/admin/products` shows each product's key and store count so a zero stands out.

- **D-120 — Shipping is USPS only, domestic only, rated live by ZIP through Shippo (Ambrose, 2026-10-21; supersedes D-039's flat rate).** Two services: *Standard* = USPS Ground Advantage, *Priority* = USPS Priority Mail; tracking is included in both, no Express, no Media Mail. Ship-from is 2400 Greenleaf Ave, Elk Grove Village, IL 60007. The cart page takes a ZIP and shows both priced options; the choice is stored beside the cart. Both rails RE-QUOTE server-side from the ZIP (`shipCart()`), so the browser never supplies the amount; the PayPal rail quotes from the address ZIP typed at checkout. `orders.shipping_service` and `orders.shipping_quote_id` (Shippo's rate id, reusable for the label) record what was charged.

- **D-121 — The $75 rule stays, Standard only (Ambrose, 2026-10-21).** Merchandise subtotal ≥ $75 before discounts → Standard is free; Priority always costs its quote. `ShippingLine` reads "USPS shipping by ZIP · Free standard shipping over $75".

- **D-122 — Shippo outage never blocks checkout (Ambrose, 2026-10-21).** No key, a 3 s timeout, an HTTP error or no Ground Advantage rate → one flat Standard option at $6.99 (`SHIPPING_FALLBACK_CENTS`), the $75 rule still applied, and the order flagged `shipping_quote_fallback` (amber "flat rate" in `/admin/orders`). Packed weight/size live on `merch_variants`; a variant without them uses the store default (12 oz, 10×8×2 in) and `/admin/apparel` flags "no weight".

- **D-123 — Pre-orders are a product date, shown everywhere (Ambrose, 2026-10-21).** `merch_products.ships_after` (admin: "Pre-order — ships by"). `preorderLine()` renders "Pre-order · ships by January 31, 2027" on the product page, cart lines, the cart/checkout shipping block, Stripe's checkout page (line description + custom text), the order page and the confirmation email; the order freezes the latest date across its lines in `orders.ships_after`. A mixed order ships together when the pre-order item arrives.

- **D-124 — The Lumen War Saga: free 8-page preview, print issue sold as merch (Ambrose, 2026-10-21/22).** `/terpkings` FILE 02 buttons are now "► FREE PREVIEW" and "GET PRINT ISSUE FOR $5.99" (price read live from the variant). The preview is PDF pages 10–17 rendered by `scripts/render-comic-preview.mjs` (poppler `pdftoppm`; pdf.js drops the Bangers caption font) into `public/terpkings/comic-preview/`, shown in `CatalogModal` with `theme="terpkings"`; the PDF itself never enters the repo. `FlipBook` gained `basePath`, `altPrefix` and a `trailing` React page: here the pitch ("END OF FREE PREVIEW." + add-to-cart), which fires `comic_preview_complete`. The print issue is merch row `the-lumen-war-saga-part-1-print-issue` / SKU `TK-COMIC-01`, $5.99, brand TerpKings, category accessories, `ships_after = 2027-01-31`, 6 oz / 7×10¼×¼ in (estimate — correct in admin after weighing), so it appears on `/apparel` and the TerpKings merch grid and ships under the USPS rule (D-120). Before the row exists the print button renders disabled ("PRINT ISSUE — COMING SOON"), never a dead link. Blurb no longer says "free to read digitally". Events: `comic_preview_open`, `comic_preview_complete`, `comic_add_to_cart {source: section|preview}`, all consent-gated.

- **D-125 — The iHeartJane sheet sync is being retired; /admin/products becomes the source of truth for product data and images (Ambrose, 2026-10-22; prompt P1 of 4).** P1 = migration + image pipeline + admin API routes only. The sync engine, the admin product form and the public product components are untouched until later prompts. Migration `20261022140000_catalog_image_pipeline` adds `catalog_products.image_storage_path`, `image_error`, `image_source_url`; `image_source_url` was back-filled from `image_url` on 303 of 328 rows for audit/rollback only.

- **D-126 — Product images are processed server-side with sharp into three WebP renditions (Ambrose, 2026-10-22).** `lib/catalog/product-image.ts`: auto-orient, strip metadata, cap the long edge at 1600 px, WebP q82 at 400/800/1600 (never upscaled — a smaller source is emitted at its own width under the same filename). Keys: `products/catalog/{productId}/{sha1(source).slice(0,8)}/{400|800|1600}.webp`, one-year cache, upsert. `image_url` stores the 800 rendition's public URL (same shape heroes/apparel use); `productImageSrcSet(path)` gives src/srcSet/sizes for later UI prompts. `sharp` moved from devDependencies to dependencies.

- **D-127 — Originals are staged in Storage, not POSTed to the route (Ambrose, 2026-10-22).** Vercel caps request bodies at 4.5 MB, so the browser PUTs the ORIGINAL bytes (no browser-side shrink/webp — the server is the only lossy step) to `products/_staging/{name}.{jpg|png|webp}` via the existing signed-upload action, then calls `POST /api/admin/products/[id]/image` with `{ sourcePath }`. The route downloads, processes, deletes the product's previous renditions, updates the row, revalidates, and removes the staging object in `finally`. `cleanupStagingObjects()` deletes `_staging/*` older than one hour at the start of every image route — no cron. The `products` bucket `file_size_limit` moved from 10 MB to 15 MB (and `BUCKET_RULES.products.imageMaxBytes` to match).

- **D-128 — HEIC/HEIF is not accepted (Ambrose, 2026-10-22).** The prebuilt sharp binaries (local and Vercel) have no HEIC decoder. Accepted types are jpeg/png/webp only, in `buckets.ts` and the pipeline; a HEIC upload returns a typed `unsupported_type` error telling the user to export the photo as JPEG from their phone and re-upload.

- **D-129 — Admin image routes reuse `requireAdmin()` from `lib/events/staff.ts` and `revalidateFor({ kind: "products" })` (Ambrose, 2026-10-22).** No new guard. Routes: `POST`/`DELETE /api/admin/products/[id]/image` and `POST /api/admin/products/apply-image` (`{ sourceProductId, targetProductIds[] }` — server-side `storage.copy()` of the three objects into each target's own path, previous renditions deleted first; for the SSS pre-roll family and the products sharing one Drive image). Pipeline failures land in `catalog_products.image_error` without touching the live image fields. Pipeline tests run under Node's runner (`lib/catalog/product-image.test.mjs`, added to `npm test`).

- **D-130 — Sheet sync frozen pending removal; /admin/products is the source of truth (Ambrose, 2026-10-22; prompt P2 of 4).** The `sync-sheet` cron entry is gone from `vercel.json`, `SyncButton` is deleted and nothing calls `syncFromSheet()` (the function and `lib/sheet-sync/*` stay until P4). Every field on every product is editable regardless of `source`; creates are `source='manual'`, `sync_status=null`, and `sheet_row_ref` is never written. Delete is SOFT only: hide (`is_active=false`) with Restore; no hard-delete path in the UI. Duplicate makes a hidden copy (name + " (copy)", slug re-derived, no image). The list filters by brand / category / Show (Visible · Hidden · All) / Image missing, shows `image_error` inline, and bulk-selects rows for Hide, Show and "Apply image from…" (batched to `APPLY_IMAGE_MAX_TARGETS`). Showing a product (single, bulk, restore or editor save) also clears `sync_status` / `quarantine_reason`, because `lib/data.ts` lists only `sync_status null|ok` and the admin's decision to show it is final.

- **D-131 — Product images render from the Storage renditions, with the brand logo as the placeholder (Ambrose, 2026-10-22).** `components/site/ProductImage.tsx`: `image_storage_path` set → `<img srcSet sizes loading="lazy" decoding="async">` over 400/800/1600 (card `sizes` "(min-width: 768px) 220px, 45vw", detail "(min-width: 768px) 600px, 100vw"); a legacy `image_url` (Drive links until the P3 import) → plain lazy `<img>`; `image_missing`, empty `image_url` or the old `/placeholders/product.png` → `ProductImagePlaceholder` (brand logo from `lib/brands.ts` centered on the same tile, on-dark logo for dark tiles, generic PNG when a brand has no logo). Wired into `ProductCard` (via `product={p}` — merch keeps `imageUrl`), `TKCatalog`, the product detail page (also OG / JSON-LD use the 1600 rendition) and the Outfitters collection tiles. `TKSignalFeed` shows social tiles, not catalog products, so it is unchanged. Pure URL helpers moved to `lib/catalog/product-image-urls.ts` (client-safe); `lib/catalog/product-image.ts` re-exports them. The admin uploader gained a `raw` mode + `naming="exact"` so the ORIGINAL file lands at `products/_staging/{uuid}.{ext}`; HEIC is refused in the browser with the export-as-JPEG message.

- **D-132 — Legacy Drive images are imported into Storage renditions ONCE, from the admin, in batches of 25 (Ambrose, 2026-10-22; prompt P3 of 4).** `lib/catalog/import-legacy-images.ts` (+ pure helpers in `lib/catalog/legacy-drive.ts`, unit-tested under Node's runner): candidates are rows with `image_storage_path IS NULL` whose `image_source_url` is on `lh3.googleusercontent.com` or `drive.google.com` (either form, with or without `=w1200`). A batch takes the next 25 candidates plus every candidate sharing one of their Drive file IDs, downloads each file once from `https://lh3.googleusercontent.com/d/{id}=s1600` (20 s timeout; 1600 is the pipeline's own long-edge cap, so the renditions are identical and the download is ~3.5 MB instead of the ~12 MB 3000×3000 originals), treats Google's 200 + HTML "need access" page as a 403, runs the P1 pipeline once per file and `copyProductImage` for the other products on it, then revalidates. Success: `image_url` = 800 URL, `image_storage_path`, `image_missing=false`, `image_error=null`. Failure: `image_error = "legacy import: {reason}"`, `image_missing=true`, `image_url` untouched; failed rows leave the candidate set so the loop terminates (an opt-in "Retry failed" re-includes them). `image_source_url` is never written. Dry run downloads + validates and writes nothing. `POST /api/admin/products/import-legacy { dryRun, retryFailed? }` (same `adminContext` gate as the P1 routes, `maxDuration 300`, stops starting new files past 80 % of the budget and reports `remaining`). This is a one-time cutover, not a sync.

- **D-133 — Placeholder / empty rows are flagged, not imported (Ambrose, 2026-10-22).** A confirmed admin action ("Mark placeholder rows as image-missing", `markPlaceholderRowsMissingAction`) sets `image_url=null, image_missing=true` on rows still at `/placeholders/product.png` and `image_missing=true` on rows with an empty `image_url`; rows with a storage path are never touched. Both cutover panels on `/admin/products` render only while the page's server-side counts are non-zero. The "Image missing (N)" count in the filter bar now reflects the other active filters (brand / category / show / search).

- **D-134 — Cutover verification is a plain SQL script, run by Ambrose (Ambrose, 2026-10-22).** `scripts/verify-image-cutover.sql`: `image_url` by host, Drive rows without an `image_error` (must be zero), rows with `image_error`, storage-path rows whose `image_url` is the 800 rendition, remaining placeholder / unflagged-empty rows. Target: no `googleusercontent` / `drive.google.com` `image_url` except rows with `image_error` set.

- **D-135 — The iHeartJane sheet sync engine is deleted; public visibility is `is_active` alone (Ambrose, 2026-10-22; prompt P4 of 4).** Removed: `lib/sheet-sync/*` (run, map, fetch, csv), `app/api/cron/sync-sheet`, `syncFromSheet()` / `SyncSummary`, the `IHEARTJANE_SHEET_ID` entry in `.env.example` (Ambrose removes the Vercel value himself), and every `sync_status` / `quarantine_reason` / `sheet_row_ref` write or read in app code: `lib/data.ts` no longer applies `PUBLIC_SYNC_FILTER`, `visibilityPatch` only toggles `is_active`, and the "excluded until shown" badge is gone. Verified before the change: the 303 rows carrying `sync_status` (`ok` / `missing_from_sheet`) include no row that was active yet filtered out, so nothing changes on the public site. `slugify` moved to `lib/slug.ts` (shared by the product, apparel and collection forms; unit-tested). `strain_key` is a `GENERATED ALWAYS AS strain_key(name)` column — confirmed with a read-only query (328 rows, 0 mismatches) — so the admin never writes it. No package was removable (the sync used plain `fetch` + its own CSV parser) and `next.config.ts` already had no Drive hosts. The columns `sheet_row_ref`, `source`, `synced_at`, `sync_status`, `quarantine_reason`, `strain_key` stay until a later cleanup migration. Historical mentions in `supabase/seed.sql` and the early migrations are left as-is.

- **D-136 — The legacy image import panel keeps a retry path (Ambrose, 2026-10-22; P3 review).** `LegacyImportPanel` renders while candidates > 0 OR previously-failed rows > 0 and hides only when both are zero. With only failed rows left it opens in retry mode: "Dry run next 25" then "Retry failed (next 25)" (the same route with `retryFailed: true`). The P1 routes already clear `image_error` on a successful upload (`POST /api/admin/products/[id]/image`) and on `apply-image`, so a manual fix also removes the row from the failed set.

- **D-137 — The website catalog is synced from PS Management over the existing publish channel (Ambrose, 2026-10-23; M1 of the PRD `claude/website-catalog-sync-prd-2026-10-23.md` in the PS Management Claude Project).** `POST /api/psm/publish` (D-058) accepts an optional `catalog` block beside `stores`/`availability`; `stores` is optional only when `catalog` is present, a body with neither is 400, and the FORBIDDEN key regex applies to catalog rows too (a future price column on the PSM view fails the whole batch with nothing written). `catalog_products.psm_sku_id` (uuid, unique) is the durable link. Per row: psm_sku_id must be a UUID, brand on the allowlist (stored in the canonical spelling), name non-empty, is_active boolean — otherwise the row is dropped and counted in `rejected`; strain_type is lowercased and null unless indica/sativa/hybrid; `image_url` must start with `https://skdhqrjxvhegbufykhyp.supabase.co/storage/v1/object/public/product-images/` or it is nulled and counted in `image_rejected` (the row still syncs). An empty validated catalog is refused (400 catalog-only; `catalog.error` beside the stores counts otherwise). **Synced fields (PSM owns):** name, brand, description, category, format, weight, strain_type, lineage, is_active, psm_image_url, psm_synced_at. **Website-only fields (never touched by the sync):** slug, thc_range, terpene_profile, terp_category, sort_order, image_url, image_storage_path, image_source_url, image_missing, sheet_row_ref, source, sync_status. New PSM SKUs auto-insert with `source='psm'`, `sync_status='ok'`, slug = `slugify("{brand} {name}")` with `-2`, `-3`… collision suffixes against every existing slug, website image fields null and `image_missing` = (no PSM image). Upserts run in chunks of 100 on the admin client; any write error is a 500 with the counts so far and a retry is safe. Revalidation: `/`, `/store-locator`, `/products`, every touched product page (capped at 300) and every brand page. **Images are hotlinked from PSM Storage transforms:** `ProductImage` prefers `psm_image_url` and renders `/storage/v1/render/image/public/…?width={400|800|1600}&quality=75` (`psmRenditionUrls` in `lib/catalog/product-image-urls.ts`); a load error falls back ONCE to the plain object URL (`components/site/PsmProductImg.tsx`, the only client piece), a second error falls through to the website's own chain (storage renditions → legacy image_url → brand placeholder). OG / JSON-LD use the 1600 transform. **/admin/products is read-only for synced fields:** rows with a psm_sku_id lock name, brand, description, category, format, weight, strain_type, lineage, is_active and the image with the line “Managed in PS Management → Resources → Product SKUs. Edit there; the website updates daily or on Publish.”; `saveProduct` strips those fields server-side whatever the form posts; single and bulk Hide/Show/Restore skip PSM rows (bulk reports `skipped`), bulk Apply-image skips them, and the two image routes (`/api/admin/products/[id]/image`, `apply-image`) refuse them with 409. Duplicate is allowed and makes a manual copy (psm_sku_id null, source='manual'). The list shows a blue PSM badge with “Synced Nh ago”. Website DB columns (applied 2026-10-23 by Ambrose; repo parity in `supabase/migrations/20261023190000_catalog_products_psm_sync_columns.sql`, rollback in `supabase/manual/`): `psm_sku_id uuid unique`, `psm_image_url text`, `lineage text`, `psm_synced_at timestamptz`; the `source` check now allows `'psm'`.

- **D-138 — PSM image transforms request `resize=contain` (Ambrose, 2026-10-30).** The D-137 rendition URLs sent only `width` + `quality`, and Supabase Storage's image transform defaults to `resize=cover`, which with a single dimension keeps the original height and crops the width: the 3000×3000 PSM PNGs came back as 400×3000 / 800×3000 strips, so every PSM-synced product rendered as a tall sliver on `/products`, the product detail page and the `/admin/products` thumbnails (verified by fetching the transforms directly). `psmRenditionUrl` in `lib/catalog/product-image-urls.ts` now appends `&resize=contain` (proportional scale, no crop — a square source returns `width×width`); it is the single helper every consumer uses, so no component changed. Website-hosted renditions (`image_storage_path`) are pre-sized by the sharp pipeline and were never affected. Unit test updated.

- **D-139 — Admin dashboard P1: grouped sidebar + `/admin` dashboard over the website's own tables (Ambrose, 2026-11-02; P1 of 4, no migrations).** Sidebar (`components/admin/AdminSidebar.tsx`, rendered by the `(protected)` layout): Home, Analytics (placeholder route, "Coming in Phase 3"), then COMMERCE (Orders), CATALOG (Products, Apparel), CONTENT (Heroes, Banners, Blog, Social Media), COMMUNITY (Subscribers, Messages, Events, Check-in Staff); lucide icons, left accent bar on the active item, count badges on Orders (orders to ship) and Messages (`messages.status = 'new'`); below `md` it collapses to a top bar with a menu toggle. Check-in staff never reach `/admin` (proxy + layout allowlist), so the dashboard needs no extra gate. Dashboard queries live in `lib/admin/dashboard.ts` (service role, `force-dynamic`, same pattern as `/admin/orders`); day buckets are America/Chicago (`lib/admin/chicago.ts`). Definitions: paid order = `status='paid' AND fulfillment_status <> 'canceled'`, bucketed on `paid_at` falling back to `created_at`; revenue = `total_cents` (one marked line in `orderRevenueCents` swaps in `refunded_cents` in P2); **orders to ship** = paid AND `fulfillment_status IN ('new','packed')` AND (`ships_after IS NULL OR ships_after <= today`); **with provider** = paid AND `placed_with_provider` (own To-do row); **pre-orders pending** = paid, `new`, `ships_after > today`; low stock = active variants with `stock_qty <= merch_products.low_stock_threshold`; no image = `catalog_products.image_missing = true AND is_active = true` (hidden products need no image); upcoming event = `events.starts_at >= today`. Sales chart is hand-rolled SVG (no chart dependency) with segments **All / Apparel / Other**: Apparel = line items whose `merch_products.category` is in `lib/merchCategories.ts`, Other = everything else; segment bars are item subtotals, All is order totals. Conversion 30d renders "—" until Phase 3.

- **D-140 — Analytics P2: capture extension, refunds, nightly rollup + 90-day purge, Vercel Web Analytics (Ambrose, 2026-11-02; P2 of 4).** One additive migration, `supabase/migrations/20261102190000_analytics_p2.sql`, applied by Ambrose: `web_events` + `visitor_id`, `device` ('mobile'|'tablet'|'desktop' by viewport width <640/<1024), `brand` (first path segment when it is an allowlisted brand slug or `apparel`; null otherwise), `props jsonb`; index `web_events_type_ts_idx (event_type, ts)`; `orders` + `refunded_cents int not null default 0`, `refunded_at`, and `web_session_id` / `web_visitor_id` (added beyond the PRD because PayPal has no free-form metadata — the pending order row carries the attribution for both rails, Stripe metadata is a copy); new table `web_events_daily (day, brand, path, event_type) → events, sessions, visitors`, RLS on, no policies. **Identity:** `session_id` unchanged (sessionStorage UUID); `visitor_id` = first-party cookie `ps_vid`, random UUID, 1 year, SameSite=Lax, Secure, written only after consent. No PII in any column; `/api/events` validates every field (event-type pattern, device enum, brand allowlist, flat primitive props ≤ 2 KB, email/phone-shaped strings rejected) and 400s the batch. **Events added:** `product_view` {product_id, kind} from `ProductViewTracker` (apparel detail, catalog detail); `add_to_cart` {product_id, variant_id, qty, cents} from the single `add` in `lib/cart/context.tsx`; `checkout_start` {cents, items, rail} from the Stripe button and the PayPal createOrder; `purchase` {order_id, cents} written server-side in `finalizeOrderPaid` for both rails, with `session_id = 'server:<order id>'` and `props.unattributed = true` when the order has no web ids. Existing names unchanged. **Refunds:** Stripe `charge.refunded` (subscribe it in the Stripe dashboard) assigns the cumulative `amount_refunded` to `refunded_cents`, sets `refunded_at`, and moves `status` to `refunded` when it covers the total; replays are idempotent. PayPal has no webhook route, so PayPal refunds are deferred to manual entry. Dashboard revenue = `total_cents − refunded_cents`. **Cron:** `vercel.json` schedules `GET /api/cron/analytics-rollup` at 09:10 UTC daily (03:10 Chicago both DST sides), bearer-checked with `CRON_SECRET`; it upserts yesterday + today-so-far into `web_events_daily` (brand derived from path for pre-P2 rows) and then purges `web_events` older than 90 days in batches of 5,000 within a 240 s budget. A one-time backfill (Aug 16 → today) is a separate follow-up. **Vercel Web Analytics:** `@vercel/analytics` is the one new dependency; `VercelAnalytics` mounts it inside the consent provider so the script loads only after "accept" (guardrail #6), on public pages via `SiteProviders`.

- **D-141 — Analytics P3: `/admin/analytics`, rollup backfill, Conversion 30d (Ambrose, 2026-11-02; P3 of 4, no migrations, no new dependencies).** **Backfill:** `rollupDays` moved to `lib/analytics/rollup.ts`; `GET /api/cron/analytics-rollup?from=YYYY-MM-DD&to=YYYY-MM-DD` (Chicago day keys, inclusive, ≤ 31 days, same `CRON_SECRET` bearer) rolls up only that range and skips the purge; without params the nightly behaviour is unchanged. Procedure: call it against production in ≤ 31-day chunks from 2026-08-16 to today with `Authorization: Bearer $env:CRON_SECRET`; reruns upsert the same keys. **Source rule** (`lib/admin/analytics.ts`): a window whose start is within the last 90 Chicago days is served from raw `web_events` (streamed one 1,000-row page at a time, distinct counts via per-day / per-step id sets — no RPC); a window reaching further back is served from `web_events_daily`, where sessions/visitors are sums across (brand, path) rows and therefore approximate, and referrers / UTM / devices / new-vs-returning are null ("Not available beyond 90 days"). Brand filter: `all`, the four brand slugs, `apparel`, or `landing` (= brand null and path `/`); brand is derived from the path for pre-P2 rows. **Funnel:** distinct sessions with `product_view` → `add_to_cart` → `checkout_start` → `purchase` in the window, each session once per step, drop-off relative to the previous step; `server:<order id>` sessions count toward Purchase only. **Conversion:** purchase sessions ÷ sessions with ≥ 1 pageview (same window and brand filter); the dashboard's Conversion 30d card uses the last 30 Chicago days of raw events and shows "—" only at zero sessions. **New vs returning:** a visitor is returning if any event with that `visitor_id` precedes the window start (looked back up to 90 days); windows starting before 2026-11-02 report "—" because `visitor_id` did not exist. **Engagement:** `king_select` is broken down by the `king` field in `element`; comic preview open/complete are event counts; per-king breakdown is unavailable from rollups. **Exports:** `GET /api/admin/analytics/export?table=…` re-checks the admin allowlist via `requireAdmin()` and writes CSV through `lib/csv.ts`; no visitor or session ids are ever rendered or exported. Shared admin UI pieces moved to `components/admin/panels.tsx`; `TrafficChart` is a sibling of `SalesChart`.

- **D-142 — Admin P4: Discounts, Customers, ⌘K, Monday digest, Orders CSV (Ambrose, 2026-11-02; P4 of 4, no migrations, no new dependencies).** **Discount model:** single-use percent codes only, each backed by its own Stripe promotion code (`max_redemptions: 1`) on a per-percentage coupon whose fixed id is the cache — `PS_NEWSLETTER_15` for signup codes (unchanged) and `PS_ADMIN_{pct}` for admin-issued codes. Code format is `PS{pct}-XXXXXX` from the shared generator (`lib/commerce/discount-codes.ts`). `subscriber_id IS NULL` is the admin marker: admin codes skip Stripe's `first_time_transaction` restriction and the prior-paid-order check in `validatePromo`; newsletter codes keep the first-order rule. An admin batch is 1–50 codes of one pct with an optional expiry day (valid through the end of that Chicago day; mirrored to Stripe `expires_at`); the codes are shown once with copy-all and CSV, and listed on `/admin/discounts` (status Open / Redeemed / Expired derived from `redeemed_at` / `expires_at`, Redeemed winning; subscriber email; redemption date + order link via `orders.discount_code_id`; filters by status and code/email; 50 per page). **Expire semantics:** "Expire now" = `expires_at = now()` AND the Stripe promotion code set `active: false`, via `expireDiscountCode()` in `lib/commerce/discounts.ts`, lifted from the subscriber removal flow which now calls the same helper; idempotent (an already-expired row keeps its original `expires_at`, Stripe is asked again harmlessly, stub ids are skipped). Multi-use and fixed-amount codes need schema changes and are out of scope. `discount_codes` has no `created_at`, so admin codes show "—" under Created and the list orders admin rows first, then newsletter codes by consent time. **Customer identity rule:** one customer per lowercased email across four tables — paid orders (`status IN (paid, submitted_to_provider, shipped, delivered, refunded)` AND `fulfillment_status <> 'canceled'`), subscribers, event_rsvps and customer_profiles, the last joined to its login email through the service-role auth admin API (`personal_email` is never used for identity). Name precedence: profile → latest paid order's `customer_name` → RSVP name. Net revenue = `total_cents − refunded_cents`; RSVPs count `status = 'confirmed'`. No new table: `lib/admin/customers.ts` builds the index per request with paged reads, searches email/name in memory, sorts net revenue desc, 50 per page; `/admin/customers/[email]` is read-only; `GET /api/admin/customers/export?q=` re-checks `requireAdmin()`. **⌘K scope:** `components/admin/CommandPalette.tsx` on the existing Dialog (no cmdk), opened by Ctrl+K / ⌘K or the sidebar Search box, static entries for every admin page, and from 2 characters a 200 ms-debounced `POST /api/admin/search` (`requireAdmin()`) returning ≤ 5 per group with label + href only: orders by id prefix / email / customer_name, customers by order email, products by name / brand (`catalog_products` has no SKU column), apparel by `merch_products.name` / `merch_variants.sku`, discount codes by code. **Monday digest:** `GET /api/cron/weekly-digest`, bearer-checked with `CRON_SECRET` via the shared `lib/admin/cron-auth.ts`, scheduled `37 13 * * 1` (07:37 Chicago; off the hour on purpose). **The project is on Vercel Hobby, which allows two cron jobs: the rollup and this digest fill both slots — do not add a third without moving to Pro.** Hobby fires within an hour of the minute; that is accepted. Window = the seven full Chicago days Mon–Sun ending yesterday versus the seven before; the subject is `privatestock.co · week of <that Monday>`. Contents: revenue with % change, paid orders, AOV, visitors + sessions, conversion, top 3 products (7-day ranking from the item rows the dashboard already fetches — `topProducts7`, plus `kpis.prev7`, added to `lib/admin/dashboard.ts`), then the To-do counts (to ship, with provider, unread, no image, low stock) each linking to its admin page. Data comes from `getDashboardData()` anchored at the end of yesterday and `getAnalytics()` for the same 7 days; the only extra query is "orders to ship" for the real today. Sent with `notifyStaff()` (Resend, `notifications@privatestock.co` → `ambrose@privatestock.co`) with idempotency key `digest-<weekOf>`; a quiet week still sends; `?dry=1` returns the numbers without sending. **Orders CSV:** the list filter moved to `lib/admin/orders-list.ts` and is shared by `/admin/orders` and `GET /api/admin/orders/export` (same `q` / `status` / `all`, every matching row via paged reads): date, id, email, customer_name, status, fulfillment_status, subtotal, discount, shipping, tax, total, refunded, promo_code, payment_provider, tracking summary (`carrier number`). Sidebar: COMMERCE → Orders · Customers · Discounts; dashboard quick action "+ Discount". Check-in staff still never reach `/admin`.

- **D-143 — ISR revalidate intervals raised after an ISR-write overage; public query order made deterministic (Ambrose, 2026-11-14).** The Vercel Hobby plan allows 200K ISR writes per cycle; Oct 15–Nov 14 used ~604K. Two causes: (1) every cached public page carried `export const revalidate = 300` (`/events/[slug]` 30), a 5-minute timer across ~500 cached paths; (2) several Supabase queries feeding those pages had no order, or an order ending on a non-unique key, so the rendered output could differ between rebuilds of unchanged data and each rebuild counted as a write. **New values — 86400:** `/products`, `/products/[brand]/[slug]`, `/higherself`, `/outfitters`, `/savagesquadstrains`, `/terpkings`, `/store-locator`, `/apparel`, `/apparel/[slug]`, `/news`, `/news/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`; these rely on the admin `revalidateFor(...)` calls and the PSM publish for freshness. **3600:** `/` (home), because `getBanners()` in `lib/data.ts` filters `starts_at` / `ends_at` at render time, so a scheduled banner window only takes effect when the page re-renders; `/rewards`, because no `revalidateFor` target covers it and the timer is its only refresh; `/events/[slug]` (was 30), because admin saves already call `revalidatePath` for it, and the public RSVP and cancel actions in `lib/events/actions.ts` now call `revalidatePath(`/events/{slug}`)` whenever a plate is claimed or released. **Build check (`next build`, 2026-11-14):** `/events/[slug]` (no `generateStaticParams`), `/products` and `/store-locator` (both read `searchParams`) render on demand, so their `revalidate` values are inert today and they were never ISR-write sources; the ISR-cached set is `/`, `/rewards`, the four brand pages, `/apparel`, 8 `/apparel/[slug]`, `/news`, `/about`, `/contact`, `/privacy`, `/terms` and 367 `/products/[brand]/[slug]` paths. **Ordering:** every query ordered only on `sort_order`, `published_at`, `name`, `insert_after`, `sort_order`+`released_at` or `sort_order`+`name` now ends on the row's unique key (`id`; `tab` for `merch_tab_tiles`, `psm_account_id` for `dispensaries`). `getAvailabilityForProduct` orders by `store_id, product_name, variant` and the embedded `product_availability(*)` by `brand, product_name, variant`: the table has no `id`, its primary key is `(store_id, brand, product_name, variant)`. Embedded `merch_variants(*)` is ordered `color, size, id` (the table has no `sort_order` or `created_at`; `color, size` is the order the admin variant editor already uses), which fixes the “first active variant” that `TKComicActions` prices from. Files: `lib/data.ts`, `lib/merch/queries.ts`, `lib/events/queries.ts`, `lib/events/actions.ts`. Re-checked after D-139…D-142: those added no public page and no query feeding a cached public page. No other behaviour change.

- **D-144 — Apparel: image order is the single source of truth for the main image; `primary` is legacy; save stays on the editor (Ambrose, 2026-11-20).** Trigger: a new photo on the Snow Washed Hoodie was tagged `primary`, saved, and appeared unchanged — `role='primary'` was honoured only by `primaryImage()` (grid card, quick-add, cart drawer) while the product page gallery, Open Graph / JSON-LD images, the admin COVER badge and the admin list thumbnail all used `images[0]`; the editor also redirected to the list after every save, and nothing said the hover swap is grid-cards-only. **Rule:** the first image is the cover everywhere; within a colour, the first image tagged with that colour is that colour's main image. The admin can no longer set `primary`: the role select offers only `—` and `hover`, a **Make cover** button (every image except index 0) moves the image to position 0 and clears a `hover` tag on it (the cover cannot also be the hover image), and a loaded `primary` is written back as `null`. `primaryImage()`, `hoverImage()`, `swatchImage()`, `defaultColor()`, the `MerchImageRole` type and `normalizeImages()` are unchanged (still accept and honour `primary` for old rows); `galleryImages()` now leads each group with a legacy `primary` as a backstop so the product page agrees with the card. Data check on production 2026-11-20: exactly one product carries a `primary` tag (the-lumen-war-saga-part-1-print-issue) and it is already at position 0, so no migration or data write. **Save:** `submit()` calls `router.replace('/admin/apparel/{id}?saved={ts}')` + `router.refresh()` for new and existing products; the edit page reads `searchParams.saved`, shows a green "Saved. /apparel, /apparel/shop and this product's page were refreshed." with a View on site link, and renders `<ApparelEditor key={product.updated_at}>` so the form remounts with the saved rows — newly added variants get their ids on the remount, without which a second save would delete and re-insert them. Helper text now states the hover swap shows on shop grid cards only, not on the product page. Out of scope: ProductCard / QuickAddModal / CartDrawer, the public apparel pages, `saveMerch`, and deleting Storage files when an image is removed (undecided).

- **D-145 — POD vendors are fulfilled by hand; no store connection or API (Ambrose, 2026-11-14).** Ambrose designs merch in three print-on-demand vendor sites — Tapstitch, NYC Factory POD and PODpartner (Printify stays a valid key) — and places each order with the vendor by hand after the customer pays on privatestock.co. No vendor API, webhook, store sync or tracking pull is wanted. `merch_products.provider_product_id` and `merch_variants.provider_variant_id` are free-text pointers for Ambrose (vendor product link or ID; "Black / XL"). Vendor names, keys and dashboard URLs are internal: never rendered on a public page, in public JSON, in structured data or in a customer email. Shipping, checkout, orders, emails and cron are untouched by this decision (PR B/C).

- **D-146 — Providers `nycfactory` and `podpartner` added; settings live in `fulfillment_providers` (Ambrose, 2026-11-20).** Additive migration `supabase/migrations/20261120120000_pod_providers.sql` (Ambrose applies it in the SQL editor): `merch_products_fulfillment_provider_check` now allows `self | printify | tapstitch | nycfactory | podpartner`; new table `fulfillment_providers (key pk, label, dashboard_url, production_days_min, production_days_max, is_active, updated_at)` seeded with the four vendors, RLS on, **no policies** — read and written only with the service-role client (`lib/commerce/providers.server.ts`, every failure degrades to "no rows"). `/admin/fulfillment` (sidebar CATALOG, beside Apparel; ⌘K entry) edits one row per vendor: label, https-only dashboard URL, whole-number production days with min ≤ max, active toggle; saving revalidates `/apparel`, the shop grids and every product page on that vendor. The product form's dropdown lists "In-house (Elk Grove Village)" then each vendor label; inactive vendors are not selectable unless already set; choosing a vendor reveals Vendor product link and a per-variant Vendor variant column plus "Made to order — stock is not tracked." (stock is left as entered, never cleared automatically). The list shows the vendor label as a badge on POD products only. Key list, `isPod()` and `madeToOrderLine()` live in `lib/commerce/providers.ts` (pure); the old `FULFILLMENT_PROVIDERS` / `FULFILLMENT_LABEL` constants are gone and `ProviderTag` in `OrderSummary` tones by `isPod()`.

- **D-147 — Made-to-order line per provider; vendor names never shown publicly (Ambrose, 2026-11-20).** `madeToOrderLine()` returns "Made to order · ships in {min}–{max} business days", "Made to order · ships in {n} business days" when equal, and "Made to order" when either day is missing. It is resolved server-side in `toPublicListings()` (`lib/data.ts`), which also strips `fulfillment_provider`, `provider_product_id`, `size_chart_image` and `provider_variant_id` from every storefront row, so client components receive only `madeToOrder: string | null` (the storefront `MerchListing` type is now that stripped shape; the full row is `MerchListingRaw`). Rendered on the product page where the pre-order line renders, and on cart drawer / cart page lines via the `CartLine.madeToOrder` snapshot set at every add-to-cart site. Pre-order wins when a product has both `ships_after` and a POD provider. Checkout, order page and emails are unchanged (PR B). Side effects: `FALLBACK_HERO` moved to `lib/hero-fallback.ts` and `HOUSE_BRAND_SLUG` to `lib/brands.ts` (both re-exported from their old homes) so `lib/data.ts` and `lib/merch/queries.ts` can import the service-role loader without being pulled into a client bundle.

- **D-148 — Returns on made-to-order items: defects and wrong items only (Ambrose, 2026-11-20).** The product page shows "Returns accepted for defects or wrong items only." directly under the made-to-order line. No returns or policy page exists yet (`/terms` and `/privacy` are placeholders with no returns section), so the policy paragraph was not added anywhere and no page was created; when a returns page exists it should carry: "Made-to-order items are printed for you when you order. We accept returns on these items only if they arrive defective or we sent the wrong item. Contact us within 14 days of delivery with your order number and a photo."

- **D-149 — Size chart image per product (Ambrose, 2026-11-20).** `merch_products.size_chart_image jsonb` holds one object in the `images` entry shape (`{ url, alt? }`; read through `sizeChartImage()` in `lib/merchImages.ts`). Uploaded through the existing apparel uploader (`AdminUploader`, bucket `apparel`, folder `{slug}/size-chart`, browser-side downscale/webp) with replace and remove; the editor writes the column only when the chart changed, so saves of untouched products keep working before the migration is applied. The product page shows a "Size chart" text button beside the Size label (alone, above Quantity, for one-size products) that opens the image in the shared `Dialog` with alt `{product name} size chart`. The cannabis catalog's sharp route was not reused: it is bound to `catalog_products` and its staging folder.

- **D-150 — Guardrail 8 reworded to include PayPal (Ambrose, 2026-11-20).** CLAUDE.md guardrail 8 now opens "Merch only through Stripe (cards, Apple Pay, Google Pay, Link, Cash App Pay) and PayPal." The rest of the guardrail is unchanged; PayPal has been a live checkout rail since the PayPal create/capture routes shipped.

- **D-151 — Newsletter popup removed from the landing page and all brand pages (Ambrose, 2026-12-30).** The 15% merch popup (`components/site/NewsletterPopup.tsx`) no longer shows on `/` or on any path whose first segment is a brand slug in `lib/brands.ts` (`/outfitters`, `/higherself`, `/terpkings`, `/savagesquadstrains` and anything beneath them); no timer starts there, and an open popup closes on navigating to one. It still appears on the other public pages (apparel, products, news, about, contact, rewards, store locator) under the unchanged rules: 8 s delay, once per session, never over an unanswered age gate, never after a signup, 3 weeks after a dismissal. The TerpKings terminal variant (`components/brand/terpkings/TKNewsletterPopup.tsx`) only ever rendered on `/terpkings`, so it is deleted. Unchanged: the newsletter section and inline forms on those pages, the Higher Self ticker, `/api/subscribe`, code issuing and `lib/newsletter-suppression.ts`. Supersedes the popup part of D-008's "section, popup, and consent line" wording and the `/terpkings` popup variant note.

- **D-152 — Newsletter popup removed from every page (Ambrose, 2026-12-30).** Extends D-151: the 15% merch popup no longer exists anywhere on the site. `components/site/NewsletterPopup.tsx` and its mount in `SiteProviders` are deleted, along with `lib/newsletter-suppression.ts` (its only job was deciding when the popup could show) and the `markSubscribed()` calls in `NewsletterForm` and `TKSignupForm`. Unchanged: the newsletter sections and inline signup forms, the Higher Self ticker, `/api/subscribe`, persona tagging and the one-time 15% code. Browsers keep harmless leftover `ps_subscribed` / `ps_nl_popup_dismissed_at` localStorage entries; nothing reads them.
