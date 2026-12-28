// Packages
import type { Request, RequestHandler } from "express";

// "GET /api/products". Without the search text, which can hold personal data,
// and without reset tokens, which open an account.
export const describeRequest = (req: Request) => {
  const path = req.originalUrl
    .split("?")[0]
    .replace(/(\/reset-password\/).+/i, "$1[token]");
  return `${req.method} ${path}`;
};

export const logRequests: RequestHandler = (req, res, next) => {
  const start = performance.now();
  res.on("finish", () => {
    const duration = Math.round(performance.now() - start);
    console.log(`${describeRequest(req)} ${res.statusCode} ${duration}ms`);
  });
  next();
};
