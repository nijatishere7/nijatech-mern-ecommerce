// Hooks
import { useEffect } from "react";

// React Router
import { useLocation } from "react-router";

export const ScrollToTop = () => {
  const { pathname, search, state } = useLocation();
  const keepScroll = state?.keepScroll;

  useEffect(() => {
    if (!keepScroll) window.scrollTo(0, 0);
  }, [pathname, search, keepScroll]);

  return null;
};
