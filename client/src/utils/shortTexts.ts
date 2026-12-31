// The home page, the wishlist and the cart page have less room for texts than the
// lists and the product page.

// Leaves out the colour of the MacBook.
export const getShortTitle = (title: string) => title.replace(/ Midnight$/, "");

// The first sentence. The dot of "1.23 kq" doesn't end one.
export const getShortDescription = (description: string) =>
  description.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? description;
