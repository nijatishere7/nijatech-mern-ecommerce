# Desktop polish: design

Status: approved on 2026-12-30. Builds on the [Atelier + Grid design](2026-12-30-atelier-grid-redesign-design.md) and replaces it where the two differ.

## Why

The Atelier look is live, but on a desktop the cards differ in height, accessories show few specs, some pages end in a large empty space, and the hero button jumps between slides.

## Goals

1. **Cards:** all product cards have the same height and stand in a flat row. The stagger goes away. Two title lines are reserved, and the "Stokda yoxdur" button stays on one line with the price.
2. **Cards:** no "Kateqoriya" row. It stays in the table of the product page.
3. **Specs:** every card has exactly four rows, and every product page has a useful table.
4. **Brands:** logos in one colour, stored on the site, in a strip directly below the categories and on `/brands`. A brand without a clean official file keeps its name as text. The footer links to `/brands`.
5. **Footer:** tighter on desktop. On phones links stay 44px high.
6. **FAQ, delivery, warranty:** no forced empty space above the footer. The FAQ title fits on one line on desktop, and an email is only split when it doesn't fit.
7. **Hero:** the button and price stand at the bottom left on every slide, clear of the dots. Titles have at most three lines.
8. **Profile:** "Şəxsi məlumatlar" becomes a white panel with a slim tinted header, small icons and striped rows. The edit button stays at the top right.

## Not in this work

- No new pill on the home page: "Endirimlər" and "Yeni məhsullar" stay as they are.
- The existing data of the Samsung Odyssey G7 stays as it is. It only gets new `specs`. The user will check the accuracy of the catalog later.
- No change to the 27 descriptions, to users or orders, or to `backup/main-2026-12-29`.
- No new npm packages and no admin fields for the new specs.

## Specs

- A product gets one new field, `specs`: a list of `{ label, value }`. The six existing fields stay.
- A card shows the existing fields first, then `specs`, up to four rows. Only a future product without enough specs gets general rows (Brend, Zəmanət, Çatdırılma, Qaytarma); none of the 27 products does.
- 16 products, the Samsung G7 included, need new values (49 after the user's decisions), from the manufacturers' pages where possible. The user approves the full table before anything is written to the seed file or the database.
- The live database is filled by a script that only shows its changes unless told to write. It writes only `specs`, and only where it is empty. Before it: a backup file of all products. After it: a comparison of everything else.
- `seeder.ts` is never run on the live database.

## Approaches

| | What it means | Trade-off |
|---|---|---|
| **A. One `specs` list (chosen)** | Any label for any kind of product | Labels are free text, so the script and tests keep them consistent |
| B. A field per spec | `dpi`, `sensor`, `socket`… | About 20 fields that are empty for most products |
| C. Specs in the client | A table by product id | Not in the database, and out of date with the first new product |

## Page height

The layout is a column as high as the screen, and the page takes the space that is left. So the footer follows short pages, and never floats above the bottom of the screen. While the code of a page loads, its placeholder is as high as the screen, so the footer doesn't jump.
