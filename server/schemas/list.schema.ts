// Packages
import { z } from "zod";

// Models
import { ORDER_STATUSES } from "../models/order.model.ts";

// List addresses are typed, shared and bookmarked by people, so a wrong value
// is ignored instead of refused.
const page = z.coerce.number().int().min(1).catch(1);
const search = z
  .string()
  .catch("")
  .transform((text) => text.trim().slice(0, 100));

export const pageSchema = z.object({ page });

export const productListSchema = z.object({
  page,
  search,
  category: z.string().min(1).optional().catch(undefined),
  brand: z
    .union([z.string().transform((name) => [name]), z.array(z.string()).max(50)])
    .catch([]),
  discount: z.literal("true").optional().catch(undefined),
  sort: z.enum(["newest", "price-low", "price-high", "rating"]).catch("newest"),
});

export const orderListSchema = z.object({
  page,
  search,
  status: z.enum(ORDER_STATUSES).optional().catch(undefined),
  days: z.coerce.number().int().min(1).max(3650).optional().catch(undefined),
});

export const userListSchema = z.object({
  page,
  search,
  role: z.enum(["user", "admin"]).optional().catch(undefined),
  sort: z.enum(["newest", "oldest", "name-asc", "name-desc"]).catch("newest"),
});
