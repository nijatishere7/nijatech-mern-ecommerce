// Packages
import jwt from "jsonwebtoken";

// Models
import User from "../models/user.model.js";

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    let decoded;
    try {
      token = req.headers.authorization.split(" ")[1];
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({ message: "İcazə yoxdur, token səhvdir" });
    }

    req.user = await User.findById(decoded.id).select("+tokenVersion");

    // The account was deleted after the token was issued.
    if (!req.user) {
      return res.status(401).json({ message: "İcazə yoxdur, hesab tapılmadı" });
    }

    // Tokens from before versions existed count as version 0.
    if ((decoded.version ?? 0) !== req.user.tokenVersion) {
      return res.status(401).json({ message: "Sessiyanız bitib. Yenidən daxil olun." });
    }

    return next();
  }

  if (!token) {
    return res.status(401).json({ message: "İcazə yoxdur, token tapılmadı" });
  }
};

export const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Giriş qadağandır! Admin deyilsiniz." });
  }
};
