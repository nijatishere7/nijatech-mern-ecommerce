// The site forwards /api to the API: vercel.json does it live, vite.config.ts
// during development. The login cookie works only on the site's own address.
export const API_URL = `${window.location.origin}/api`;
