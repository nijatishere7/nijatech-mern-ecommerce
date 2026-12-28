// checkEnv() stops the server without these two.
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      MONGO_URI: string;
      JWT_SECRET: string;
    }
  }
}

const REQUIRED = ["MONGO_URI", "JWT_SECRET"];
const OPTIONAL = [
  "EMAIL_USER",
  "EMAIL_PASS",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const missing = (names: string[]) => names.filter((name) => !process.env[name]);

// Stops the server when it can't work, instead of failing on the first request.
export const checkEnv = () => {
  const optional = missing(OPTIONAL);
  if (optional.length) {
    console.warn(
      `Missing settings, so emails or picture uploads will fail: ${optional.join(", ")}`,
    );
  }

  const required = missing(REQUIRED);
  if (required.length) {
    console.error(`Missing required settings: ${required.join(", ")}`);
    process.exit(1);
  }
};

// Used for CORS and for the links in reset emails.
export const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "https://nijatech.vercel.app").replace(/\/$/, "");
