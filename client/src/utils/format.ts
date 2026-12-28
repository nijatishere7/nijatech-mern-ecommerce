// Many browsers have no Azerbaijani formats. German writes numbers and dates
// the same way: 1.500,5 and 28.12.2026, 14:30.
const LOCALE = "de-DE";

export const formatDateTime = (date: string) =>
  new Date(date).toLocaleString(LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  });

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString(LOCALE, { dateStyle: "medium" });

// What customers and admins see as the number of an order.
export const formatOrderCode = (id: string) =>
  `#${id.slice(-6).toUpperCase()}`;

// Whole amounts have no decimals, all others have two: 1.299 and 279,30.
export const formatPrice = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100;
  const minimumFractionDigits = Number.isInteger(rounded) ? 0 : 2;

  return rounded.toLocaleString(LOCALE, { minimumFractionDigits });
};
