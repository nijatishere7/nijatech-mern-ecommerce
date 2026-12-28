# Nijatech Operations

Local setup, environment variables, data and deployment. For the project overview, see the [README](../README.md); for how it works inside, see [ARCHITECTURE.md](ARCHITECTURE.md).

## Local setup

Requires Node.js 22.18+ (the server is TypeScript that Node runs directly), a MongoDB database (Atlas, or a local **replica set**, because orders use transactions) and a Cloudinary account.

Server:

```powershell
cd server; npm install; copy .env.example .env   # then fill in .env
npm run dev      # nodemon, http://localhost:5000
npm start        # plain node, as in production
```

Client (in a second terminal):

```powershell
cd client; npm install; copy .env.example .env   # where the dev server forwards /api
npm run dev      # http://localhost:5173
```

## Environment variables

### Server (`server/.env`)

| Variable | Used for |
|---|---|
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs login tokens; use a long random string |
| `FRONTEND_URL` | The site's address: base of password-reset links, the only `Origin` that may change data, and HTTPS-only cookies when it starts with `https`, e.g. `http://localhost:5173` (default `https://nijatech.vercel.app`) |
| `API_PROXY_SECRET` | Production only: the same long random string as on Vercel, see [below](#api-proxy-secret) |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address + [app password](https://myaccount.google.com/apppasswords) for reset emails |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Avatar uploads (folder `nijatech_uploads`) |

### Client (`client/.env`)

| Variable | Used for |
|---|---|
| `VITE_API_URL` | Development only: the API that `npm run dev` forwards `/api` to (default `http://localhost:5000`) |

The API refuses to start without `MONGO_URI` and `JWT_SECRET`, and names what is missing. Without the email or Cloudinary settings it starts with a warning.

`.env` files are git-ignored; only the `.env.example` files are committed.

## Checks

```powershell
cd server; npm run typecheck  # TypeScript; Node itself doesn't check types
cd server; npm test        # API tests against an in-memory MongoDB
cd client; npm run typecheck  # TypeScript; Vite doesn't check types either
cd client; npm test        # cart, session, wishlist and admin-guard tests
cd client; npm run build   # must pass; Vercel runs the same build
cd client; npm run lint    # ESLint; must report nothing
```

- `npm run test:watch` reruns tests while you edit.
- Tests never read `.env`, never touch the real database and never send email.
- The first server run downloads a MongoDB binary (about 780 MB on Windows) and caches it in `~/.cache/mongodb-binaries`.
- GitHub Actions (`.github/workflows/ci.yml`) runs both test suites, both type checks, the client lint and the client build on every pull request and every push to `main`. It does not block a deploy by itself.

## Data

### Sample catalog

```powershell
cd server; node seeder.ts
```

> **Warning:** `seeder.ts` **deletes all products** and then inserts the catalog from `server/products.ts`. Orders and users are not touched. For a database that is not on this computer (Atlas) it stops and shows the host; add `--confirm-wipe` only if you really want to replace that catalog.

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
- Start: `node app.js` (it starts `app.ts`, so Node must be 22.18 or newer), so that Render's stop signal reaches the server directly.
- Health check path: `/api/health`. Render then sends visitors to a new version only once it answers `200`.
- Env: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL=https://nijatech.vercel.app`, `API_PROXY_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `CLOUDINARY_*`.
- Free tier sleeps after ~15 min idle; the first request then takes ~30 s.

### Health, logs and restarts

- `GET /api/health` answers `200` while the database is connected and `503` while it is not. It needs no login, so an uptime monitor can call it.
- The log has one line per request, for example `GET /api/products 200 12ms`. It leaves out search text, password-reset tokens, visitor addresses and health checks. An unexpected error also names its request: `POST /api/orders failed: …`.
- On `SIGTERM` (a deploy or restart) the server takes no new requests, finishes the open ones and closes the database connection. It stops after 10 seconds at the latest.
- Cloudflare, in front of Render, already compresses the answers, so the API doesn't. A host without it needs the `compression` package.

### Client (Vercel)

- Root directory: `client`, framework preset **Vite**.
- `client/vercel.json` sets `installCommand: npm ci` and an SPA rewrite so deep links such as `/product/:id` load `index.html`.
- `client/vercel.json` also forwards `/api` to the API, so **if the API moves, change the address there**.
- `client/vercel.json` also sets the security headers. New third-party scripts or services must be added to its `Content-Security-Policy`, or the browser blocks them.
- Env: `API_PROXY_SECRET` only. Never give it a `VITE_` prefix, because those values end up in the public page code. `VITE_API_URL` is no longer used here.
- Every push to `main` deploys to production.

### API proxy secret

Proves to the API that a request came through the site, so the limits against abuse count each visitor separately.

1. Create a value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
2. Save it as `API_PROXY_SECRET` on Render (API) and on Vercel (site, Production environment).
3. Redeploy both.

If it is missing or different on one side, everything still works, but all visitors share the limits: 20 failed logins from anyone block the login for everyone for 15 minutes.

### Database (MongoDB Atlas)

- Database user with read/write on the app database only.
- Network access must allow Render's outbound IPs (or `0.0.0.0/0` on the free tier).

## Secrets

- Never commit `.env`; `.gitignore` blocks `.env` and `.env.*` everywhere.
- If a secret leaks: rotate it first (Atlas user password, Gmail app password, `JWT_SECRET`), then update it on Render. A new `JWT_SECRET` signs everyone out.
