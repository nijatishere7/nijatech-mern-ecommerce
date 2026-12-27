// Packages
import mongoose from "mongoose";
import { z } from "zod";

// Models
import { ORDER_STATUSES } from "../models/order.model.js";

const requiredText = (message) => z.string(message).trim().min(1, message);

export const createOrderSchema = z.object({
  orderItems: z
    .array(
      z.object(
        {
          product: z
            .string("Məhsul yanlışdır")
            .refine(mongoose.isValidObjectId, "Məhsul yanlışdır"),
          qty: z
            .int("Məhsulun sayı yanlışdır")
            .min(1, "Məhsulun sayı yanlışdır"),
        },
        "Məhsul yanlışdır",
      ),
      "Səbətiniz boşdur",
    )
    .min(1, "Səbətiniz boşdur"),
  totalPrice: z.number("Məbləğ yanlışdır").optional(),
  // Optional, so checkout pages opened before an update keep working.
  recipientName: requiredText("Ad və soyadı daxil edin").optional(),
  checkoutKey: z.uuid("Sifariş açarı yanlışdır").optional(),
  shippingAddress: requiredText("Çatdırılma ünvanını daxil edin"),
  phone: requiredText("Telefon nömrəsini daxil edin"),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, "Sifariş statusu yanlışdır"),
});
