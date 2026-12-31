// The home page has less room for texts than the lists and the product page.

// Leaves out the memory and colour of a MacBook and the model code of an HP.
export const getShortTitle = (title: string) =>
  title.replace(/( \d+\/\d+)? Midnight$|-fm\d+\w*$/, "");

// The first sentence. The dot of "1.23 kq" doesn't end one.
export const getShortDescription = (description: string) =>
  description.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? description;
