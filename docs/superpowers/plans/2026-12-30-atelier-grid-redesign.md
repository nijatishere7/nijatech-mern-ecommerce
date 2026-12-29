# Atelier + Grid Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the storefront the approved Atelier look with labelled spec rows, without changing what the shop can do.

**Architecture:** Restyle in place. Colour and corner names in `client/src/App.css` stay and get new values, so every page changes at once. The scenes (`stage`, `room`) are named classes in the same file. Then pages are restyled one group at a time.

**Tech Stack:** React 19, Tailwind v4, RTK Query, Swiper 12, Vitest 4 + Testing Library. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-30-atelier-grid-redesign-design.md`. Exact spacing: [the mockup](https://claude.ai/artifact/AQBuyPyndW3v6U8vKSVYZJ#page-mix).

## Global Constraints

- `main` is not touched. Each task starts on the user's word, on its own branch from `redesign/visual-direction` (`redesign/1-base`, `redesign/2-card`, …), and ends as a pull request into `redesign/visual-direction`.
- Pushing, opening a pull request and merging: ask first, every time. `redesign/visual-direction` is not on GitHub yet, so the first push includes it.
- No changes in `server/`. Never start the server with `server/.env`: it is the live database. For looking at pages, use a throwaway API in the scratchpad that serves `server/products.ts` with made-up ids, and start the client with `VITE_API_URL` pointing to it.
- Light theme, Inter only, Azerbaijani texts. No gradients, `rounded-[…]` or hex colours in `.tsx`.
- Text on a stage, wall or room is `ink`. `muted`, green, red and amber text only on white (muted also on `page`, `tint`, `row`, `footer`).
- Large titles: weight 500 with tight tracking (`tracking-tighter`).
- Text at least 13px. Press targets on store pages at least 44px.
- In every store file a task touches, `gray`/`slate` classes become `ink`, `muted`, `line`, `tint` or `row`.
- **Full check** at the end of each task, in `client/`, all four at the same time: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Expected: no failures. Baseline today: 22 files, 366 tests, all passing.
- **Look** at the changed pages at 390, 768 and 1280px next to the mockup: no sideways scrolling, nothing cut off.

## Review Focus

1. Small coloured text on a tinted scene, such as the green "Pulsuz" in the cart summary (3.2:1): must be `ink`. → Tasks 3, 4, 5
2. A product without a photo: the card keeps its room and shows the icon; the catalog stage skips it. → Tasks 2, 4
3. A sold-out monitor, keyboard or mouse in "Masa üçün": the next available one is shown. → Task 3
4. Very long search text in the large catalog title: wraps inside the stage. → Task 4
5. A category without known brands, or brands still loading: no empty "Brendlər" row. → Task 4

---

### Task 1: Colours, corners, buttons, header, footer

**Files:**
- Modify: `client/src/App.css`, `client/src/utils/confirm.ts`, `client/src/hooks/useAddToCart.ts`
- Modify: `client/src/components/layouts/MainLayout/{MainLayout.tsx,Header/Navbar.tsx,Footer/Footer.tsx}`
- Modify, only for the removed yellow and blue: `HomePageHero.tsx`, `ProductCard.tsx`, `ProductDetails.tsx`
- Delete: `client/src/components/layouts/MainLayout/Header/Header.tsx` (the phone and hours strip)
- Test: `client/tests/visualSystem.test.tsx`, `client/tests/polish.test.tsx`

**Interfaces — Produces** (classes in `App.css`):
- Colours from the spec table, plus `row` and `footer`. `sale` and `hero` are gone.
- Corners, by new values for today's names: `--radius-2xl: 1.625rem` (cards), `--radius-xl: 1.5rem` (buttons and inputs; round at 44–50px height, still fine on text areas), `--radius-lg: 0.875rem` (small things), new `--radius-panel: clamp(1.75rem, 4vw, 2.5rem)` → `rounded-panel`.
- `--text-xs: 0.8125rem`, so nothing is under 13px.
- `.stage`: wall and floor, floor from `--floor-at` (default 74%). `.stage-arch`: cream arch `#fff3e6` → `#f7dccb`. `.wall`: the stage's wall without a floor.
- `.rooms` on a list gives its children `--wall` and `--floor`, repeating blue, lilac, peach, sand, rose; `.sr-only` children don't count. `.room` inside draws them, floor from 70%, contents standing at the bottom, shadow as `::after`.

- [ ] **Step 1: Change and add the tests**

In `visualSystem.test.tsx`: the page colour becomes `#f1ecef`; the contrast pairs become `ink`, `muted`, `primary` × `page`, `tint`, `row`, `footer`; move the formula into `contrast(a: string, b: string): number`. Replace the yellow slider test and add:

```tsx
it("have a stage behind the home page slider", () => {
  expect(using(/\bstage\b/g).filter((found) => /[\\/]Home[\\/]/.test(found))).not.toEqual([]);
});

it("keep ink readable on every scene", () => {
  const scenes = css.match(/\.(stage|wall|rooms?)\b[^{}]*\{[^}]*\}/g)!.join().match(/#[0-9a-f]{6}/g)!;
  expect(new Set(scenes).size).toBeGreaterThanOrEqual(16); // 4 stage, 2 arch, 5 × 2 rooms
  scenes.forEach((hex) => expect(contrast(token("ink"), hex)).toBeGreaterThanOrEqual(4.5));
});

it("have nothing left of the blue and yellow look", () => {
  const all = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .map((file) => readFileSync(`src/${file}`, "utf8"))
    .join();
  expect(all.match(/#(1448cc|0f379e|3b82f6|ffcb2e|ffd65c)|\b(bg|text)-(sale|hero)\b/gi)).toBeNull();
});

it("have no text under 13px", () => {
  expect(css).toMatch(/--text-xs: 0\.8125rem/);
  expect(using(/text-\[([0-9]|1[0-2])px\]/g)).toEqual([]);
});
```

In `polish.test.tsx`, under "contacts and links":

```tsx
it("the phone and the hours are in the footer only", async () => {
  const { MainLayout } = await import("@/components/layouts/MainLayout/MainLayout");
  await open(MainLayout);

  expect(screen.getAllByRole("link", { name: "+994 70 892 86 45" })).toHaveLength(1);
  expect(screen.getByText("Hər gün: 09:00 - 21:00").closest("footer")).toBeTruthy();
});
```

- [ ] **Step 2:** Run `npx vitest run tests/visualSystem.test.tsx tests/polish.test.tsx`. Expected: FAIL on the new and changed tests only.
- [ ] **Step 3: Write the tokens and classes in `App.css`** with the values above and in the spec. Rewrite the two comments that describe blue and yellow. `.btn-secondary` uses `border-line` and `text-ink`.
- [ ] **Step 4: Replace the leftovers.** Discount badge: `bg-white text-ink`. Hero: `stage` for `bg-hero` (its layout waits for Task 3). `confirm.ts`: `#5a2a55`. Both green toasts: icon `primary: "#fff"`, `secondary: "#15803d"`.
- [ ] **Step 5: Header and footer.** One sticky white `rounded-panel` bar with a gap above and beside it. The search field shows from `md`, as today; below that the icon and today's field. The current category has a `page`-coloured pill instead of the underline. Icon buttons are `size-11`. "Yardım" goes; "Tez-tez verilən suallar" in the footer already leads there. The hours go under the phone number in the footer, which becomes `bg-footer`. Set `MainLayout`'s toast `top` and the cart summary's `sticky top-*` to the new bar height.
- [ ] **Step 6:** Full check, then look at home, FAQ, sign-in and one admin page.
- [ ] **Step 7:** Commit: `feat: give the shop the Atelier colours, corners and header`

### Task 2: Product card, spec rows, placeholders, photo margins

**Files:**
- Create: `client/src/utils/specs.ts` (exported from `utils/index.ts`)
- Modify: `client/src/components/shared/{ProductCard,ProductSkeletons}.tsx`, `client/src/App.css`
- Modify the grids in: `HomePageProducts.tsx`, `ProductsPageProducts.tsx`, `CartPage.tsx`, `WishlistPage.tsx`
- Modify: the 27 product photos in `client/public/images` (not the Visa and Mastercard logos)
- Test: `client/tests/visualSystem.test.tsx`

**Interfaces:**
- Consumes: `.rooms`, `.room`, `bg-row` from Task 1.
- Produces: `getCardSpecs(product: Product): { label: string; value: string }[]`; class `.staggered` (from `lg`, even children 28px lower; `.sr-only` children don't count, so cards don't jump after loading); `ProductCard` props unchanged.

- [ ] **Step 1: Write the failing tests**

`showsEverything` checks these rows instead of the brand and the one-line specs. The test "shows the specs of %s" is replaced:

```tsx
const rows = () =>
  [...document.querySelectorAll("dl > div")].map((row) => [...row.children].map((cell) => cell.textContent));
const none = { processor: null, ram: null, memory: null, screen: null, vram: null };

it.each<[string, Partial<Product>, string[][]]>([
  ["a laptop, at most four", { vram: "8GB" }, [
    ["Prosessor", "Intel Core i7"], ["RAM", "16GB"], ["Yaddaş", "512GB SSD"], ["Ekran", "14 inch OLED"],
  ]],
  ["a graphics card", { ...none, vram: "12GB GDDR6X", category: "Graphics Cards" }, [
    ["Brend", "Acer"], ["VRAM", "12GB GDDR6X"], ["Kateqoriya", "Qrafik Kartlar"],
  ]],
  ["headphones, which have none", { ...none, brand: "Sony", category: "Headphones" }, [
    ["Brend", "Sony"], ["Kateqoriya", "Qulaqlıqlar"],
  ]],
])("shows the spec rows of %s", async (_name, changes, expected) => {
  await openCard(changes);
  expect(rows()).toEqual(expected);
});

it("keeps the heart and shows no cart button when sold out", async () => {
  await openCard({ stock: 0 });

  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Stokda yoxdur" }).disabled).toBe(true);
  expect(screen.queryByRole("button", { name: "Səbətə at" })).toBeNull();
  expect(screen.getByRole("button", { name: /istək siyahısı/ })).toBeTruthy();
});

it("turns the plus into a tick after adding", async () => {
  await openCard({});
  fireEvent.click(screen.getByRole("button", { name: "Səbətə at" }));
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Əlavə edildi" }).disabled).toBe(true);
});

it("keeps its room when the photo is missing", async () => {
  await openCard({ images: [] });
  expect(screen.getByRole("img", { name: "Laptop" }).closest(".room")).toBeTruthy();
});
```

- [ ] **Step 2:** Run `npx vitest run tests/visualSystem.test.tsx`. Expected: FAIL on rows and room.
- [ ] **Step 3: Implement `getCardSpecs`.** Order: Prosessor, RAM, Yaddaş, Ekran, VRAM; the first four that exist. With fewer than three, Brend first and Kateqoriya (from `CATEGORY_LABELS`) last.
- [ ] **Step 4: Restyle `ProductCard`.** Rows are a `<dl>`, odd rows `bg-row`; long values wrap, they are never cut. The old price is above the price. The buttons sit in one `relative z-30` row: heart, then a round `size-11 sm:size-12` "+" whose name is `sr-only` text ("Səbətə at", then "Əlavə edildi"). The sold-out pill may wrap to a second line. Below `sm` the photo is left, 106px wide. The link still covers the whole card.
- [ ] **Step 5: Grids and placeholders.** All four lists get `rooms staggered`, one column below `sm` and two from `sm`. From `lg` they keep today's column counts. `ProductSkeletons` takes the new shape in both layouts.
- [ ] **Step 6:** Run the test again. Expected: PASS.
- [ ] **Step 7: Cut the photo margins** with a script in the scratchpad, where `sharp` is installed (never in the project): `trim()` the transparent border, write the same file name and format. Verify with a second script: margins at most 2% per side, still transparent, every file under 200 KB. Look at all 27 on one sheet before keeping them.
- [ ] **Step 8:** Full check, then look at home, catalog, cart and wishlist, plus a sold-out card at 360px.
- [ ] **Step 9:** Two commits: `feat: show specs as rows on a product card` and `chore: cut the empty margins of the product photos`

### Task 3: Home

**Files:**
- Create: `client/src/pages/public/Home/components/{HomePageDesk,HomePageServices}.tsx`, `client/src/pages/public/Home/getDeskSet.ts`
- Modify: `HomePage.tsx`, `components/index.ts`, `HomePage{Hero,Categories,Products,Brands}.tsx`
- Test: `client/tests/polish.test.tsx`, `client/tests/accessibility.test.tsx`

**Interfaces:**
- Consumes: `.stage`, `.stage-arch`, `.rooms`, `.room`, `rounded-panel`.
- Produces: `getDeskSet(products: Product[]): Product[] | null` (monitor, keyboard, mouse); in `accessibility.test.tsx` the test below, which Tasks 4 and 5 extend.

- [ ] **Step 1: Write the failing tests**

`accessibility.test.tsx`:

```tsx
it.each(["/"])("text on the scenes of %s is dark enough", async (path) => {
  signIn();
  saveCart();
  await open(path);

  const scenes = [...document.querySelectorAll(".stage, .wall")];
  expect(scenes).not.toEqual([]);
  const pale = scenes
    .flatMap((scene) => [...scene.querySelectorAll("*")])
    .filter((el) => !el.closest(".bg-white"))
    .filter((el) => [...el.classList].some((name) => /^text-(muted|green|red|amber|gray|slate)/.test(name)));
  expect(pale.map((el) => el.outerHTML.slice(0, 120))).toEqual([]);
});
```

`polish.test.tsx`, under "the home page":

```tsx
const desk = [
  product("m1", { category: "Monitors", stock: 0 }),
  product("m2", { category: "Monitors" }),
  product("k1", { category: "Keyboards" }),
  product("s1", { category: "Mouses" }),
];

it("offers the first available monitor, keyboard and mouse", async () => {
  catalog = [...products, ...desk];
  await openHome();

  const links = within(screen.getByRole("region", { name: "Masa üçün" })).getAllByRole("link");
  expect(links.map((link) => link.getAttribute("href"))).toEqual(["/product/m2", "/product/k1", "/product/s1"]);
});

it("hides that offer when one of the three is missing", async () => {
  catalog = [...products, ...desk.slice(0, 3)];
  await openHome();

  expect(screen.queryByRole("region", { name: "Masa üçün" })).toBeNull();
});

it("ends with four facts about buying here", async () => {
  await openHome();

  const facts = within(screen.getByRole("list", { name: "Xidmətlər" })).getAllByRole("listitem");
  expect(facts.map((fact) => [...fact.children].map((line) => line.textContent))).toEqual([
    ["Çatdırılma 10 AZN", "500 AZN-dən yuxarı pulsuz"],
    ["12–24 ay rəsmi zəmanət", "Talon məhsulla birlikdə verilir"],
    ["14 gün ərzində qaytarma", "Qablaşdırma zədələnməyibsə"],
    ["Çatdırılanda ödəniş", "Onlayn kart: tezliklə"],
  ]);
});
```

- [ ] **Step 2:** Run `npx vitest run tests/polish.test.tsx tests/accessibility.test.tsx`. Expected: FAIL on the desk and service tests.
- [ ] **Step 3: Implement `getDeskSet`, `HomePageDesk` and `HomePageServices`.** Available means `getMaxQuantity(product) > 0`. The desk photos are decorative (`alt=""`, `loading="lazy"`); the links are the list with name and price. The first service line uses `SHIPPING_FEE` and `FREE_SHIPPING_OVER`; its boxes are `rooms` children with `bg-(--wall)`.
- [ ] **Step 4: Restyle the four existing blocks.** Order: hero, categories, products, desk, brands, services. The hero is a `rounded-panel` stage inside the page width, with an arch behind the photo; text, slides, dots and `inert` stay, and the loading box keeps the same height. Dots are `size-11`. Categories are arches with their counts; the heading "Kateqoriyalar" becomes `sr-only`. "Bütün məhsullara bax" moves beside the tabs.
- [ ] **Step 5:** Run the tests again. Expected: PASS, also the untouched "loads only the first slide of the home page at once" in `performance.test.tsx`.
- [ ] **Step 6:** Full check, look at home. Commit: `feat: rebuild the home page as Atelier scenes`

### Task 4: Catalog and product page

**Files:**
- Create: `client/src/pages/public/Products/components/ProductsPageToolbar.tsx`
- Modify: `ProductsPage.tsx`, `components/index.ts`, `components/{ProductsPageTitle,ProductsPageFilters,ProductsPageProducts,ActiveFilters}.tsx`, `ProductDetails.tsx`, `components/shared/{Breadcrumb,Pagination}.tsx`
- Test: `client/tests/catalog.test.tsx`, `client/tests/accessibility.test.tsx`

**Interfaces:**
- `ProductsPageTitle` loses `sortBy`, `onSort`, `openMobileFilters` and gains `photos: string[]`.
- `ProductsPageToolbar({ sortBy: string; onSort: (sort: string) => void; openMobileFilters: () => void; children: ReactNode })`; its child is `ActiveFilters`. `ProductsPageProducts` loses `children`.
- `ProductsPageFilters` props stay. It is a `<section>` named by its "Filtrlər" heading, which is `sr-only` on desktop.

- [ ] **Step 1: Change and add the tests**

In `catalog.test.tsx` the helper becomes `within(screen.getAllByRole("region", { name: "Filtrlər" })[0])`. In "catalog title", the count is still checked beside the title, the three sort options in `screen.getByRole("combobox")`. Add there:

```tsx
const photos = () => [...document.querySelectorAll(".stage img")].map((img) => img.getAttribute("src"));

it("shows the first two products that have a photo", async () => {
  const list = [["a", []], ["b", ["/b.png"]], ["c", ["/c.png"]], ["d", ["/d.png"]]] as const;
  answer = { products: list.map(([id, images]) => ({ ...product(id, id), images })), total: 4, page: 1, pages: 1 };
  await open("/products");

  expect(photos()).toEqual(["/b.png", "/c.png"]);
});

it("stands alone when nothing was found", async () => {
  answer = { products: [], total: 0, page: 1, pages: 1 };
  await open("/products?search=zzz");

  expect(photos()).toEqual([]);
});

it("breaks a very long search text", async () => {
  await open(`/products?search=${"x".repeat(80)}`);

  expect(screen.getByRole("heading", { level: 1 }).className).toContain("wrap-break-word");
});
```

In "catalog filters" (import `cleanup` from Testing Library):

```tsx
it("names the brands only when the category has some", async () => {
  await open("/products?category=Laptops");
  expect(await sidebar().findByText("Brendlər")).toBeTruthy();
  cleanup();

  await open("/products?category=RAM"); // not in the answer about brands
  expect(sidebar().queryByText("Brendlər")).toBeNull();
});
```

In `accessibility.test.tsx`, the scene test also covers `"/products"` and `"/product/p1"`.

- [ ] **Step 2:** Run `npx vitest run tests/catalog.test.tsx tests/accessibility.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Catalog.** From top to bottom: breadcrumb, title stage, filter panel (from `lg`), toolbar with chips left and sorting right, products in three columns. Category pills keep `aria-expanded` and the click that leaves a chosen category. Brands are checkbox pills. Chips and brand pills are at least 44px high. The phone window, its focus rules and its two buttons stay.
- [ ] **Step 4: Product page.** "Geri" stands where the mockup draws the breadcrumb. Stage with arch and photo; from `lg` the white buy panel overlaps its right edge by 72px. Thumbnails under the stage, then the spec table beside the three facts (`rooms`, `bg-(--wall)`). The heart, quantity, low-stock note and phone bar keep their names and behaviour.
- [ ] **Step 5:** Run the tests again. Expected: PASS, also `products`, `stock` and `mobileShop`, unchanged.
- [ ] **Step 6:** Full check. Look at the catalog with a category, with no results and with the phone window open, and at a product with several photos and a sold-out one. Commit: `feat: rebuild the catalog and product page as Atelier scenes`

### Task 5: Cart and profile

**Files:**
- Modify: `CartPage.tsx`, `Profile/{ProfilePage,ProfileInfo,OrderHistory,OrderDetails,AccountSettings,EditProfileModal}.tsx`, `components/shared/OrderStatusBadge.tsx`
- Rename: `Profile/ProfileSidebar.tsx` → `Profile/ProfileHeader.tsx`
- Test: `client/tests/{mobileShop,cancelledOrders,accessibility}.test.tsx`

**Interfaces:** `ProfileHeader({ user: User; orders?: Order[]; activeTab: string; onSelect: (tab: string) => void })`. `ProfileInfo` loses `orders`. The three totals live only in the header, value first and label second.

- [ ] **Step 1: Change and add the tests.** The totals now show in every tab, so two old expectations change on purpose:
  - `mobileShop`, failed loading: `expect(screen.queryByText("Ümumi Məbləğ")).toBeNull()` becomes `expect(card("Ümumi Məbləğ")).toBe("—Ümumi Məbləğ")`, with the `card` helper moved up to the `describe`.
  - `cancelledOrders`, "leaves cancelled orders out": `expect(total.textContent).toBe("100 AZNÜmumi Məbləğ")`.
  - `cancelledOrders`, "shows the same total in the tab %s": also `"settings"`.
  - `accessibility`, the scene test: also `"/cart"` and `"/profile"`.
- [ ] **Step 2:** Run `npx vitest run tests/mobileShop.test.tsx tests/cancelledOrders.test.tsx tests/accessibility.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Cart.** Item rows are white cards with a small `room`; the list is `rooms`. The summary is a `wall` panel, all its text `ink`, also "Pulsuz". The count beside the title, stock warnings, "Geri qaytar" and recommendations stay.
- [ ] **Step 4: Profile.** Stage (`--floor-at: 82%`) with picture, name, email and totals. Below it the three tabs, "Admin panel" and "Çıxış" as pills that wrap on phones, so none is hidden off the screen. `aria-current` and the picture upload stay. Orders are cards with a small `room`; the text above the orders is only the heading and the count.
- [ ] **Step 5:** Run the tests again, with `stock`, `sessions` and `checkout`. Expected: PASS.
- [ ] **Step 6:** Full check. Look at the cart with one item, with too many of one and empty, and at the three profile tabs. Commit: `feat: rebuild the cart and profile as Atelier scenes`

### Task 6: Remaining pages, phone menu, admin check

**Files:**
- Modify: the pages in `client/src/pages/public/{Auth,Brands,Checkout,DeliveryPayment,Faq,ForgotPassword,OrderSuccess,ResetPassword,Warranty,Wishlist}`, `Navbar.tsx` (menu), `client/src/components/shared/*`, `client/src/pages/admin/Products/ProductModal.tsx`
- Test: `client/tests/visualSystem.test.tsx`, `client/tests/accessibility.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// visualSystem.test.tsx
it("have no cold greys in the shop", () => {
  const shop = using(/\b(text|bg|border|divide)-(gray|slate)-\d+/g).filter((found) => !/admin/i.test(found));
  expect(shop).toEqual([]);
});

// accessibility.test.tsx
it("the product form says which photos suit the shop", async () => {
  signIn();
  await open("/admin/products");
  fireEvent.click(screen.getByRole("button", { name: "Yeni Məhsul" }));

  expect(await screen.findByText("Şəffaf fonlu şəkil (PNG və ya WebP) istifadə edin")).toBeTruthy();
});
```

- [ ] **Step 2:** Run both files. Expected: FAIL.
- [ ] **Step 3:** Replace the remaining greys with the tokens; layouts stay. Add the advice under the photo addresses in the form. Bring the phone menu and `BrandPage` buttons to 44px.
- [ ] **Step 4:** Run both files. Expected: PASS.
- [ ] **Step 5:** Full check. Look at every store page, the phone menu and every admin page. In the admin panel, check that the larger corners and 13px small text break no table or form; fix only what broke.
- [ ] **Step 6:** Commit: `feat: finish the Atelier look on the remaining pages`
- [ ] **Step 7:** Stop. Merging `redesign/visual-direction` into `main` is the user's decision.
