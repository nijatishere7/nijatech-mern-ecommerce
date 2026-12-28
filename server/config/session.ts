// Packages
import jwt from "jsonwebtoken";
import type { CookieOptions, Request, Response } from "express";

// Models
import type { UserDocument } from "../models/user.model.ts";

// Config
import { getFrontendUrl } from "./env.ts";

const COOKIE = "session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

// httpOnly: page scripts can't read it. strict: other sites can't send it.
const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: getFrontendUrl().startsWith("https:"),
  sameSite: "strict",
  path: "/api",
});

export const startSession = (res: Response, user: UserDocument) => {
  const token = jwt.sign(
    { id: user._id, version: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: MAX_AGE_SECONDS },
  );
  res.cookie(COOKIE, token, {
    ...cookieOptions(),
    maxAge: MAX_AGE_SECONDS * 1000,
  });
};

export const endSession = (res: Response) => res.clearCookie(COOKIE, cookieOptions());

export const readSession = (req: Request) =>
  req.headers.cookie?.match(/(?:^|;\s*)session=([^;]+)/)?.[1];
