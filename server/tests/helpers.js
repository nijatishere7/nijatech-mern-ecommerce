import jwt from "jsonwebtoken";
import request from "supertest";

import { createApp } from "../createApp.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";

export const PASSWORD = "correct-password";

let lastIp = 0;

// Each call comes from a new visitor address, so rate limits don't add up
// across tests. Pass an ip to act as one visitor.
export const api = (ip = `10.0.${++lastIp >> 8}.${lastIp & 255}`) =>
  request.agent(createApp()).set("CF-Connecting-IP", ip);

export const sessionOf = (user) => ({
  Cookie: `session=${jwt.sign({ id: user._id }, process.env.JWT_SECRET)}`,
});

// The session cookie of an answer, with its attributes, or undefined.
export const sessionCookie = (res) =>
  res.headers["set-cookie"]?.find((cookie) => cookie.startsWith("session="));

let counter = 0;

export const createUser = (overrides = {}) =>
  User.create({
    name: "Test User",
    email: `user${++counter}@example.com`,
    password: PASSWORD,
    ...overrides,
  });

export const createAdmin = () => createUser({ role: "admin" });

export const productData = (overrides = {}) => ({
  title: "Test Laptop",
  price: 1000,
  description: "A laptop",
  rating: 4.5,
  images: ["/images/laptop.png"],
  brand: "Acer",
  category: "Laptops",
  ...overrides,
});

export const createProduct = (overrides) => Product.create(productData(overrides));

export const createOrder = (user, overrides = {}) =>
  Order.create({
    user: user._id,
    orderItems: [
      {
        name: "Test Laptop",
        qty: 1,
        image: "/images/laptop.png",
        price: 1000,
        product: "64b000000000000000000001",
      },
    ],
    totalPrice: 1000,
    address: "Baku",
    phone: "+994500000000",
    ...overrides,
  });
