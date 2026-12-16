# Nijatech

Full-stack MERN e-commerce store for laptops, monitors and PC accessories, with a role-based admin dashboard.

**[Live demo](https://nijatech.vercel.app)** · **[API](https://nijatech.onrender.com/api/products)** · **[Architecture](docs/ARCHITECTURE.md)** · **[Operations](docs/OPERATIONS.md)**

![Nijatech product catalog](docs/screenshots/products.png)

## Project Overview

**Nijatech** is a technology store where shoppers browse a catalog of 27 products, filter by category and specs, and place orders after signing in. Admins manage the catalog, orders and users from a separate dashboard with sales charts.

This project was designed and developed end-to-end, including the frontend architecture, the REST API, the database models, JWT authentication, the password-reset email flow and deployment.

> The storefront UI is in Azerbaijani. The API runs on Render's free tier, so the first request after idle can take ~30 s.

## Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS v4
- Redux Toolkit + RTK Query
- React Router 7
- Recharts, Swiper

### Backend
- Node.js
- Express 5
- MongoDB
- Mongoose
- JWT Authentication
- Bcrypt
- Cloudinary + Multer (avatar uploads)
- Nodemailer (password-reset email)

### Hosting
- Vercel (client) · Render (API) · MongoDB Atlas

## How It Works

1. Shoppers browse and search products without an account; cart and wishlist are saved in the browser.
2. Checkout requires sign-in: the API issues a JWT, and the order is stored with the shipping address and phone.
3. Admins (`role: "admin"`) see every order in `/admin`, move it through `processing → shipped → delivered`, and manage products and users.

Details: [auth flow, order lifecycle and admin workflows](docs/ARCHITECTURE.md).

## Platform Features

### Shopping
- Catalog with category filters, search and sorting
- Product pages with specs (CPU, RAM, screen, storage, VRAM, weight)
- Cart (per user) and wishlist, saved in the browser
- Checkout with address and phone; order success page
- Order history and cancellation until an order is delivered

### Accounts & Security
- Register and login with JWT (30-day token), passwords hashed with bcrypt
- Profile edit; a password change requires the current password
- Avatar upload to Cloudinary
- Forgot password by email: SHA-256-hashed reset token, valid for 1 hour
- Route guards on the API (`protect`, `isAdmin`) and the client (`/admin` is admin-only)

### Admin Dashboard
- Revenue, order and user stats with charts
- Product create, edit and delete (specs, prices, discounts, image URLs)
- Order list, details and status updates
- User list, admin/user role toggle, delete users (admins are protected)

## Main Pages

### Store
- `/` — Home with offers and categories
- `/products` — Catalog with filters
- `/product/:id` — Product details
- `/brands`, `/faq`, `/warranty`, `/delivery-payment` — Info pages

### Account
- `/auth` — Login / sign up
- `/forgot-password`, `/reset-password/:token` — Password recovery
- `/profile` — Profile, avatar, password, order history
- `/cart`, `/wishlist`, `/checkout`, `/order-success`

### Admin
- `/admin` — Dashboard
- `/admin/products`, `/admin/orders`, `/admin/users`
- `/admin/settings`, `/admin/notifications`, `/admin/help-center`

## Quick Start

Requires **Node.js 20+**, a MongoDB database and a Cloudinary account.

```powershell
# Backend
cd server
npm install
copy .env.example .env   # fill in your values
node seeder.js           # optional: load the sample catalog
npm run dev              # http://localhost:5000

# Frontend
cd ../client
npm install
copy .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm run dev              # http://localhost:5173
```

Environment variables, deployment (Vercel, Render, Atlas, Gmail SMTP) and admin setup: see [docs/OPERATIONS.md](docs/OPERATIONS.md).

## Author

**Nicat Allahverdiyev** — Full-stack developer (MERN, TypeScript) · [GitHub](https://github.com/nijatishere7)
