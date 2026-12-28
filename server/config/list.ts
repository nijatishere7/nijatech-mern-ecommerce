// Finds the text itself, so characters like "." or "(" have no special meaning.
export const containsText = (text: string) =>
  new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

// A page past the end becomes the last one, for example after a deletion.
export const getPaging = (
  total: number,
  requestedPage: number,
  pageSize: number,
) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);

  return { total, page, pages, skip: (page - 1) * pageSize };
};

export type CountGroup = { _id: string; count: number };

// [{ _id: "a", count: 2 }] with the keys a and b becomes { a: 2, b: 0 }.
export const toCounts = (keys: readonly string[], groups: CountGroup[]) =>
  Object.fromEntries(
    keys.map((key) => [key, groups.find(({ _id }) => _id === key)?.count ?? 0]),
  );
