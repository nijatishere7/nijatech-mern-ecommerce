# Nijatech: MERN Tech E-Commerce

Full-stack e-commerce store for laptops, monitors and PC accessories, with a role-based admin dashboard.

**[Live demo](https://nijatech.vercel.app)** · **[API](https://nijatech.onrender.com/api/products)**

![Nijatech product catalog](docs/screenshots/products.png)

> The storefront UI is in Azerbaijani. The API is hosted on Render's free tier, so the first request after idle can take ~30 s.

## Features

**Shop**
- Product catalog with category filters, search and sorting
- Product pages with specs (CPU, RAM, screen, storage, VRAM)
- Cart, wishlist, checkout and order success page
- Order history; cancel an order before it is delivered

**Accounts**
- Register / login with JWT, passwords hashed with bcrypt
- Profile edit with avatar upload (Cloudinary)
- Forgot / reset password by email (Nodemailer, expiring token)
- Delete account

**Admin dashboard** (`admin` role only)
- Sales and order stats with charts (Recharts)
- Product CRUD with image upload
- Order list and status updates
- User list, role changes, user delete

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Redux Toolkit, React Router, Axios, Swiper, Recharts |
| Backend | Node.js, Express 5, MongoDB, Mongoose |
| Auth | JWT, bcryptjs, role middleware (`protect`, `isAdmin`) |
| Files & email | Cloudinary + Multer, Nodemailer |
| Hosting | Vercel (client), Render (API), MongoDB Atlas |

## Project structure

```
client/                 React + Vite app
  src/api/              Axios instance
  src/redux/            store, slices, services
  src/pages/public/     shop, cart, checkout, profile, auth pages
  src/pages/admin/      dashboard, products, orders, users
  src/components/       layouts and shared UI
server/                 Express API (MVC)
  config/               MongoDB + Cloudinary setup
  models/               User, Product, Order
  controllers/          route logic
  routes/               /api/auth, /users, /products, /orders
  middlewares/          JWT + admin guards
  seeder.js             loads sample products
```

## API

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Public |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password/:token` | Public |
| GET / PUT / DELETE | `/api/auth/profile` | User |
| PUT | `/api/auth/profile/avatar` | User |
| GET | `/api/products`, `/api/products/:id`, `/api/products/category-counts` | Public |
| POST / PUT / DELETE | `/api/products`, `/api/products/:id` | Admin |
| POST | `/api/orders` | User |
| GET | `/api/orders/myorders` | User |
| DELETE | `/api/orders/:id` | User (cancel) |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id` | Admin (status) |
| GET | `/api/users` | Admin |
| PUT / DELETE | `/api/users/:id` | Admin |

## Run locally

Needs Node.js 20+, a MongoDB database and a Cloudinary account.

```bash
git clone https://github.com/nijatishere7/mern-ecommerce-nijatech.git
cd mern-ecommerce-nijatech

# API
cd server
cp .env.example .env      # fill in your values
npm install
node seeder.js            # optional: load sample products
npm run dev               # http://localhost:5000

# Client (new terminal)
cd client
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev               # http://localhost:5173
```

Set `FRONTEND_URL=http://localhost:5173` in `server/.env`: it is the CORS origin and the base of password-reset links.
Without `.env` files, the client uses the deployed API and the server allows only the Vercel site.

Environment variables: [`server/.env.example`](server/.env.example), [`client/.env.example`](client/.env.example).

## Author

**Nicat Allahverdiyev**: full-stack developer (MERN, TypeScript) · [GitHub](https://github.com/nijatishere7)
