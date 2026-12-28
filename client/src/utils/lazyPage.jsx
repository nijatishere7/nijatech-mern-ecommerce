// React
import { lazy, useState } from "react";

const RELOADED_KEY = "reloadedAt";

// A new version of the site removes the old files, so a tab that was open
// before it can't load a page. Reloading helps once, unless the file is broken.
const reloadOnce = () => {
  const last = Number(sessionStorage.getItem(RELOADED_KEY));
  if (Date.now() - last < 10_000) return false;

  sessionStorage.setItem(RELOADED_KEY, Date.now());
  window.location.reload();
  return true;
};

// Loads a page only when someone opens it.
export const lazyPage = (load, name) => {
  let Page;

  const preload = async () => {
    try {
      Page = (await load())[name];
      return { default: Page };
    } catch (error) {
      if (!reloadOnce()) throw error;
      // Keeps the screen as it is until the reload.
      return new Promise(() => {});
    }
  };
  const WaitingPage = lazy(preload);

  const LazyPage = () => {
    const [Current] = useState(() => Page ?? WaitingPage);
    return <Current />;
  };
  LazyPage.preload = preload;
  return LazyPage;
};
