// Hooks
import { useEffect, useRef, useState } from "react";

// Types
import type { ListFilters } from "@/types";

const TYPING_PAUSE = 300;

// Filters of a list that the server searches and splits into pages.
export const useListFilters = (initialSearch = "") => {
  const [searchText, setSearchText] = useState(initialSearch);
  const [filters, setFilters] = useState<ListFilters>({
    search: initialSearch || undefined,
    page: 1,
  });
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const setPage = (page: number) => setFilters((current) => ({ ...current, page }));

  // Another filter gives another list, so it starts from the first page.
  const setFilter = (name: Exclude<keyof ListFilters, "page">, value: string) =>
    setFilters((current) => ({
      ...current,
      [name]: value || undefined,
      page: 1,
    }));

  // Waits until typing stops, so not every letter is a request.
  const setSearch = (text: string) => {
    setSearchText(text);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () => setFilter("search", text),
      TYPING_PAUSE,
    );
  };

  const hasFilters = Object.entries(filters).some(
    ([name, value]) => name !== "page" && value,
  );

  const reset = () => {
    clearTimeout(typingTimer.current);
    setSearchText("");
    // The order hides no rows, so it stays.
    setFilters(({ sort }) => ({ sort, page: 1 }));
  };

  return {
    filters,
    searchText,
    hasFilters,
    setFilter,
    setSearch,
    setPage,
    reset,
  };
};
