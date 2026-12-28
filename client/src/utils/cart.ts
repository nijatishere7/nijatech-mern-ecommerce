// Types
import type { CartItem, Product } from "@/types";

// Keep in sync with server/controllers/order.controller.ts.
export const FREE_SHIPPING_OVER = 500;
export const SHIPPING_FEE = 10;

// Keep in sync with server/schemas/order.schema.ts.
export const MAX_QUANTITY = 10;

export const DELIVERY_TIME = "Bakıda 24 saat, regionlara 2–3 iş günü";

const roundPrice = (amount: number) => Math.round(amount * 100) / 100;

// The most a shopper can order. Without a stock number only the limit counts.
export const getMaxQuantity = ({ stock }: Pick<Product, "stock">) =>
  Math.min(stock ?? MAX_QUANTITY, MAX_QUANTITY);

export const toCartItem = (product: Product, quantity = 1): CartItem => ({
  _id: product._id,
  title: product.title,
  price: product.discountedPrice || product.price,
  image: product.images?.[0],
  category: product.category,
  brand: product.brand,
  quantity,
});

export const getCartTotals = (items: CartItem[]) => {
  const subtotal = roundPrice(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  );
  const isFree = items.length === 0 || subtotal > FREE_SHIPPING_OVER;
  const shipping = isFree ? 0 : SHIPPING_FEE;

  return { subtotal, shipping, total: roundPrice(subtotal + shipping) };
};
