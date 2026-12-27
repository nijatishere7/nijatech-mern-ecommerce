// Packages
import mongoose from "mongoose";

// Models
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";

// Keep in sync with CartPage.jsx and CheckoutPage.jsx.
const FREE_SHIPPING_OVER = 500;
const SHIPPING_FEE = 10;

const roundPrice = (amount) => Math.round(amount * 100) / 100;

export const createOrder = async (req, res) => {
  const { orderItems, totalPrice, shippingAddress, phone } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return res.status(400).json({ message: "Səbətiniz boşdur" });
  }
  if (!orderItems.every((item) => Number.isInteger(item?.qty) && item.qty > 0)) {
    return res.status(400).json({ message: "Məhsulun sayı yanlışdır" });
  }
  try {
    const ids = orderItems
      .map((item) => item.product)
      .filter((id) => typeof id === "string" && mongoose.isValidObjectId(id));
    const products = await Product.find({ _id: { $in: ids } });
    const productsById = new Map(products.map((p) => [p.id, p]));

    if (!orderItems.every((item) => productsById.has(item.product))) {
      return res.status(400).json({
        message: "Səbətdəki məhsullardan biri artıq satışda deyil",
      });
    }

    // Only the product and quantity come from the browser.
    const pricedItems = orderItems.map(({ product: id, qty }) => {
      const product = productsById.get(id);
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

    const order = new Order({
      user: req.user._id,
      orderItems: pricedItems,
      totalPrice: total,
      address: shippingAddress,
      phone,
      status: "processing",
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Sifariş yaradılarkən xəta: " + error.message });
  }
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(orders);
};

export const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    const canCancel =
      req.user.role === "admin" || order?.user.equals(req.user._id);

    // Other customers get the same answer as for an order that doesn't exist.
    if (order && canCancel) {
      if (order.isDelivered) {
        return res
          .status(400)
          .json({ message: "Çatdırılmış sifarişi ləğv etmək olmaz." });
      }

      // updateOne skips validation, so old incomplete orders can be cancelled.
      await order.updateOne({ status: "cancelled" });
      res.json({ message: "Sifariş uğurla ləğv edildi" });
    } else {
      res.status(404).json({ message: "Sifariş tapılmadı" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
};

export const getAllOrders = async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "id name email phone")
    .sort({ createdAt: -1 });
  res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (order) {
    order.status = req.body.status || order.status;

    if (req.body.status === "delivered") {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } else {
    res.status(404).json({ message: "Sifariş tapılmadı" });
  }
};

export const getOrderStats = async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const totalSales = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: "$totalPrice" } } },
  ]);

  res.json({
    totalOrders,
    totalSales: totalSales.length > 0 ? totalSales[0].total : 0,
  });
};
