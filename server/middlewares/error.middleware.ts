// Packages
import mongoose from "mongoose";
import multer from "multer";
import type { ErrorRequestHandler, RequestHandler } from "express";

// Middlewares
import { describeRequest } from "./log.middleware.ts";

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: "Səhifə tapılmadı" });
};

const invalidValue = (path: string) =>
  path === "_id" ? "ID formatı yanlışdır" : `${path} dəyəri yanlışdır`;

// Returns the message for errors caused by the request, or null.
const getRequestError = (error: Error & { code?: unknown; status?: number }) => {
  if (error instanceof mongoose.Error.ValidationError) {
    const [first] = Object.values(error.errors);
    return first.name === "CastError" ? invalidValue(first.path) : first.message;
  }
  if (error instanceof mongoose.Error.CastError) return invalidValue(error.path);
  // Email is the only unique field.
  if (error.code === 11000) return "Bu email artıq istifadə olunur";
  if (error instanceof multer.MulterError) {
    return error.code === "LIMIT_FILE_SIZE"
      ? "Şəkil 2 MB-dan böyük olmamalıdır"
      : "Yalnız şəkil faylı qəbul olunur";
  }
  // Broken JSON or a body that is too large, reported by express.json().
  if (error.status && error.status >= 400 && error.status < 500) {
    return "Sorğu formatı yanlışdır";
  }
  return null;
};

// Every error leaves the API as { message }. Express needs all four arguments.
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const message = getRequestError(error);
  if (message) return res.status(error.status || 400).json({ message });

  console.error(`${describeRequest(req)} failed:`, error);
  res.status(500).json({ message: "Server xətası" });
};
