// Set VITE_API_URL in client/.env for local dev; defaults to the deployed API.
export const API_URL =
  import.meta.env.VITE_API_URL || "https://nijatech.onrender.com/api";
