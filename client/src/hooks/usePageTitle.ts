// Hooks
import { useEffect } from "react";

// Without a title the page gets the same one as index.html.
export const usePageTitle = (title?: string) => {
  useEffect(() => {
    document.title = title
      ? `${title} | Nijatech`
      : "Nijatech – kompüter texnikası və aksesuarları";
  }, [title]);
};
