// Models
import Order, {
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
} from "../models/order.model.js";
import Product from "../models/product.model.js";

// Keep in sync with client/src/utils/cart.js.
const FREE_SHIPPING_OVER = 500;
const SHIPPING_FEE = 10;

// Checks and changes the status in one database step, so a cancel and a
// delivery at the same moment can't both succeed. Returns null if refused.
const moveOrder = (id, status) => {
  const isDelivered = status === "delivered";

  return Order.findOneAndUpdate(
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
      $set: { status, isDelivered, ...(isDelivered && { deliveredAt: new Date() }) },
      ...(!isDelivered && { $unset: { deliveredAt: "" } }),
    },
    { returnDocument: "after" },
  );
};

const roundPrice = (amount) => Math.round(amount * 100) / 100;

export const createOrder = async (req, res) => {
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
    recipientName,
    address: shippingAddress,
    phone,
    checkoutKey,
    status: "processing",
  });

  try {
    res.status(201).json(await order.save());
  } catch (error) {
    // The same order arrived twice at once, and the other request saved it.
    if (error.code !== 11000) throw error;
    res.json(await findSameOrder());
  }
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(orders);
};

export const deleteOrder = async (req, res) => {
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

export const getAllOrders = async (req, res) => {
  const orders = await Order.find({})
    .populate("user", "id name email phone")
    .sort({ createdAt: -1 });
  res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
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
