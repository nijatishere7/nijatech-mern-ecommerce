// Keep in sync with server/controllers/order.controller.js.
export const FREE_SHIPPING_OVER = 500;
export const SHIPPING_FEE = 10;

// Keep in sync with server/schemas/order.schema.js.
export const MAX_QUANTITY = 10;

export const DELIVERY_TIME = "Bakıda 24 saat, regionlara 2–3 iş günü";

const roundPrice = (amount) => Math.round(amount * 100) / 100;

// The most a shopper can order. Without a stock number only the limit counts.
export const getMaxQuantity = ({ stock }) =>
  Math.min(stock ?? MAX_QUANTITY, MAX_QUANTITY);

export const toCartItem = (product, quantity = 1) => ({
  _id: product._id,
  title: product.title,
  price: product.discountedPrice || product.price,
  image: product.images?.[0],
  category: product.category,
  brand: product.brand,
  quantity,
});

export const getCartTotals = (items) => {
  const subtotal = roundPrice(
    items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  );
  const isFree = items.length === 0 || subtotal > FREE_SHIPPING_OVER;
  const shipping = isFree ? 0 : SHIPPING_FEE;

  return { subtotal, shipping, total: roundPrice(subtotal + shipping) };
};
