import { describe, expect, it } from "vitest";

import Order, {
  ORDER_STATUSES,
  type OrderStatus,
} from "../models/order.model.ts";
import { api, sessionOf, createAdmin, createOrder, createUser } from "./helpers.ts";

const ALLOWED: Record<OrderStatus, OrderStatus[]> = {
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const pairs = ORDER_STATUSES.flatMap((from) =>
  ORDER_STATUSES.filter((to) => to !== from).map((to) => [from, to]),
);

const setStatus = async (order: { id?: string }, status: string) =>
  api()
    .put(`/api/orders/${order.id}`)
    .set(sessionOf(await createAdmin()))
    .send({ status });

describe("status changes", () => {
  it.each(pairs)("%s to %s follows the order lifecycle", async (from, to) => {
    const order = await createOrder(await createUser(), { status: from });
    const allowed = ALLOWED[from].includes(to);

    const res = await setStatus(order, to);

    expect(res.status).toBe(allowed ? 200 : 400);
    if (allowed) expect(res.body.status).toBe(to);
    else expect(res.body.message).toMatch(/status/i);
    expect((await Order.findById(order._id))!.status).toBe(allowed ? to : from);
  });

  it("accepts the status the order already has and changes nothing", async () => {
    const deliveredAt = new Date("2026-01-01");
    const order = await createOrder(await createUser(), {
      status: "delivered",
      isDelivered: true,
      deliveredAt,
    });

    expect((await setStatus(order, "delivered")).status).toBe(200);
    expect((await Order.findById(order._id))!.deliveredAt).toEqual(deliveredAt);
  });

  it("clears a leftover delivered mark when the order moves on", async () => {
    const order = await createOrder(await createUser(), {
      status: "processing",
      isDelivered: true,
      deliveredAt: new Date(),
    });

    await setStatus(order, "shipped");

    const saved = await Order.findById(order._id);
    expect(saved!.isDelivered).toBe(false);
    expect(saved!.deliveredAt).toBeUndefined();
  });

  it("answers 404 for an order that does not exist", async () => {
    expect((await setStatus({ id: "64b000000000000000000009" }, "shipped")).status).toBe(404);
  });

  it("never lets a cancel and a delivery both succeed", async () => {
    const user = await createUser();
    const admin = await createAdmin();

    for (let i = 0; i < 5; i++) {
      const order = await createOrder(user);
      const url = `/api/orders/${order.id}`;
      const results = await Promise.all([
        api().delete(url).set(sessionOf(user)),
        api().put(url).set(sessionOf(admin)).send({ status: "delivered" }),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual([200, 400]);
    }
  });
});

describe("cancelling", () => {
  it("goes by the status, not by a leftover delivered mark", async () => {
    const user = await createUser();
    const order = await createOrder(user, { status: "shipped", isDelivered: true });

    const res = await api().delete(`/api/orders/${order.id}`).set(sessionOf(user));

    expect(res.status).toBe(200);
    expect(await Order.findById(order._id)).toMatchObject({
      status: "cancelled",
      isDelivered: false,
    });
  });

  it("can be repeated", async () => {
    const user = await createUser();
    const order = await createOrder(user, { status: "cancelled" });

    const res = await api().delete(`/api/orders/${order.id}`).set(sessionOf(user));

    expect(res.status).toBe(200);
  });
});
