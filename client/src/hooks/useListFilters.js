// Hooks
import { useEffect, useRef, useState } from "react";

const TYPING_PAUSE = 300;

// Filters of a list that the server searches and splits into pages.
export const useListFilters = (initialFilters = {}) => {
  const [filters, setFilters] = useState({ ...initialFilters, page: 1 });
  const typingTimer = useRef(null);

  useEffect(() => () => clearTimeout(typingTimer.current), []);

  const setPage = (page) => setFilters((current) => ({ ...current, page }));

  // Another filter gives another list, so it starts from the first page.
  const setFilter = (name, value) =>
    setFilters((current) => ({
      ...current,
      [name]: value || undefined,
      page: 1,
    }));

  // Waits until typing stops, so not every letter is a request.
  const setSearch = (text) => {
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(
      () => setFilter("search", text),
      TYPING_PAUSE,
    );
  };

  return { filters, setFilter, setSearch, setPage };
};
