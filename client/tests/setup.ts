import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// Node 25+ has its own localStorage global, which hides the jsdom one.
Object.defineProperty(globalThis, "localStorage", {
  value: (globalThis as unknown as { jsdom: { window: Window } }).jsdom.window
    .localStorage,
  configurable: true,
});

// jsdom has no matchMedia; SweetAlert dialogs need it.
window.matchMedia = () =>
  ({ matches: false, addEventListener() {} }) as Partial<MediaQueryList> as MediaQueryList;

beforeEach(() => {
  localStorage.clear();
  // The slices read localStorage when imported, so each test imports them fresh.
  vi.resetModules();
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.reject(new Error("Unexpected network call in a test"))),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
