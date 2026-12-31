import { afterEach, describe, expect, it, vi } from "vitest";

import Product, { type ProductDocument } from "../models/product.model.ts";
import User, { type UserDocument } from "../models/user.model.ts";
import {
  api,
  sessionOf,
  createAdmin,
  createOrder,
  createProduct,
  createUser,
  productData,
} from "./helpers.ts";

const get = async (url: string, admin?: UserDocument) => {
  const res = await api().get(url).set(sessionOf(admin ?? (await createAdmin())));
  expect(res.status).toBe(200);
  return res.body;
};

describe("GET /api/admin/stats", () => {
  it("adds up sales per month without cancelled orders", async () => {
    const user = await createUser();
    const at = (date: Date | string, totalPrice: number, status = "delivered") =>
      createOrder(user, { createdAt: new Date(date), totalPrice, status });
    await at("2024-03-05T10:00:00Z", 100);
    await at("2024-03-20T10:00:00Z", 50.5, "processing");
    await at("2024-03-21T10:00:00Z", 999, "cancelled");
    await at("2025-01-10T10:00:00Z", 30);

    const stats = await get("/api/admin/stats");

    expect(stats).toMatchObject({ revenue: 180.5, orders: 3 });
    expect(stats.sales).toEqual([
      { year: 2024, month: 3, total: 150.5, orders: 2 },
      { year: 2025, month: 1, total: 30, orders: 1 },
    ]);
  });

  it("uses the calendar of Baku", async () => {
    // 23:00 in Greenwich is already 1 January in Baku.
    await createOrder(await createUser(), { createdAt: new Date("2024-12-31T23:00:00Z") });

    const { sales } = await get("/api/admin/stats");

    expect(sales).toMatchObject([{ year: 2025, month: 1 }]);
  });

  it("counts this month, customers, products and sold out products", async () => {
    const lastYear = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
    const user = await createUser();
    await createUser({ createdAt: lastYear });
    await createOrder(user, { totalPrice: 40 });
    await createOrder(user, { totalPrice: 60, createdAt: lastYear });
    await createProduct();
    await createProduct({ stock: 0, discountedPrice: 900 });
    await createProduct({ stock: 5, discountedPrice: 0 });

    expect(await get("/api/admin/stats")).toMatchObject({
      revenue: 100,
      orders: 2,
      users: 3,
      products: 3,
      soldOut: 1,
      discounted: 1,
      thisMonth: { revenue: 40, orders: 1, users: 2 },
    });
  });

  it("answers zeros for an empty shop", async () => {
    expect(await get("/api/admin/stats")).toEqual({
      revenue: 0,
      orders: 0,
      users: 1,
      products: 0,
      soldOut: 0,
      discounted: 0,
      thisMonth: { revenue: 0, orders: 0, users: 1 },
      sales: [],
    });
  });
});

describe("GET /api/admin/notifications", () => {
  it("mixes new orders and new accounts, newest first", async () => {
    const day = (n: number) => new Date(Date.UTC(2025, 0, n));
    const admin = await createAdmin();
    await User.collection.updateOne({ _id: admin._id }, { $set: { createdAt: day(1) } });
    const user = await createUser({ name: "Aysel", createdAt: day(2) });
    const order = await createOrder(user, { createdAt: day(3) });
    const orphan = await createOrder({ _id: "64b0000000000000000000aa" }, { createdAt: day(4) });

    const body = await get("/api/admin/notifications", admin);

    expect(body).toMatchObject({ total: 4, page: 1, pages: 1 });
    expect(body.notifications).toEqual([
      { _id: orphan.id, type: "order", createdAt: day(4).toISOString() },
      { _id: order.id, type: "order", name: "Aysel", createdAt: day(3).toISOString() },
      { _id: user.id, type: "user", name: "Aysel", email: user.email, createdAt: day(2).toISOString() },
      { _id: admin.id, type: "user", name: admin.name, email: admin.email, createdAt: day(1).toISOString() },
    ]);
  });

  it("returns ten at a time", async () => {
    const admin = await createAdmin();
    for (let i = 0; i < 11; i++) await createOrder(admin);

    const first = await get("/api/admin/notifications", admin);
    const second = await get("/api/admin/notifications?page=2", admin);

    expect(first).toMatchObject({ total: 12, pages: 2 });
    expect(first.notifications).toHaveLength(10);
    expect(second.notifications).toHaveLength(2);
    const ids = [...first.notifications, ...second.notifications].map(({ _id }) => _id);
    expect(new Set(ids).size).toBe(12);
  });
});

describe("changing a role", () => {
  const setRole = async (admin: UserDocument, user: UserDocument, body: object) =>
    api().put(`/api/users/${user._id}`).set(sessionOf(admin)).send(body);

  it("sets the role that was sent, also when repeated", async () => {
    const [admin, user] = [await createAdmin(), await createUser()];

    for (let i = 0; i < 2; i++) {
      const res = await setRole(admin, user, { role: "admin" });
      expect(res.status).toBe(200);
      expect(res.body.role).toBe("admin");
    }
    expect((await setRole(admin, user, { role: "user" })).body.role).toBe("user");
  });

  it.each([[{}], [{ role: "owner" }], [{ role: { $ne: "user" } }]])("refuses %j", async (body) => {
    const user = await createUser();

    const res = await setRole(await createAdmin(), user, body);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ message: expect.any(String) });
    expect((await User.findById(user._id))!.role).toBe("user");
  });

  it("can't be done to your own account, so an admin always remains", async () => {
    const admin = await createAdmin();
    await createAdmin();

    const res = await setRole(admin, admin, { role: "user" });

    expect(res.status).toBe(400);
    expect((await User.findById(admin._id))!.role).toBe("admin");
  });
});

describe("product discounts and categories", () => {
  const create = async (fields: object) =>
    api().post("/api/products").set(sessionOf(await createAdmin())).send(productData(fields));
  const update = async (product: ProductDocument, fields: object) =>
    api().put(`/api/products/${product._id}`).set(sessionOf(await createAdmin())).send(fields);

  it("calculates the percentage and ignores the one that was sent", async () => {
    const res = await create({ price: 2899, discountedPrice: 2799, discountPercentage: 90 });

    expect(res.status).toBe(201);
    expect(res.body.discountPercentage).toBe(3.4);
  });

  it.each([
    ["a new discount", { discountedPrice: 750 }, 25],
    ["a new price", { price: 1800 }, 50],
    ["no discount any more", { discountedPrice: "" }, null],
    ["a change of something else", { title: "New" }, 10],
  ])("updates the percentage after %s", async (_name, fields, expected) => {
    const product = await createProduct({ discountedPrice: 900, discountPercentage: 10 });

    const res = await update(product, fields);

    expect(res.status).toBe(200);
    expect(res.body.discountPercentage).toBe(expected);
    expect((await Product.findById(product._id))!.discountPercentage).toBe(expected);
  });

  it.each([[{ discountedPrice: 1000 }], [{ discountedPrice: 1200 }]])(
    "refuses a new product with %j at a price of 1000",
    async (fields) => {
      const res = await create(fields);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe("Endirimli qiymət adi qiymətdən az olmalıdır");
      expect(await Product.countDocuments()).toBe(0);
    },
  );

  it("refuses a price that falls below the saved discounted price", async () => {
    const product = await createProduct({ discountedPrice: 900 });

    expect((await update(product, { price: 800 })).status).toBe(400);
    expect((await Product.findById(product._id))!.price).toBe(1000);
  });

  it("refuses an unknown category", async () => {
    const product = await createProduct();

    expect((await create({ category: "Laptop" })).status).toBe(400);
    expect((await update(product, { category: "laptops" })).status).toBe(400);
  });

  it("does not undo a sale made at the same time", async () => {
    const product = await createProduct({ stock: 5 });
    const findById = Product.findById.bind(Product);
    const spy = vi.spyOn(Product, "findById").mockImplementationOnce((async (id: string) => {
      const found = await findById(id);
      await Product.updateOne({ _id: id }, { $inc: { stock: -1 } });
      return found;
    }) as never);

    await update(product, { price: 1100 });

    expect(spy).toHaveBeenCalled();
    expect((await Product.findById(product._id))!.stock).toBe(4);
  });
});

afterEach(() => vi.restoreAllMocks());
