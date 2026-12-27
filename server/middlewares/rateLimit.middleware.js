// Packages
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const MINUTE = 60 * 1000;

const createLimiter = (options) =>
  rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Həddindən çox cəhd etdiniz. Bir az sonra yenidən yoxlayın" },
    ...options,
  });

// Cloudflare, in front of Render, sets CF-Connecting-IP itself. A visitor can
// fake X-Forwarded-For, so that header is not used.
const byIp = (req) => ipKeyGenerator(req.get("CF-Connecting-IP") || req.ip);

// Runs after validate(), so the email is always a string.
const byEmail = (req) => req.body.email.trim().toLowerCase();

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
