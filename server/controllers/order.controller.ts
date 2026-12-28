// Packages
import type { RequestHandler } from "express";
import mongoose, {
  type ClientSession,
  type QueryFilter,
  type Types,
} from "mongoose";

// Models
import Order, {
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
  type OrderData,
  type OrderStatus,
} from "../models/order.model.ts";
import Product from "../models/product.model.ts";
import User from "../models/user.model.ts";

// Configs
import {
  containsText,
  getPaging,
  toCounts,
  type CountGroup,
} from "../config/list.ts";

// Middlewares
import type { BodyHandler } from "../middlewares/validate.middleware.ts";

// Schemas
import { orderListSchema } from "../schemas/list.schema.ts";
import type {
  createOrderSchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema.ts";

const PAGE_SIZE = 20;

// Keep in sync with client/src/utils/cart.ts.
const FREE_SHIPPING_OVER = 500;
const SHIPPING_FEE = 10;

class OutOfStockError extends Error {
  product: Types.ObjectId;

  constructor(product: Types.ObjectId, message: string) {
    super(message);
    this.product = product;
  }
}

type StockItem = { product: Types.ObjectId; name: string; qty: number };

// Returns whether the product has a stock number.
const takeStock = async (
  { product: id, name, qty }: StockItem,
  session: ClientSession,
) => {
  const taken = await Product.updateOne(
    { _id: id, stock: { $gte: qty } },
    { $inc: { stock: -qty } },
    { session },
  );
  if (taken.modifiedCount === 1) return true;

  const product = await Product.findById(id).session(session);
  if (product?.stock === null) return false;

  throw new OutOfStockError(
    id,
    product?.stock && product.stock > 0
      ? `"${name}" məhsulundan anbarda yalnız ${product.stock} ədəd qalıb.`
      : `"${name}" stokda yoxdur.`,
  );
};

// Checks and changes the status in one database step, so a cancel and a
// delivery at the same moment can't both succeed. Returns null if refused.
const moveOrder = (id: Types.ObjectId, status: OrderStatus) =>
  mongoose.connection.transaction(async (session) => {
    const isDelivered = status === "delivered";

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        status: {
          // $nin, so an old order with an unknown status can still move on.
          $nin: ORDER_STATUSES.filter(
            (from) => !ORDER_TRANSITIONS[from].includes(status),
          ),
        },
      },
      {
        $set: {
          status,
          isDelivered,
          ...(isDelivered && { deliveredAt: new Date() }),
        },
        ...(!isDelivered && { $unset: { deliveredAt: "" } }),
      },
      { returnDocument: "after", session },
    );

    if (order && status === "cancelled") {
      for (const { product, qty } of order.orderItems.filter((i) => i.fromStock)) {
        // Skips products that were deleted or no longer have a stock number.
        await Product.updateOne(
          { _id: product, stock: { $ne: null } },
          { $inc: { stock: qty } },
          { session },
        );
      }
    }

    return order;
  });

const roundPrice = (amount: number) => Math.round(amount * 100) / 100;

export const createOrder: BodyHandler<typeof createOrderSchema> = async (req, res) => {
  const {
    orderItems,
    totalPrice,
    recipientName,
    shippingAddress,
    phone,
    checkoutKey,
  } = req.body;

  const findSameOrder = () =>
    Order.findOne({ user: req.user._id, checkoutKey });

  const sameOrder = checkoutKey && (await findSameOrder());
  if (sameOrder) return res.json(sameOrder);

  const ids = orderItems.map((item) => item.product);
  const products = await Product.find({ _id: { $in: ids } });
  const productsById = new Map(products.map((p) => [p.id, p]));

  // The checkout page marks the product that comes with a message.
  const missing = orderItems.find((item) => !productsById.has(item.product));
  if (missing) {
    return res.status(400).json({
      message: "Səbətdəki məhsullardan biri artıq satışda deyil",
      product: missing.product,
    });
  }

  // Only the product and quantity come from the browser.
  const pricedItems = orderItems.map(({ product: id, qty }) => {
    const product = productsById.get(id)!; // checked above
    return {
      product: product._id,
      name: product.title,
      image: product.images[0],
      price: product.discountedPrice || product.price,
      qty,
    };
  });

  const subtotal = roundPrice(
    pricedItems.reduce((acc, item) => acc + item.price * item.qty, 0),
  );
  const shipping = subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const total = roundPrice(subtotal + shipping);

  // Carts keep old prices. Never charge more than the customer confirmed.
  if (totalPrice !== undefined && total > roundPrice(totalPrice)) {
    return res.status(409).json({
      message:
        "Qiymətlər dəyişib. Məhsulları səbətdən silib yenidən əlavə edin.",
    });
  }

  try {
    // The order and the stock are saved together, or not at all.
    const order = await mongoose.connection.transaction(async (session) => {
      const items = [];
      for (const item of pricedItems) {
        items.push({ ...item, fromStock: await takeStock(item, session) });
      }

      return new Order({
        user: req.user._id,
        orderItems: items,
        totalPrice: total,
        recipientName,
        address: shippingAddress,
        phone,
        checkoutKey,
        status: "processing",
      }).save({ session });
    });

    res.status(201).json(order);
  } catch (error) {
    const isOutOfStock = error instanceof OutOfStockError;
    const isDuplicate =
      error instanceof mongoose.mongo.MongoServerError && error.code === 11000;
    if (!isDuplicate && !isOutOfStock) throw error;

    // The same order arrived twice at once, and the other request saved it.
    const savedOrder = checkoutKey && (await findSameOrder());
    if (savedOrder) return res.json(savedOrder);

    if (!isOutOfStock) throw error;
    res.status(409).json({ message: error.message, product: error.product });
  }
};

export const getMyOrders: RequestHandler = async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  res.json(orders);
};

export const deleteOrder: RequestHandler<{ id: string }> = async (req, res) => {
  const order = await Order.findById(req.params.id);
  const canCancel =
    req.user.role === "admin" || order?.user.equals(req.user._id);

  // Other customers get the same answer as for an order that doesn't exist.
  if (order && canCancel) {
    if (
      order.status !== "cancelled" &&
      !(await moveOrder(order._id, "cancelled"))
    ) {
      return res
        .status(400)
        .json({ message: "Bu statusda olan sifarişi ləğv etmək olmaz." });
    }

    res.json({ message: "Sifariş uğurla ləğv edildi" });
  } else {
    res.status(404).json({ message: "Sifariş tapılmadı" });
  }
};

export const searchOrders: RequestHandler = async (req, res) => {
  const { page, search, status, days } = orderListSchema.parse(req.query);

  const filter: QueryFilter<OrderData> = {};
  if (status) filter.status = status;
  if (days) {
    filter.createdAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
  }
  if (search) {
    const text = containsText(search);
    // People see an order as #0ABCDE. The panel used to show #ORD-BCDE.
    const code = containsText(search.replace(/^#?(ORD-)?/i, "") || search);
    const customers = (await User.distinct("_id", {
      name: text,
    })) as Types.ObjectId[];
    filter.$or = [
      { user: { $in: customers } },
      { $expr: { $regexMatch: { input: { $toString: "$_id" }, regex: code } } },
    ];
  }

  const [total, groups] = await Promise.all([
    Order.countDocuments(filter),
    Order.aggregate<CountGroup>([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);
  const { skip, ...paging } = getPaging(total, page, PAGE_SIZE);

  const orders = await Order.find(filter)
    .populate("user", "id name email phone")
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(PAGE_SIZE)
    .lean();

  res.json({ orders, ...paging, counts: toCounts(ORDER_STATUSES, groups) });
};

export const updateOrderStatus: BodyHandler<
  typeof updateOrderStatusSchema,
  { id: string }
> = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    const { status } = req.body;
    const updatedOrder =
      order.status === status ? order : await moveOrder(order._id, status);

    if (!updatedOrder) {
      return res
        .status(400)
        .json({ message: "Sifarişin statusunu belə dəyişmək olmaz." });
    }

    res.json(updatedOrder);
  } else {
    res.status(404).json({ message: "Sifariş tapılmadı" });
  }
};
