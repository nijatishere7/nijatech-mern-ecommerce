// Config
import { deleteImage } from "../config/cloudinary.js";
import { containsText, getPaging, toCounts } from "../config/list.js";

// Models
import Order, { ORDER_TRANSITIONS } from "../models/order.model.js";
import User from "../models/user.model.js";

// Schemas
import { userListSchema } from "../schemas/list.schema.js";

const PAGE_SIZE = 20;

const FINAL_STATUSES = Object.keys(ORDER_TRANSITIONS).filter(
  (status) => ORDER_TRANSITIONS[status].length === 0,
);

// Finished orders stay for the sales figures, without personal details.
// Returns false while an order still needs the address and phone.
export const removeAccount = async (user) => {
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

export const getUsers = async (req, res) => {
  const users = await User.find({}).lean();
  res.json(users);
};

export const searchUsers = async (req, res) => {
  const { page, search, role } = userListSchema.parse(req.query);

  const filter = {};
  if (role) filter.role = role;
  if (search) {
    const text = containsText(search);
    filter.$or = [{ name: text }, { email: text }];
  }

  const [total, groups] = await Promise.all([
    User.countDocuments(filter),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
  ]);
  const { skip, ...paging } = getPaging(total, page, PAGE_SIZE);

  const users = await User.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(PAGE_SIZE)
    .lean();

  res.json({ users, ...paging, counts: toCounts(["user", "admin"], groups) });
};

export const deleteUser = async (req, res) => {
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

export const updateUserRole = async (req, res) => {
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
