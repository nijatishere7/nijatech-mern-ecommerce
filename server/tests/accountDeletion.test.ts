import { v2 as cloudinary } from "cloudinary";
import type { Response } from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";

import Order from "../models/order.model.ts";
import User, { type UserDocument } from "../models/user.model.ts";
import { api, sessionOf, createAdmin, createOrder, createUser } from "./helpers.ts";

const PERSONAL = ["recipientName", "address", "phone", "checkoutKey"];
const details = {
  recipientName: "Aysel M.",
  address: "Baku, 28 May 5",
  phone: "+994501112233",
  checkoutKey: "3f1c1c1e-7f3a-4a53-9f3e-0c8d2f6b7a10",
};

const deletions: [string, (user: UserDocument) => Promise<Response>][] = [
  ["the customer", async (user: UserDocument) => api().delete("/api/auth/profile").set(sessionOf(user))],
  [
    "an admin",
    async (user: UserDocument) =>
      api()
        .delete(`/api/users/${user.id}`)
        .set(sessionOf(await createAdmin())),
  ],
];

afterEach(() => vi.restoreAllMocks());

describe.each(deletions)("account deleted by %s", (_who, remove) => {
  it("keeps finished orders without personal details", async () => {
    const user = await createUser();
    const delivered = await createOrder(user, { ...details, status: "delivered" });
    const cancelled = await createOrder(user, { status: "cancelled" });

    const res = await remove(user);

    expect(res.status).toBe(200);
    expect(await User.findById(user._id)).toBeNull();
    for (const { _id } of [delivered, cancelled]) {
      const saved = await Order.findById(_id).lean();
      for (const field of PERSONAL) expect(saved).not.toHaveProperty(field);
      expect(saved).toMatchObject({ totalPrice: 1000 });
      expect(saved!.orderItems).toHaveLength(1);
    }
  });

  it("leaves other customers' orders alone", async () => {
    const other = await createOrder(await createUser(), { ...details, status: "delivered" });

    await remove(await createUser());

    expect(await Order.findById(other._id)).toMatchObject(details);
  });

  it.each(["processing", "shipped", "old-status"])("is refused while an order is %s", async (status) => {
    const user = await createUser();
    await createOrder(user, { ...details, status: "delivered", checkoutKey: undefined });
    const active = await createOrder(user, details);
    await Order.collection.updateOne({ _id: active._id }, { $set: { status } });

    const res = await remove(user);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/sifariş/i);
    expect(await User.findById(user._id)).not.toBeNull();
    expect(await Order.findById(active._id)).toMatchObject(details);
    expect(await Order.countDocuments({ address: details.address })).toBe(2);
  });

  it("deletes the profile picture", async () => {
    const destroy = vi.spyOn(cloudinary.uploader, "destroy").mockResolvedValue({ result: "ok" });
    const user = await createUser({
      avatar: "https://res.cloudinary.com/demo/image/upload/v1/nijatech_uploads/avatar-1.png",
    });

    await remove(user);

    expect(destroy).toHaveBeenCalledWith("nijatech_uploads/avatar-1", expect.anything());
  });
});
