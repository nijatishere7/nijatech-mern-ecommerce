# Nijatech Operations

Local setup, environment variables, data and deployment. For the project overview, see the [README](../README.md); for how it works inside, see [ARCHITECTURE.md](ARCHITECTURE.md).

## Local setup

Requires Node.js 20+, a MongoDB database (Atlas, or a local **replica set**, because orders use transactions) and a Cloudinary account.

Server:

```powershell
cd server; npm install; copy .env.example .env   # then fill in .env
npm run dev      # nodemon, http://localhost:5000
npm start        # plain node, as in production
```

Client (in a second terminal):

```powershell
cd client; npm install; copy .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev      # http://localhost:5173
```

## Environment variables

### Server (`server/.env`)

| Variable | Used for |
|---|---|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs login tokens; use a long random string |
| `FRONTEND_URL` | CORS origin **and** base of password-reset links, e.g. `http://localhost:5173` (default `https://nijatech.vercel.app`) |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address + [app password](https://myaccount.google.com/apppasswords) for reset emails |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Avatar uploads (folder `nijatech_uploads`) |

### Client (`client/.env`)

| Variable | Used for |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `http://localhost:5000/api` (default `https://nijatech.onrender.com/api`) |

The API refuses to start without `MONGO_URI` and `JWT_SECRET`, and names what is missing. Without the email or Cloudinary settings it starts with a warning.

`.env` files are git-ignored; only the `.env.example` files are committed.

## Checks

```powershell
cd server; npm test        # API tests against an in-memory MongoDB
cd client; npm test        # cart, session, wishlist and admin-guard tests
cd client; npm run build   # must pass; Vercel runs the same build
cd client; npm run lint    # ESLint (not clean yet)
```

- `npm run test:watch` reruns tests while you edit.
- Tests never read `.env`, never touch the real database and never send email.
- The first server run downloads a MongoDB binary (about 780 MB on Windows) and caches it in `~/.cache/mongodb-binaries`.
- GitHub Actions (`.github/workflows/ci.yml`) runs both test suites and the client build on every pull request and every push to `main`. It does not block a deploy by itself.

## Data

### Sample catalog

```powershell
cd server; node seeder.js
```

> **Warning:** `seeder.js` **deletes all products** and then inserts the catalog from `server/products.js`. Orders and users are not touched. For a database that is not on this computer (Atlas) it stops and shows the host; add `--confirm-wipe` only if you really want to replace that catalog.

### First admin

New accounts are created as `user`. To create the first admin:

1. Register in the app.
2. In MongoDB (Atlas → Browse Collections → `users`), set that user's `role` to `"admin"`.
3. Sign in again; `/admin` is now available. Further admins can be promoted from **Admin → Users**.

## Production

### API (Render)

Recommended service settings:

- Root directory: `server`.
- Build: `npm ci`.
- Start: `npm start` (`node app.js`).
- Env: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL=https://nijatech.vercel.app`, `EMAIL_USER`, `EMAIL_PASS`, `CLOUDINARY_*`.
- Free tier sleeps after ~15 min idle; the first request then takes ~30 s.

### Client (Vercel)

- Root directory: `client`, framework preset **Vite**.
- `client/vercel.json` sets `installCommand: npm ci` and an SPA rewrite so deep links such as `/product/:id` load `index.html`.
- `client/vercel.json` also sets the security headers. Its `Content-Security-Policy` lists the API address, so **if the API moves, change it there too** or the browser blocks every request. New third-party scripts must be added there as well.
- Env: `VITE_API_URL=https://nijatech.onrender.com/api` only. Server secrets do not belong here.
- Every push to `main` deploys to production.

### Database (MongoDB Atlas)

- Database user with read/write on the app database only.
- Network access must allow Render's outbound IPs (or `0.0.0.0/0` on the free tier).

## Secrets

- Never commit `.env`; `.gitignore` blocks `.env` and `.env.*` everywhere.
- If a secret leaks: rotate it first (Atlas user password, Gmail app password, `JWT_SECRET`), then update it on Render. A new `JWT_SECRET` signs everyone out.
