// Packages
import crypto from "crypto";
import nodemailer from "nodemailer";

// Config
import { deleteImage, savePicture } from "../config/cloudinary.js";
import { getFrontendUrl } from "../config/env.js";
import { endSession, startSession } from "../config/session.js";

// Models
import User from "../models/user.model.js";

// Controllers
import { removeAccount } from "./user.controller.js";

const RESET_REQUESTED =
  "Bu email qeydiyyatdadırsa, bərpa linki göndərildi";

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    return res
      .status(400)
      .json({ message: "Bu email artıq istifadə olunur" });
  }

  const user = await User.create({ name, email, password });

  if (user) {
    startSession(res, user);
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      address: user.address || "",
      avatar: user.avatar || "",
    });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select(
    "+password +tokenVersion",
  );

  if (user && (await user.comparePassword(password))) {
    startSession(res, user);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      address: user.address || "",
      avatar: user.avatar ? user.avatar : "",
    });
  } else {
    res.status(401).json({ message: "Email və ya şifrə yanlışdır" });
  }
};

export const logoutUser = (req, res) => {
  endSession(res);
  res.json({ message: "Hesabdan çıxış edildi" });
};

export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone || "",
      address: user.address || "",
      avatar: user.avatar || "",
    });
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  // Same answer as below, so nobody can check which emails have an account.
  if (!user) return res.json({ message: RESET_REQUESTED });

  const resetToken = crypto.randomBytes(32).toString("hex");

  user.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  user.resetPasswordExpires = Date.now() + 3600000;
  await user.save();

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const resetUrl = `${getFrontendUrl()}/reset-password/${resetToken}`;

  const mailOptions = {
    from: `Nijatech <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: "Nijatech - Şifrə Yeniləmə",
    html: `<h4>Şifrənizi yeniləmək üçün aşağıdakı linkə daxil olun:</h4>
           <a href="${resetUrl}">${resetUrl}</a>
           <p>Bu link 1 saat ərzində qüvvədədir.</p>`,
  };

  await transporter.sendMail(mailOptions);
  res.json({ message: RESET_REQUESTED });
};

export const resetPassword = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select("+tokenVersion");

  if (!user)
    return res
      .status(400)
      .json({ message: "Token yanlışdır və ya vaxtı bitib" });

  user.password = password;
  user.tokenVersion += 1;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: "Şifrəniz uğurla yeniləndi" });
};

export const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select(
    "+password +tokenVersion",
  );

  if (user) {
    if (req.body.password) {
      if (!req.body.currentPassword) {
        return res.status(400).json({ message: "Cari şifrəni daxil edin" });
      }

      const isMatch = await user.comparePassword(req.body.currentPassword);
      if (!isMatch) {
        return res.status(400).json({ message: "Cari şifrə yanlışdır" });
      }

      user.password = req.body.password;
      user.tokenVersion += 1;
    }

    user.name = req.body.name ?? user.name;
    user.phone = req.body.phone ?? user.phone;
    user.address = req.body.address ?? user.address;

    const oldAvatar = user.avatar;
    if (req.file) user.avatar = await savePicture(req.file);

    const updatedUser = await user.save();
    if (req.file) await deleteImage(oldAvatar);

    startSession(res, updatedUser);
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone,
      address: updatedUser.address,
      avatar: user.avatar,
    });
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};

export const deleteUserAccount = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    if (!(await removeAccount(user))) {
      return res.status(400).json({
        message:
          "Tamamlanmamış sifarişiniz var. Çatdırılmasını gözləyin və ya sifarişi ləğv edin.",
      });
    }
    endSession(res);
    res.json({ message: "Hesab uğurla silindi" });
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};

export const updateAvatar = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Şəkil faylı tapılmadı" });
  }

  const user = await User.findById(req.user._id);

  if (user) {
    const oldAvatar = user.avatar;
    user.avatar = await savePicture(req.file);
    const updatedUser = await user.save();
    await deleteImage(oldAvatar);

    res.json({
      _id: updatedUser._id,
      avatar: updatedUser.avatar,
    });
  } else {
    res.status(404).json({ message: "İstifadəçi tapılmadı" });
  }
};
