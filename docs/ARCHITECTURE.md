# Nijatech Architecture

How the client, API and database fit together, and how the main flows work. For the project overview, see the [README](../README.md); for setup and deployment, see [OPERATIONS.md](OPERATIONS.md).

## System

```mermaid
flowchart LR
  B[Browser<br/>React + Redux] -->|HTTPS, JWT in a cookie| V[Site<br/>Vercel]
  V -->|forwards /api| A[Express API<br/>Render]
  A --> M[(MongoDB Atlas)]
  A -->|avatar uploads| C[Cloudinary]
  A -->|reset emails| G[Gmail SMTP]
  V -->|serves static build| B
```

- **Client** (`client/`): Vite SPA. Server data goes through RTK Query (`src/redux/services`) and one Axios instance (`src/api/axios.ts`); both call `/api` on the site's own address (`src/api/config.ts`). Cart, wishlist and session live in Redux slices backed by `localStorage`. It is written in strict TypeScript, and `src/types.ts` describes the API's answers.
- **API** (`server/`): Express 5 in an MVC layout: `routes/` → `middlewares/` → `controllers/` → `models/`. `createApp.ts` builds the Express app; `app.ts` loads `.env`, connects to MongoDB and starts listening. It is written in strict TypeScript without a build step: Node removes the types itself, so only syntax that can simply be removed is allowed (no `enum`), and imports name the `.ts` file. `app.js` only starts `app.ts`. All routes sit under `/api`. CORS allows a single origin, `FRONTEND_URL`.
- **Database**: MongoDB via Mongoose, with three collections: `users`, `products`, `orders`.

## Data model

| Model | Key fields |
|---|---|
| `User` | `name`, `email` (unique), `password` (bcrypt), `role` (`user` / `admin`), `phone`, `address`, `avatar`, `resetPasswordToken`, `resetPasswordExpires` |
| `Product` | `title`, `brand`, `category`, `price`, `discountedPrice`, `discountPercentage`, `stock` (`null` = not tracked), `rating`, `images[]`, specs (`processor`, `ram`, `screen`, `memory`, `vram`, `weight`) |
| `Order` | `user` (ref), `orderItems[]` (`product` ref + `name`, `price`, `qty`, `image` snapshot, `fromStock`), `totalPrice`, `status`, `address`, `phone`, `isPaid`, `isDelivered`, `deliveredAt` |

Order items keep a **snapshot** of name, price and image, so past orders stay correct after a product is edited or deleted.

## Auth & JWT

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as API
  participant D as MongoDB
  U->>A: POST /api/auth/login {email, password}
  A->>D: find user by email
  A->>A: bcrypt.compare(password, hash)
  A-->>U: user profile + httpOnly cookie with a JWT (HS256, 7 days)
  U->>U: save userInfo in localStorage
  U->>A: GET /api/orders/myorders<br/>Cookie: session=<jwt>
  A->>A: protect: jwt.verify → load user (no password)
  A-->>U: 200 orders
```

- **Register** (`POST /api/auth/register`): rejects a duplicate email; the `pre("save")` hook hashes the password with bcrypt (10 salt rounds); the response sets the session cookie, so the user is signed in at once.
- **`protect`** reads the `session` cookie, verifies it with `JWT_SECRET` and attaches `req.user`. A missing, expired or bad token, or one from before the last password change, returns `401`.
- **`isAdmin`** runs after `protect` and returns `403` unless `req.user.role === "admin"`.
- **Client guard**: `AdminRouter` redirects anyone who is not signed in as an admin away from `/admin/*`. The API checks again, so hiding the UI is not the only protection.
- **Profile update** (`PUT /api/auth/profile`): changing the password requires `currentPassword`; the response sets a fresh cookie. A wrong current password returns `400`, because `401` always means the session has ended.
- **Ending sessions**: each user has a `tokenVersion`, which is also written into the token. Changing or resetting the password raises it, so every older token stops working. The browser that changed the password keeps working with the fresh cookie. Tokens and accounts from before this rule count as version 0.
- **Client session**: `api/session.ts` holds the rule for both request paths, `api/axios.ts` (page requests) and `redux/services/baseApi.ts` (cached queries). After a `401` it asks for the profile, and if that is refused too, it signs the user out with a message. The second question matters because the first `401` may answer a cookie that a password change has just replaced. Logout also clears the cached API data. The cart and wishlist are stored per user and come back at the next login; what a guest picked is added at login.

### Session cookie

- The token is only in the cookie, never in a response body, `localStorage` or a header, so a script injected into the page can't steal it. `config/session.ts` sets it: `HttpOnly`, `SameSite=Strict`, `Path=/api`, and `Secure` when `FRONTEND_URL` is HTTPS.
- Browsers block cookies between different sites, so the client always calls `/api` on the site's own address. Vercel (`client/vercel.json`) or, during development, Vite (`client/vite.config.ts`) forwards the request to the API.
- **Other sites** can't use a visitor's login: the browser doesn't send them the cookie, and `middlewares/origin.middleware.ts` refuses every change that names another `Origin`.
- **Logout** (`POST /api/auth/logout`) removes the cookie, because page scripts can't. If the request fails, the user stays signed in and is told so. The button is on the profile page; the exit button of the admin panel only leads back there and keeps the login.

### Password reset

1. `POST /api/auth/forgot-password {email}` always gives the same answer, so it doesn't reveal which emails have an account. For a known email it creates 32 random bytes and stores only their **SHA-256 hash** with a 1-hour expiry.
2. The user gets a Gmail SMTP email with `FRONTEND_URL/reset-password/<raw token>`.
3. `POST /api/auth/reset-password/:token {password}` hashes the token, finds a user with a matching, unexpired hash, sets the new password and clears the token.

A leaked database row cannot be used to reset a password, because only the hash is stored.

## Validation and errors

- **Requests:** `middlewares/validate.middleware.ts` checks auth and order bodies against the Zod schemas in `schemas/` and drops unknown fields. A handler typed with `BodyHandler<typeof schema>` gets the type of `req.body` from the same schema. New passwords need at least 6 characters.
- **Products:** the controller keeps only the known product fields; the rules (price above 0, rating 0–5, …) live in `models/product.model.ts`.
- **Errors:** every API error is JSON in the form `{ "message": "…" }`. Handlers don't catch errors themselves: `middlewares/error.middleware.ts` turns bad input into `400` and anything unexpected into a logged `500` without internal details.

## Abuse protection

Limits live in `middlewares/rateLimit.middleware.ts`; going over one returns `429`.

| Action | Limit |
|---|---|
| Failed logins | 10 per account and 20 per visitor address, per 15 minutes |
| Sign-up, reset request, reset attempt | 20 each per visitor address, per hour |
| Reset emails | 3 per email address, per hour |
| Profile and picture changes | 20 per user, per hour |

- The site forwards all API requests, so the API sees Vercel's address instead of the visitor's. Vercel adds the secret `API_PROXY_SECRET`; only with it does the API trust the visitor address in `X-Forwarded-For`. **Without the secret on both sides, all visitors share the limits per address.**
- For requests without the secret, the address comes from `CF-Connecting-IP`, which Cloudflare sets in front of Render. If the API moves to a host without Cloudflare, change `byIp`, because visitors could then fake that header.
- Counters are kept in memory: they reset on restart and are not shared between several API instances.
- Pictures: JPG, PNG, WebP, GIF, AVIF or HEIC up to 2 MB. Replacing an avatar, or removing it (`DELETE /api/auth/profile/avatar`), deletes the old one from Cloudinary.
- `helmet` sets the API's security headers; `client/vercel.json` sets the site's.

## Order lifecycle

```mermaid
stateDiagram-v2
  [*] --> processing: customer checks out
  processing --> shipped: admin
  shipped --> delivered: admin (sets isDelivered, deliveredAt)
  processing --> delivered: admin
  processing --> cancelled: admin
  processing --> cancelled: customer
  shipped --> cancelled: customer or admin
  delivered --> [*]
  cancelled --> [*]
```

| Step | Who | Endpoint | Rule |
|---|---|---|---|
| Place order | Signed-in user | `POST /api/orders` | Only product ids and quantities are trusted; the server sets name, image, price (`discountedPrice` or `price`), shipping (10 AZN, free over 500) and total. Empty cart, bad quantity or missing product → `400`; more than 10 of one product → `400`; real total above the one the customer confirmed, or not enough stock → `409`; status starts as `processing`. The checkout page sends a `checkoutKey`; a retry with the same key returns the stored order (`200`) instead of creating a second one |
| My orders | Signed-in user | `GET /api/orders/myorders` | Only the caller's orders, newest first |
| Cancel | Order's owner or admin | `DELETE /api/orders/:id` | Sets `cancelled` and keeps the order; a delivered order → `400`; another customer's order → `404` |
| Order list | Admin | `GET /api/orders/search` | One page of 20, newest first. Filters: `status`, `days`, `search` (order number or customer name), `page`. `counts` holds the number of orders per status, whatever the filter |
| Change status | Admin | `PUT /api/orders/:id {status}` | Only the steps in the diagram, otherwise `400`; `delivered` and `cancelled` are final. `delivered` also sets `isDelivered` + `deliveredAt` |

Payment is on delivery only (cash or card). Checkout shows online card payment as disabled ("Tezliklə") because there is no payment gateway; the order stores no payment method and `isPaid` stays `false`.

## Catalog and lists

- **Catalog page**: every filter is in the address (`category`, `brand` (repeatable), `discount=true`, `search`, `sort`, `page`), so links, the back button and a reload always show the same list. The page sends the same text to `GET /api/products/search`.
- **`GET /api/products/search`** returns `{ products, total, page, pages }` with 12 products per page. `search` looks in title, brand and category, also by the category's Azerbaijani name with or without its special letters ("siçan", "sican"); upper and lower case don't matter. `sort` is `newest` (default), `price-low`, `price-high` (both use the discounted price when there is one) or `rating`.
- **`GET /api/products/brands`** returns the brands of each category for the filter sidebar.
- The search endpoints ignore wrong values instead of refusing them, and a page past the end returns the last page.
- `GET /api/products` still returns the whole catalog for the home page, cart and wishlist.
- **Indexes**: orders `{ user, createdAt }` and `{ status, createdAt }`; products `{ category, brand }` with a case-insensitive collation, which queries must also use (`CATALOG_COLLATION`). Mongoose creates missing indexes when the server starts.

## Admin workflows

### Products
- **Create / edit** (`POST /api/products`, `PUT /api/products/:id`): the admin modal sends title, brand, category, prices, discount, rating, specs and a list of **image URLs**. The category must be one of `PRODUCT_CATEGORIES`. The discounted price must be below the price (`400` otherwise), and the server calculates the discount percentage.
- **Delete** (`DELETE /api/products/:id`): invalid ids return `400`. Past orders are unaffected thanks to the item snapshot.
- **Catalog counts**: `GET /api/products/category-counts` counts the products of each category for the home page and the admin product page.
- **Bulk load**: `node seeder.ts` replaces the whole product collection with `server/products.ts`.
- **Stock**: an empty stock number means the product is not tracked and has no limit. With a number, placing an order lowers it and cancelling puts it back, each in one database transaction with the order. `fromStock` on the order item records whether anything was taken. The admin window sends the stock only when it was changed, so sales made in the meantime are kept.

### Users
- `GET /api/users/search` returns one page of 20, newest first, with `role`, `search` (name or email) and `page` filters and the number of users per role.
- `PUT /api/users/:id {role}` sets the role to `user` or `admin`. Admins can't change their own role, so there is always at least one.
- `DELETE /api/users/:id` deletes a user; admin accounts cannot be deleted.
- **Account deletion** (by the customer or an admin) is refused with `400` while an order is `processing` or `shipped`. Otherwise the user and the profile picture are deleted, and finished orders stay without name, address and phone.

### Dashboard
`GET /api/admin/stats` returns the figures: revenue (sum of `totalPrice`) and number of orders, both without cancelled orders, users, products, sold out products, the same figures for the current month, and the sales of every month. Months follow the time zone of Baku.

### Notifications
`GET /api/admin/notifications` returns new orders and new accounts in one list, newest first, 10 per page. The admin header asks for the first page every 15 seconds. The header search uses the three search endpoints.

## Loading the site

- **Pages:** each page is its own file, listed in `client/src/routes/pages.ts`. `main.tsx` loads the file of the first page before it draws anything. A deploy removes the old files, so an open tab that misses one reloads itself once (`lazyPage`).
- **Pictures:** products and past orders store the path of a picture, so replace a file in `client/public/images` under the same name. Keep pictures at 900px or less; a test refuses files over 200 KB. Browsers keep them for a day.
- **Fonts:** Montserrat as WOFF2 in the six weights the site uses. The `latin` files cover Azerbaijani and English; the `other` files (Cyrillic and more) load only when a text needs them.
- **Caching:** files in `/assets` have a hash in their name, so browsers keep them for a year (`client/vercel.json`).

## Known limits / next steps

- No low-stock alerts.
- No payment provider; `isPaid` is never set.
- Product images are URLs, not uploads.
- Automated tests cover the API and client state, but not yet the pages or a full checkout.
