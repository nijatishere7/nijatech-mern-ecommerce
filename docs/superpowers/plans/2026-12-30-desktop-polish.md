# Desktop Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task.

**Goal:** Even cards, useful specs, no empty space and a steady hero on desktop.

**Architecture:** Restyle in place, one pull request per task into `main`. Only the specs need the server, and it goes live before the cards use it.

**Tech Stack:** React 19, Tailwind v4, Express 5, Mongoose 9, Vitest 4. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-30-desktop-polish-design.md`

## Global Constraints

- `main` goes live at once. Pushing, opening a pull request, merging and every write to the live database: ask first.
- `server/.env` is the live database. Never start the server with it and never run `seeder.ts` on it.
- Colours, corners and scenes come from `client/src/App.css`. Text at least 13px. Press targets 44px on phones; on desktop footer links may be 28px.
- Full check per task, in each changed folder: `npm test`, `npm run typecheck`, and in `client/` also `npm run lint` and `npm run build`.
- Look at the changed pages at 1024, 1280, 1440 and 1920px, and at 390px.

## Review Focus

1. A page whose code is still loading: the footer stays below the screen. → Task 1
2. A page shorter than the screen: the footer stands at the bottom, not in the middle. → Task 1
3. A sold-out card has the same height as its neighbours. → Task 4
4. A future product without any specs still has four true rows. → Task 4
5. Running the specs script twice changes nothing the second time. → Task 3

### Task 1: Footer and info pages (`polish/1-footer-and-info-pages`)

**Files:** `MainLayout.tsx`, `Navbar.tsx`, `Footer.tsx`, `FaqPage.tsx`, `DeliveryPayment.tsx`, `Warranty.tsx`; tests in `loading.test.tsx`, `polish.test.tsx`.

- [ ] Tests: `<main>` grows and doesn't force a height; the placeholder of a loading page has `min-h-screen`; the three pages have no `min-h-screen`; the email on the FAQ page has no `break-all`. They fail.
- [ ] Layout: a `min-h-screen` flex column, `<main>` with `flex-1`, the Suspense fallback inside `min-h-screen`.
- [ ] FAQ column `max-w-4xl`, so the title fits on one line from 1024px.
- [ ] Footer from `lg`: links 28px high, columns as wide as their text.
- [ ] Full check, look, commit.

### Task 2: Hero (`polish/2-hero`)

**Files:** `HomePageHero.tsx`; tests in `visualSystem.test.tsx`.

- [ ] From `md`, the button and price are pushed to the bottom of the text column; the title gets `line-clamp-3`.
- [ ] Look: the top of the button is the same on all three slides at every width.

### Task 3: Specs on the server (`polish/3-specs-server`)

**Files:** `product.model.ts`, `product.controller.ts` (`PRODUCT_FIELDS`), `products.ts`, new `server/scripts/backfillSpecs.ts`; tests in `products.test.ts`, `sampleCatalog.test.ts`, new `backfillSpecs.test.ts`.

**Produces:** `specs: { label: string; value: string }[]` in every product answer.

- [ ] Draft the 54 values for 16 products, the Samsung G7 included, with their sources. The user approves the table before `products.ts` or the database changes.
- [ ] Tests: the API saves and returns `specs`; the script writes nothing without `--apply`, only fills empty lists, changes no other field, and changes nothing the second time.
- [ ] After the merge and the Render deploy: backup, dry run, the user's yes, `--apply`, comparison.

### Task 4: Product cards (`polish/4-product-cards`)

**Files:** `utils/specs.ts`, `ProductCard.tsx`, `ProductSkeletons.tsx`, `ProductDetails.tsx`, `types.ts`, `App.css` and the four lists with `staggered`; tests in `visualSystem.test.tsx`, `products.test.tsx`.

- [ ] Tests: exactly four rows for each category and for a product without specs; none of the 27 products shows Zəmanət or Çatdırılma; never "Kateqoriya"; `staggered` is gone.
- [ ] Look: one height for all cards on the home, catalog, cart and wishlist pages, also with a sold-out product.

### Task 5: Brands (`polish/5-brands`)

**Files:** `HomePage.tsx`, `HomePageBrands.tsx`, `BrandPage.tsx`, `Footer.tsx`, new logo files; tests in `polish.test.tsx`.

- [ ] The strip follows the categories. Each link is named after its brand. A brand without a logo shows its name.

### Task 6: Profile card (`polish/6-profile-card`)

**Files:** `ProfileInfo.tsx`; tests in `visualSystem.test.tsx`.

- [ ] Tinted header, icons and striped rows. A long address wraps. "Redaktə et" still opens the form.
