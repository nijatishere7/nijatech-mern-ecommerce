// Config
import { getFrontendUrl } from "../config/env.js";

const READ_ONLY = ["GET", "HEAD", "OPTIONS"];

// Browsers name the page that sends a request. Another site must not change
// anything with the visitor's login.
export const refuseOtherSites = (req, res, next) => {
  const origin = req.get("Origin");
  if (origin && origin !== getFrontendUrl() && !READ_ONLY.includes(req.method)) {
    return res.status(403).json({ message: "Bu ünvandan sorğu qəbul edilmir" });
  }
  next();
};
