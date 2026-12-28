// Packages
import jwt from "jsonwebtoken";
import type { RequestHandler } from "express";

// Config
import { readSession } from "../config/session.ts";

// Models
import User, { type UserDocument } from "../models/user.model.ts";

declare global {
  namespace Express {
    interface Request {
      // Set by protect. Read it only in handlers that run after protect.
      user: UserDocument;
    }
  }
}

type SessionToken = { id: string; version?: number };

export const protect: RequestHandler = async (req, res, next) => {
  const token = readSession(req);
  if (!token) {
    return res.status(401).json({ message: "İcazə yoxdur, token tapılmadı" });
  }

  let decoded: SessionToken;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET) as SessionToken;
  } catch (error) {
    return res.status(401).json({ message: "İcazə yoxdur, token səhvdir" });
  }

  const user = await User.findById(decoded.id).select("+tokenVersion");

  // The account was deleted after the token was issued.
  if (!user) {
    return res.status(401).json({ message: "İcazə yoxdur, hesab tapılmadı" });
  }

  // Tokens from before versions existed count as version 0.
  if ((decoded.version ?? 0) !== user.tokenVersion) {
    return res.status(401).json({ message: "Sessiyanız bitib. Yenidən daxil olun." });
  }

  req.user = user;
  next();
};

export const isAdmin: RequestHandler = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Giriş qadağandır! Admin deyilsiniz." });
  }
};
