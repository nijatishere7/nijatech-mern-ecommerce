// Packages
import multer from "multer";

// Middlewares
import { describeRequest } from "./log.middleware.js";

export const notFound = (req, res) => {
  res.status(404).json({ message: "Səhifə tapılmadı" });
};

const invalidValue = (path) =>
  path === "_id" ? "ID formatı yanlışdır" : `${path} dəyəri yanlışdır`;

// Returns the message for errors caused by the request, or null.
const getRequestError = (error) => {
  if (error.name === "ValidationError") {
    const [first] = Object.values(error.errors);
    return first.name === "CastError" ? invalidValue(first.path) : first.message;
  }
  if (error.name === "CastError") return invalidValue(error.path);
  // Email is the only unique field.
  if (error.code === 11000) return "Bu email artıq istifadə olunur";
  if (error instanceof multer.MulterError) {
    return error.code === "LIMIT_FILE_SIZE"
      ? "Şəkil 2 MB-dan böyük olmamalıdır"
      : "Yalnız şəkil faylı qəbul olunur";
  }
  // Broken JSON or a body that is too large, reported by express.json().
  if (error.status >= 400 && error.status < 500) return "Sorğu formatı yanlışdır";
  return null;
};

// Every error leaves the API as { message }. Express needs all four arguments.
export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const message = getRequestError(error);
  if (message) return res.status(error.status || 400).json({ message });

  console.error(`${describeRequest(req)} failed:`, error);
  res.status(500).json({ message: "Server xətası" });
};
