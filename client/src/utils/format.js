// Many browsers have no Azerbaijani formats. German writes numbers and dates
// the same way: 1.500,5 and 28.12.2026, 14:30.
const LOCALE = "de-DE";

export const formatNumber = (number) => number.toLocaleString(LOCALE);

export const formatDateTime = (date) =>
  new Date(date).toLocaleString(LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  });
