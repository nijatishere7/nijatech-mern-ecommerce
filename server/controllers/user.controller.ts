// Packages
import type { RequestHandler } from "express";
import type { QueryFilter } from "mongoose";

// Config
import { deleteImage } from "../config/cloudinary.ts";
import {
  containsText,
  getPaging,
  toCounts,
  type CountGroup,
} from "../config/list.ts";

// Models
import Order, {
  ORDER_STATUSES,
  ORDER_TRANSITIONS,
} from "../models/order.model.ts";
import User, {
  type UserData,
  type UserDocument,
} from "../models/user.model.ts";

// Middlewares
import type { BodyHandler } from "../middlewares/validate.middleware.ts";

// Schemas
import { userListSchema } from "../schemas/list.schema.ts";
import type { updateRoleSchema } from "../schemas/user.schema.ts";

const PAGE_SIZE = 20;

// The _id settles ties, so nobody is repeated or missed between pages.
const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  "name-asc": { name: 1, _id: -1 },
  "name-desc": { name: -1, _id: -1 },
};

// Azerbaijani alphabet: "Ç" comes after "C" and "Ə" after "E", not after "Z".
const NAME_COLLATION = { locale: "az" };

const FINAL_STATUSES = ORDER_STATUSES.filter(
  (status) => ORDER_TRANSITIONS[status].length === 0,
);

// Finished orders stay for the sales figures, without personal details.
// Returns false while an order still needs the address and phone.
export const removeAccount = async (user: UserDocument) => {
  const isActive = { user: user._id, status: { $nin: FINAL_STATUSES } };
  if (await Order.exists(isActive)) return false;

  await Order.updateMany(
    { user: user._id },
    { $unset: { recipientName: "", address: "", phone: "", checkoutKey: "" } },
  );
  await User.deleteOne({ _id: user._id });
  await deleteImage(user.avatar);
  return true;
};

export const searchUsers: RequestHandler = async (req, res) => {
  const { page, search, role, sort } = userListSchema.parse(req.query);

  const filter: QueryFilter<UserData> = {};
  if (role) filter.role = role;
  if (search) {
    const text = containsText(search);
    filter.$or = [{ name: text }, { email: text }];
  }

  const [total, groups] = await Promise.all([
    User.countDocuments(filter),
    User.aggregate<CountGroup>([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
  ]);
  const { skip, ...paging } = getPaging(total, page, PAGE_SIZE);

  const users = await User.find(filter)
    .sort(SORTS[sort])
    .collation(NAME_COLLATION)
    .skip(skip)
    .limit(PAGE_SIZE)
    .lean();

  res.json({ users, ...paging, counts: toCounts(["user", "admin"], groups) });
};

export const deleteUser: RequestHandler<{ id: string }> = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (user) {
    if (user.role === "admin") {
      return res.status(400).json({ message: "Admini silmək olmaz" });
    }
    if (!(await removeAccount(user))) {
      return res.status(400).json({
        message:
          "Bu istifadəçinin tamamlanmamış sifarişi var. Əvvəlcə sifarişi çatdırın və ya ləğv edin.",
      });
    }
    res.json({ message: "İstifadəçi uğurla silindi" });
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};

export const updateUserRole: BodyHandler<
  typeof updateRoleSchema,
  { id: string }
> = async (req, res) => {
  // Whoever changes a role stays an admin, so there is always at least one.
  if (req.user._id.equals(req.params.id)) {
    return res.status(400).json({ message: "Öz rolunuzu dəyişmək olmaz" });
  }

  const user = await User.findById(req.params.id);
  if (user) {
    user.role = req.body.role;
    const updatedUser = await user.save();
    res.json(updatedUser);
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};
