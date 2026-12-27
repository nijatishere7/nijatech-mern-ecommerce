// Packages
import jwt from "jsonwebtoken";

// Config
import { getFrontendUrl } from "./env.js";

const COOKIE = "session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

// httpOnly: page scripts can't read it. strict: other sites can't send it.
const cookieOptions = () => ({
  httpOnly: true,
  secure: getFrontendUrl().startsWith("https:"),
  sameSite: "strict",
  path: "/api",
});

export const startSession = (res, user) => {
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

export const endSession = (res) => res.clearCookie(COOKIE, cookieOptions());

export const readSession = (req) =>
  req.headers.cookie?.match(/(?:^|;\s*)session=([^;]+)/)?.[1];
