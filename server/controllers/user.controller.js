// Models
import User from "../models/user.model.js";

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
    await User.deleteOne({ _id: user._id });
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
