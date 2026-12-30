import { describe, expect, it } from "vitest";

import Product, { type ProductDocument } from "../models/product.model.ts";
import { api, sessionOf, createAdmin, createProduct, productData } from "./helpers.ts";

const MISSING_ID = "64b000000000000000000009";

describe("public catalog", () => {
  it("lists products and returns one by id", async () => {
    const product = await createProduct();

    const list = await api().get("/api/products");
    const one = await api().get(`/api/products/${product.id}`);

    expect(list.status).toBe(200);
    expect(list.body.map((p: ProductDocument) => p._id)).toEqual([product.id]);
    expect(one.body).toMatchObject({ _id: product.id, title: "Test Laptop" });
  });

  it("returns 400 for a malformed id and 404 for a missing product", async () => {
    expect((await api().get("/api/products/not-an-id")).status).toBe(400);
    expect((await api().get(`/api/products/${MISSING_ID}`)).status).toBe(404);
  });

  it("counts products per category", async () => {
    await createProduct();
    await createProduct();
    await createProduct({ category: "SSD" });

    const res = await api().get("/api/products/category-counts");

    expect(res.body).toEqual({ Laptops: 2, SSD: 1 });
  });
});

describe("admin product management", () => {
  it("creates, updates and deletes a product", async () => {
    const auth = sessionOf(await createAdmin());

    const created = await api().post("/api/products").set(auth).send(productData());
    expect(created.status).toBe(201);
    const url = `/api/products/${created.body._id}`;

    const updated = await api().put(url).set(auth).send({ price: 900 });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ price: 900, title: "Test Laptop" });

    expect((await api().delete(url).set(auth)).status).toBe(200);
    expect(await Product.countDocuments()).toBe(0);
  });

  it("saves a list of specs, and keeps it when an update doesn't send one", async () => {
    const auth = sessionOf(await createAdmin());
    const specs = [
      { label: "Panel", value: "VA" },
      { label: "Soket", value: "AM5" },
    ];

    const created = await api().post("/api/products").set(auth).send(productData({ specs }));
    expect(created.body.specs).toEqual(specs);

    const url = `/api/products/${created.body._id}`;
    await api().put(url).set(auth).send({ price: 900 });
    expect((await api().get(url)).body).toMatchObject({ price: 900, specs });
    expect((await api().get("/api/products")).body[0].specs).toEqual(specs);
  });

  it("refuses a spec without a label or a value", async () => {
    const auth = sessionOf(await createAdmin());

    for (const spec of [{ label: "Panel" }, { label: " ", value: "VA" }]) {
      const res = await api()
        .post("/api/products")
        .set(auth)
        .send(productData({ specs: [spec] }));
      expect(res.status).toBe(400);
    }
    expect(await Product.countDocuments()).toBe(0);
  });

  it("returns 404 when updating or deleting a missing product", async () => {
    const auth = sessionOf(await createAdmin());
    const url = `/api/products/${MISSING_ID}`;

    expect((await api().put(url).set(auth).send({ price: 1 })).status).toBe(404);
    expect((await api().delete(url).set(auth)).status).toBe(404);
  });
});
