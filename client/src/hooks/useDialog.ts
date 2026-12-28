// Hooks
import { useEffect, useRef, type KeyboardEvent } from "react";

const CONTROLS = "a[href], button, input, select, textarea";

// Props for a window that covers the page: it takes the focus and keeps it
// until it closes, closes with Escape, and stops the page behind it from
// scrolling.
export const useDialog = (isOpen: boolean, onClose: () => void) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    ref.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key !== "Tab") return;

    const controls = [
      ...ref.current!.querySelectorAll<HTMLButtonElement>(CONTROLS),
    ].filter((control) => !control.disabled);
    const [first, last] = [controls[0], controls.at(-1)];
    const { activeElement } = document;
    const isAtStart = activeElement === first || activeElement === ref.current;

    if (e.shiftKey ? isAtStart : activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  };

  return {
    ref,
    role: "dialog",
    "aria-modal": true,
    tabIndex: -1,
    onKeyDown,
  } as const;
};
