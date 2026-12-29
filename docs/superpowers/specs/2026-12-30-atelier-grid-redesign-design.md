# Atelier + Grid redesign: design

Status: approved on 2026-12-30.
Mockup: [Atelier + Grid](https://claude.ai/artifact/AQBuyPyndW3v6U8vKSVYZJ#page-mix) (private canvas, all pages, desktop and mobile).

## Why

The current storefront feels plain and synthetic. The new one places products in small tinted rooms with a wall, a floor and a shadow. It takes one thing from the Hardware Grid direction: labelled spec rows on the cards, so laptops can be compared at a glance.

## Goals

- The home, catalog, product, cart and profile pages look like the mockup, on desktop and phones.
- Everything that works today still works: stock limits, wishlist, filters in the address, order cancelling, keyboard use.
- `main` stays as it is until you say otherwise.

## Not in this work

- No changes to the server, the API or the live database. The 27 descriptions stay.
- No dark theme, no other font, no new npm packages.
- No new layouts for checkout, sign-in, wishlist, brands, FAQ, delivery or warranty pages. They get the new colours, corners and buttons only.
- No new admin layout. It shares the colour names, so its blue also turns aubergine.
- The buying guide from Editorial is not included.

It would be a failure if the store looked better but a product could no longer be compared, saved or bought as easily as now.

## Approaches

| | What it means | Trade-off |
|---|---|---|
| **A. Restyle in place (recommended)** | Keep the colour names, change their values, then restyle page by page on the redesign branch | Least code. The branch looks mixed until the last step |
| B. Second theme with a switch | Old and new looks live side by side | Easy to compare live, but every component is written twice and tested twice |
| C. New components from scratch | Rebuild the pages next to the old ones and swap at the end | Clean start, but stock, wishlist and dialog behaviour must be rebuilt and could break |

A fits because colours already come from one place (`client/src/App.css`), and there is already a fallback: `main`, the branch `backup/main-2026-12-29` and the tag `backup-main-2026-12-29`.

## Look

### Colours

| Name | Now | New | Use |
|---|---|---|---|
| `page` | `#f4f7fb` | `#f1ecef` | page background |
| `tint` | `#dfeafe` | `#e7d8e4` | selected and hovered items |
| `line` | `#d9e1ec` | `#ddd0d6` | thin lines |
| `ink` | `#101c36` | `#2a1f2b` | text |
| `muted` | `#52607a` | `#655a66` | secondary text |
| `primary` | `#1448cc` | `#5a2a55` | anything you can press |
| `primary-dark` | `#0f379e` | `#3d1a3a` | the same, hovered |
| `row` | none | `#f4eef2` | striped spec rows |
| `footer` | none | `#e3d9e0` | footer |

`sale` and `hero` (the yellows) go away. The discount badge becomes white with `ink` text.

Contrast: `ink`, `muted` and `primary` all reach at least 4.5:1 on white, `page`, `tint`, `row` and `footer`. `muted` does **not** on the hero wall (4.2) or floor (3.2), so text on a stage is always `ink`.

### Rooms

- **Stage:** the large scene behind the hero, catalog title, product photo and profile name. Wall `#d5cbe0` to `#ebd6d3`, floor `#c9afb4` to `#dcc6c8`. The hero and product page also have a cream arch behind the product.
- **Room:** the small arch behind a product on cards, category tiles and cart rows. There are five wall and floor pairs: blue, lilac, peach, sand and rose. The colour follows the position in the list, so nothing is stored per product.
- Both are written once as named classes in `App.css`. Pages may not write their own gradients; the existing test keeps checking that.

### Shape and type

- Large panels 40px corners (28px on phones), cards about 26px, buttons and inputs fully round.
- Inter stays. Large titles use weight 500 with tight letter spacing.
- Text is at least 13px. Press targets are at least 44px.

## Pages

**Header.** One floating white rounded bar that stays at the top. The phone and hours strip goes away. The phone is already in the footer; the hours move there. The search field stays visible on desktop where it fits, because people search a hardware store by model name. Narrower screens get the search icon with today's field. The phone menu keeps its structure.

**Product card.**
- Arch photo, title, spec rows, price with the old price above it, and a round "+" button.
- Rows: up to four of Prosessor, RAM, Yaddaş, Ekran, VRAM. With fewer than three, Brend goes first and Kateqoriya last. So the Sony headphones show two rows.
- Phones: one column, photo left, details right.
- Desktop: every second card sits 28px lower.
- Three states the mockup does not draw: the **heart** sits left of the "+"; after adding, the "+" becomes a green tick for two seconds; a sold-out product shows "Stokda yoxdur" in place of the button.

**Home.** Hero, category arches, products with the two existing tabs, "Masa üçün", brands, service strip.
- The hero keeps today's three slides and takes its text from the product, including today's "Endirim" label. The mockup's headline "Həm noutbuk, həm planşet" fits only the Spectre, so each slide shows the **product name** as its headline instead.
- "Masa üçün" shows the first available monitor, keyboard and mouse in the catalog. If one of the three is missing, the block is hidden.

**Catalog.**
- Desktop: the left filter panel becomes a panel above the products, with categories as pills and the brands of the chosen category as checkboxes.
- Phones: the same pills in today's filter window.
- Sorting, filter chips, pages and the address stay as they are.
- The title stage shows the photos of the first two products found. With no results it shows only the title.

**Product.** Stage with the white buy panel overlapping its edge, then the spec table next to the three facts. Kept but not drawn: extra photos as small thumbnails under the stage, the low-stock note, and "Geri", which returns to the filtered list. The bar with price and button stays at the bottom on phones.

**Cart.** White rounded rows with small rooms, summary panel on the right, recommendations below. Stock warnings and "Geri qaytar" stay.

**Profile.** Stage with name, picture and the three totals, then the tabs as pills. The three tabs stay separate as today, although the mockup shows orders and personal details together. Changing the picture, the admin link and "Çıxış" stay.

## Product photos

All 27 photos in `client/public/images` have transparent backgrounds, so they suit the rooms. Their empty margins differ a lot: from 0 to 28% per side in the 14 I measured. Without a fix, products would have uneven sizes and float above the floor.

- The empty margins are cut off once, in the image files. File names stay the same, so nothing in the database changes. The originals stay in git.
- A new photo with a white background would show as a white box in its room. The admin form gets one line of advice: "Şəffaf fonlu şəkil (PNG və ya WebP) istifadə edin".
- Still open from before: the Lenovo Legion and Rampage X15 photos need replacing by you.

## Tests

- Kept: tests for behaviour (cart, stock, filters, dialogs, orders, admin).
- Changed on purpose, in `client/tests/visualSystem.test.tsx`: the background colour, the yellow slider rule, the contrast pairs (new colours added) and the one-line specs, which become rows.
- New: which rows each product type shows, the sold-out card, and "Masa üçün" hidden when a product type is missing.
- Each step ends with the full test, lint, type and build run, plus a look at the changed pages at 390, 768 and 1280px.

## Order of work

Each step is its own small pull request into `redesign/visual-direction`, never into `main`, and starts on your word.

1. Colours, corners, buttons, header, footer
2. Product card, spec rows, loading placeholders, photo margins
3. Home
4. Catalog and product page
5. Cart and profile
6. Remaining pages, phone menu, admin check

Only after step 6, and only if you say so, the branch goes into `main`.

## Calls I made for you to check

1. Hero headline is the product name, not a written slogan.
2. Orders and personal details stay in separate tabs.
3. The heart stays on every card, next to the "+".
4. The desktop search field stays visible.
5. The admin panel changes colour with the store.
6. "+" stays without a label, as in the mockup.

## Left to the builder

Exact spacing between breakpoints, shadow strength, hover effects, class names, and how the photo margins are cut.
