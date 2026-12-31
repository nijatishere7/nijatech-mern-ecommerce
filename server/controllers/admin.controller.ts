// Packages
import type { RequestHandler } from "express";

// Configs
import { getPaging } from "../config/list.ts";

// Models
import Order from "../models/order.model.ts";
import Product from "../models/product.model.ts";
import User from "../models/user.model.ts";

// Schemas
import { pageSchema } from "../schemas/list.schema.ts";

const TIME_ZONE = "Asia/Baku";
const PAGE_SIZE = 10;

type MonthlySales = {
  _id: { year: number; month: number };
  total: number;
  orders: number;
};

const roundPrice = (amount: number) => Math.round(amount * 100) / 100;

export const getStats: RequestHandler = async (req, res) => {
  const createdThisMonth = {
    $expr: {
      $gte: [
        "$createdAt",
        { $dateTrunc: { date: "$$NOW", unit: "month", timezone: TIME_ZONE } },
      ],
    },
  };
  const inBaku = { date: "$createdAt", timezone: TIME_ZONE };

  const [months, users, newUsers, products, soldOut, discounted] = await Promise.all([
    Order.aggregate<MonthlySales>([
      { $match: { status: { $ne: "cancelled" } } },
      {
        $group: {
          _id: { year: { $year: inBaku }, month: { $month: inBaku } },
          total: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]),
    User.countDocuments(),
    User.countDocuments(createdThisMonth),
    Product.countDocuments(),
    Product.countDocuments({ stock: 0 }),
    Product.countDocuments({ discountedPrice: { $gt: 0 } }),
  ]);

  const sales = months.map(({ _id, total, orders }) => ({
    ..._id,
    total: roundPrice(total),
    orders,
  }));

  // "2026-12-28"
  const today = new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const [year, month] = today.split("-").map(Number);
  const current = sales.find((item) => item.year === year && item.month === month);

  res.json({
    revenue: roundPrice(sales.reduce((sum, { total }) => sum + total, 0)),
    orders: sales.reduce((sum, { orders }) => sum + orders, 0),
    users,
    products,
    soldOut,
    discounted,
    thisMonth: {
      revenue: current?.total ?? 0,
      orders: current?.orders ?? 0,
      users: newUsers,
    },
    sales,
  });
};

// New orders and new accounts in one list.
export const getNotifications: RequestHandler = async (req, res) => {
  const [orders, users] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments(),
  ]);
  const { skip, ...paging } = getPaging(
    orders + users,
    pageSchema.parse(req.query).page,
    PAGE_SIZE,
  );

  const notifications = await Order.aggregate([
    { $project: { type: "order", createdAt: 1, user: 1 } },
    {
      $unionWith: {
        coll: User.collection.name,
        pipeline: [
          {
            $project: { type: "user", createdAt: 1, name: 1, email: 1 },
          },
        ],
      },
    },
    { $sort: { createdAt: -1, _id: -1 } },
    { $skip: skip },
    { $limit: PAGE_SIZE },
    {
      $lookup: {
        from: User.collection.name,
        localField: "user",
        foreignField: "_id",
        as: "customer",
      },
    },
    { $set: { name: { $ifNull: ["$name", { $first: "$customer.name" }] } } },
    { $unset: ["user", "customer"] },
  ]);

  res.json({ notifications, ...paging });
};
