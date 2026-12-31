import type { Model } from "mongoose";
import { describe, expect, it } from "vitest";

import Order, { type OrderDocument } from "../models/order.model.ts";
import Product, { type ProductDocument } from "../models/product.model.ts";
import type { UserDocument } from "../models/user.model.ts";
import { api, sessionOf, createAdmin, createOrder, createProduct, createUser } from "./helpers.ts";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

const indexesOf = async (model: Model<any>) =>
  (await model.listIndexes()).map(({ key }) => key);

describe("indexes", () => {
  it("cover the order and product lists", async () => {
    const orders = await indexesOf(Order);
    expect(orders).toContainEqual({ user: 1, createdAt: -1 });
    expect(orders).toContainEqual({ status: 1, createdAt: -1 });
    expect(await indexesOf(Product)).toContainEqual({ category: 1, brand: 1 });
  });

  it("are used by the catalog filter", async () => {
    await createProduct();
    const { CATALOG_COLLATION } = await import("../models/product.model.ts");

    const plan: any = await Product.find({ category: "Laptops", brand: { $in: ["acer"] } })
      .collation(CATALOG_COLLATION)
      .explain("queryPlanner");

    expect(JSON.stringify(plan.queryPlanner.winningPlan)).toContain("category_1_brand_1");
  });
});

it.each(["/api/orders", "/api/users"])("%s no longer sends every entry at once", async (url) => {
  const res = await api().get(url).set(sessionOf(await createAdmin()));

  expect(res.status).toBe(404);
});

describe("GET /api/products/search", () => {
  const search = async (query = "") => {
    const res = await api().get(`/api/products/search${query}`);
    expect(res.status).toBe(200);
    return res.body;
  };
  const titles = async (query: string) => (await search(query)).products.map((p: ProductDocument) => p.title);

  const seed = () =>
    Promise.all([
      createProduct({ title: "Swift", brand: "Acer", price: 900, discountedPrice: 300, rating: 4.1 }),
      createProduct({ title: "MacBook", brand: "Apple", price: 500, rating: 4.9 }),
      createProduct({ title: "Odyssey", brand: "Samsung", category: "Monitors", price: 400, rating: 4.5 }),
      createProduct({ title: "Zero", brand: "HP", price: 700, discountedPrice: 0, rating: 4.2 }),
    ]);

  it("returns one page with the total", async () => {
    for (let i = 0; i < 14; i++) await createProduct({ title: `P${i}` });

    const first = await search();
    const second = await search("?page=2");

    expect(first).toMatchObject({ total: 14, page: 1, pages: 2 });
    expect(first.products).toHaveLength(12);
    expect(second.products).toHaveLength(2);
    const ids = [...first.products, ...second.products].map((p) => p._id);
    expect(new Set(ids).size).toBe(14);
  });

  it("shows the newest first by default", async () => {
    await createProduct({ title: "Old", createdAt: daysAgo(3) });
    await createProduct({ title: "New", createdAt: daysAgo(1) });
    await createProduct({ title: "Middle", createdAt: daysAgo(2) });

    expect(await titles("")).toEqual(["New", "Middle", "Old"]);
  });

  it.each([
    ["?category=Monitors", ["Odyssey"]],
    ["?brand=acer", ["Swift"]],
    ["?brand=acer&brand=apple", ["MacBook", "Swift"]],
    ["?category=Laptops&brand=samsung", []],
    ["?discount=true", ["Swift"]],
    ["?search=macbook", ["MacBook"]],
    ["?search=samsung", ["Odyssey"]],
    ["?search=%20ODY%20", ["Odyssey"]],
    ["?search=.*", []],
    ["?search=(", []],
  ])("filters by %s", async (query, expected) => {
    await seed();

    const body = await search(query);

    expect(body.products.map((p: ProductDocument) => p.title).sort()).toEqual(expected);
    expect(body.total).toBe(expected.length);
  });

  it.each([
    ["monitor", ["Odyssey"]],
    ["Noutbuklar", ["MacBook", "Swift", "Zero"]],
    ["siçan", ["Viper"]],
    ["SİÇAN", ["Viper"]],
    ["sican", ["Viper"]],
    ["qulaqlıq", ["Arctis"]],
    ["qulaqliq", ["Arctis"]],
    ["kart", ["RTX"]],
    ["lar", []], // the ending of every name says nothing
  ])("finds a category by its Azerbaijani name: %s", async (text, expected) => {
    await seed();
    await createProduct({ title: "Viper", brand: "Razer", category: "Mouses" });
    await createProduct({ title: "Arctis", brand: "SteelSeries", category: "Headphones" });
    await createProduct({ title: "RTX", brand: "Asus", category: "Graphics Cards" });

    const found = await titles(`?search=${encodeURIComponent(text)}`);

    expect(found.sort()).toEqual(expected);
  });

  it.each([
    ["geforce", ["Legion", "Ventus"]],
    ["GeForce RTX 5060 Ti", ["Ventus"]],
    ["G506T-8V2CP", ["Ventus"]],
    ["ryzen", ["Legion"]],
    ["32 gb", ["Legion"]],
    ["165 hz", ["Legion"]],
    ["gddr7", ["Ventus"]],
    ["1 tb", ["Legion", "NV3"]],
    ["ssd", ["NV3"]], // the name of a category, though the laptop has one inside
    ["qrafika", []], // the name of a spec says nothing
    [".*", []],
  ])("finds products by their specs: %s", async (text, expected) => {
    await createProduct({
      title: "Legion",
      brand: "Lenovo",
      processor: "AMD Ryzen 7 7445HS",
      ram: "32 GB",
      memory: "1 TB SSD",
      screen: "15.3 düym, 1920×1200, 165 Hz",
      specs: [{ label: "Qrafika", value: "NVIDIA GeForce RTX 5060, 8 GB" }],
    });
    await createProduct({
      title: "Ventus",
      brand: "MSI",
      category: "Graphics Cards",
      vram: "8 GB GDDR7",
      specs: [
        { label: "Qrafik prosessor", value: "NVIDIA GeForce RTX 5060 Ti" },
        { label: "Model kodu", value: "G506T-8V2CP" },
      ],
    });
    await createProduct({ title: "NV3", brand: "Kingston", category: "SSD", memory: "1 TB" });

    const body = await search(`?search=${encodeURIComponent(text)}`);

    expect(body.products.map((p: ProductDocument) => p.title).sort()).toEqual(expected);
    expect(body.total).toBe(expected.length);
  });

  it("looks in the specs only among the chosen filters", async () => {
    const specs = [{ label: "Qrafika", value: "NVIDIA GeForce RTX 5060" }];
    await createProduct({ title: "Legion", brand: "Lenovo", specs });
    await createProduct({ title: "Cyborg", brand: "MSI", specs });

    expect(await titles("?search=geforce&brand=msi")).toEqual(["Cyborg"]);
    expect(await titles("?search=geforce&category=Monitors")).toEqual([]);
  });

  it("looks for an Azerbaijani name only among the chosen filters", async () => {
    await seed();

    expect(await titles("?search=noutbuk&brand=acer")).toEqual(["Swift"]);
    expect(await titles("?search=noutbuk&category=Monitors")).toEqual([]);
  });

  it.each([
    ["price-low", ["Swift", "Odyssey", "MacBook", "Zero"]],
    ["price-high", ["Zero", "MacBook", "Odyssey", "Swift"]],
    ["rating", ["MacBook", "Odyssey", "Zero", "Swift"]],
  ])("sorts by %s using the price the shopper pays", async (sort, expected) => {
    await seed();

    expect(await titles(`?sort=${sort}`)).toEqual(expected);
  });

  it("falls back to the first page and the default order for bad values", async () => {
    await seed();

    const bad = await search("?page=abc&sort=nope&sort=x&search=a&search=b&brand[$ne]=x");

    expect(bad).toMatchObject({ total: 4, page: 1, pages: 1 });
  });

  it("returns the last page when the page is too high", async () => {
    await seed();

    const body = await search("?page=99");

    expect(body.page).toBe(1);
    expect(body.products).toHaveLength(4);
  });

  it("answers an empty list with one page", async () => {
    expect(await search()).toEqual({ products: [], total: 0, page: 1, pages: 1 });
  });

  it("adds no helper fields to the products", async () => {
    const product = await createProduct();

    const { products } = await search("?sort=price-low");

    expect(products[0]).toEqual(JSON.parse(JSON.stringify(product)));
  });
});

describe("GET /api/products/brands", () => {
  it("lists the brands of each category once, in order", async () => {
    await createProduct({ brand: "HP" });
    await createProduct({ brand: "Acer" });
    await createProduct({ brand: "Acer" });
    await createProduct({ brand: "Samsung", category: "Monitors" });

    const res = await api().get("/api/products/brands");

    expect(res.body).toEqual({ Laptops: ["Acer", "HP"], Monitors: ["Samsung"] });
  });
});

describe("GET /api/orders/search", () => {
  const search = async (query = "") => {
    const res = await api()
      .get(`/api/orders/search${query}`)
      .set(sessionOf(await createAdmin()));
    expect(res.status).toBe(200);
    return res.body;
  };
  const ids = (body: { orders: OrderDocument[] }) => body.orders.map((order) => order._id);

  it("returns one page, newest first, with the customer", async () => {
    const user = await createUser({ name: "Aysel" });
    for (let i = 0; i < 22; i++) await createOrder(user, { createdAt: daysAgo(i) });

    const first = await search();
    const second = await search("?page=2");

    expect(first).toMatchObject({ total: 22, page: 1, pages: 2 });
    expect(first.orders).toHaveLength(20);
    expect(second.orders).toHaveLength(2);
    expect(first.orders[0].user).toMatchObject({ name: "Aysel", email: user.email });
    expect(first.orders[0].user).not.toHaveProperty("password");
    const dates = [...first.orders, ...second.orders].map((order) => order.createdAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("filters by status, age, order number and customer name", async () => {
    const aysel = await createUser({ name: "Aysel" });
    const murad = await createUser({ name: "Murad" });
    const recent = await createOrder(aysel, { createdAt: daysAgo(1) });
    const old = await createOrder(murad, { createdAt: daysAgo(40), status: "shipped" });

    expect(ids(await search("?status=shipped"))).toEqual([old.id]);
    expect(ids(await search("?days=30"))).toEqual([recent.id]);
    expect(ids(await search("?search=mur"))).toEqual([old.id]);
    expect(ids(await search(`?search=${recent.id.slice(-6).toUpperCase()}`))).toEqual([recent.id]);
    expect(ids(await search("?search=.*"))).toEqual([]);
    expect(ids(await search("?status=shipped&search=aysel"))).toEqual([]);
  });

  it("finds an order by its code as the panel shows it", async () => {
    const user = await createUser();
    const order = await createOrder(user);
    await createOrder(user);
    const code = order.id.slice(-4).toUpperCase();

    for (const text of [`#ORD-${code}`, `ord-${code}`, `#${code}`, order.id])
      expect(ids(await search(`?search=${encodeURIComponent(text)}`))).toEqual([order.id]);
    expect(ids(await search(`?search=${encodeURIComponent("#ORD-")}`))).toEqual([]);
  });

  it("counts every status, whatever the filter", async () => {
    const user = await createUser();
    await createOrder(user);
    await createOrder(user);
    await createOrder(user, { status: "delivered" });

    const body = await search("?status=shipped");

    expect(body.total).toBe(0);
    expect(body.counts).toEqual({ processing: 2, shipped: 0, delivered: 1, cancelled: 0 });
  });
});

describe("GET /api/users/search", () => {
  const search = async (admin: UserDocument, query = "") =>
    (await api().get(`/api/users/search${query}`).set(sessionOf(admin))).body;

  it("returns one page with counts and no secrets", async () => {
    const admin = await createAdmin();
    for (let i = 0; i < 21; i++) await createUser();

    const first = await search(admin);
    const second = await search(admin, "?page=2");

    expect(first).toMatchObject({
      total: 22,
      page: 1,
      pages: 2,
      counts: { user: 21, admin: 1 },
    });
    expect(first.users).toHaveLength(20);
    expect(second.users).toHaveLength(2);
    for (const field of ["password", "tokenVersion", "resetPasswordToken"]) {
      expect(first.users[0]).not.toHaveProperty(field);
    }
  });

  it("filters by role, name and email", async () => {
    const admin = await createAdmin();
    await createUser({ name: "Aysel", email: "aysel@example.com" });
    await createUser({ name: "Murad", email: "m@example.com" });
    const names = async (query: string) => (await search(admin, query)).users.map((user: UserDocument) => user.name);

    expect(await names("?role=admin")).toEqual([admin.name]);
    expect(await names("?search=MUR")).toEqual(["Murad"]);
    expect(await names("?search=aysel%40")).toEqual(["Aysel"]);
    expect(await names("?role=admin&search=murad")).toEqual([]);
  });

  describe("sorting", () => {
    // The admin who asks is the only one without "shop" in the email.
    const names = async (query: string) =>
      (await search(await createAdmin(), `?search=shop&${query}`)).users.map(
        (user: UserDocument) => user.name,
      );
    const seed = async () => {
      const people = [
        ["Zaur", 2],
        ["Çinarə", 5],
        ["aysel", 1],
        ["Əli", 4],
        ["Cavid", 6],
        ["Elvin", 3],
      ] as const;
      for (const [i, [name, days]] of people.entries()) {
        await createUser({ name, email: `shop${i}@example.com`, createdAt: daysAgo(days) });
      }
    };

    const NEWEST = ["aysel", "Zaur", "Elvin", "Əli", "Çinarə", "Cavid"];
    const BY_NAME = ["aysel", "Cavid", "Çinarə", "Elvin", "Əli", "Zaur"];

    it.each([
      ["", NEWEST],
      ["sort=nope", NEWEST],
      ["sort=oldest", [...NEWEST].reverse()],
      ["sort=name-asc", BY_NAME],
      ["sort=name-desc", [...BY_NAME].reverse()],
    ])("orders the found users by %s", async (query, expected) => {
      await seed();

      expect(await names(query)).toEqual(expected);
    });

    it("works together with the role filter", async () => {
      await seed();
      await createUser({ name: "Aida", email: "shop9@example.com", role: "admin" });
      await createUser({ name: "Banu", email: "shop10@example.com", role: "admin" });

      expect(await names("role=admin&sort=name-asc")).toEqual(["Aida", "Banu"]);
    });

    it("repeats and misses nobody between pages when names are equal", async () => {
      const admin = await createAdmin();
      for (let i = 0; i < 24; i++) await createUser({ name: "Aysel" });

      const first = await search(admin, "?sort=name-asc");
      const second = await search(admin, "?sort=name-asc&page=2");

      const ids = [...first.users, ...second.users].map((user) => user._id);
      expect(new Set(ids).size).toBe(25);
    });
  });
});
