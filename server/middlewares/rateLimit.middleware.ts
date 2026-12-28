// Packages
import crypto from "crypto";
import type { Request } from "express";
import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";

const MINUTE = 60 * 1000;

const createLimiter = (options: Partial<Options>) =>
  rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Həddindən çox cəhd etdiniz. Bir az sonra yenidən yoxlayın" },
    ...options,
  });

const hash = (text: string) => crypto.createHash("sha256").update(text).digest();

// The site adds this secret to every request it forwards (client/vercel.json).
const isFromSite = (req: Request) => {
  const secret = process.env.API_PROXY_SECRET;
  const sent = req.get("X-Proxy-Secret");
  return Boolean(
    secret && sent && crypto.timingSafeEqual(hash(sent), hash(secret)),
  );
};

// Anyone can fake X-Forwarded-For, so it counts only on requests from the site,
// where Vercel puts the visitor first. For all others Cloudflare, in front of
// Render, sets CF-Connecting-IP itself.
const byIp = (req: Request) => {
  const visitor =
    isFromSite(req) && req.get("X-Forwarded-For")?.split(",")[0].trim();
  return ipKeyGenerator(visitor || req.get("CF-Connecting-IP") || req.ip || "");
};

// Runs after validate(), so the email is always a string.
const byEmail = (req: Request) => req.body.email.trim().toLowerCase();

const limitByIp = () =>
  createLimiter({ windowMs: 60 * MINUTE, limit: 20, keyGenerator: byIp });

export const registerLimiter = limitByIp();
export const forgotPasswordLimiter = limitByIp();
export const resetPasswordLimiter = limitByIp();

// Only failed logins count.
export const loginIpLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 20,
  keyGenerator: byIp,
  skipSuccessfulRequests: true,
});

export const loginAccountLimiter = createLimiter({
  windowMs: 15 * MINUTE,
  limit: 10,
  keyGenerator: byEmail,
  skipSuccessfulRequests: true,
});

export const resetEmailLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 3,
  keyGenerator: byEmail,
});

// Runs after protect. Also slows down guessing the current password.
export const profileLimiter = createLimiter({
  windowMs: 60 * MINUTE,
  limit: 20,
  keyGenerator: (req) => req.user.id,
});
