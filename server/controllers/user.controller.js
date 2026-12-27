// Config
import { deleteImage } from "../config/cloudinary.js";

// Models
import Order, { ORDER_TRANSITIONS } from "../models/order.model.js";
import User from "../models/user.model.js";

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
  const users = await User.find({});
  res.json(users);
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
  const user = await User.findById(req.params.id);
  if (user) {
    user.role = user.role === "admin" ? "user" : "admin";
    const updatedUser = await user.save();
    res.json(updatedUser);
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};
