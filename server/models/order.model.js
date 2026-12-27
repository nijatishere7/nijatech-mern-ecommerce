// Packages
import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

// Keep in sync with client/src/utils/orderStatus.js.
export const ORDER_TRANSITIONS = {
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    orderItems: [
      {
        name: { type: String, required: true },
        qty: { type: Number, required: true },
        image: { type: String },
        price: { type: Number, required: true },
        // Taken from a stock number, so cancelling must put it back.
        fromStock: { type: Boolean },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    status: {
      type: String,
      required: true,
      default: "processing",
      enum: ORDER_STATUSES,
    },
    recipientName: { type: String },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    isPaid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
    },
    isDelivered: {
      type: Boolean,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
    // Sent by the checkout page, so a retried order is stored only once.
    checkoutKey: { type: String },
  },
  { timestamps: true },
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

orderSchema.index(
  { user: 1, checkoutKey: 1 },
  {
    unique: true,
    partialFilterExpression: { checkoutKey: { $type: "string" } },
  },
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
