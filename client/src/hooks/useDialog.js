// Hooks
import { useEffect, useRef } from "react";

const CONTROLS = "a[href], button, input, select, textarea";

// Props for a window that covers the page: it takes the focus and keeps it
// until it closes, closes with Escape, and stops the page behind it from
// scrolling.
export const useDialog = (isOpen, onClose) => {
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const opener = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    ref.current?.focus({ preventScroll: true });

    return () => {
      document.body.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") onClose();
    if (e.key !== "Tab") return;

    const controls = [...ref.current.querySelectorAll(CONTROLS)].filter(
      (control) => !control.disabled,
    );
    const [first, last] = [controls[0], controls.at(-1)];
    const isAtStart = [first, ref.current].includes(document.activeElement);

    if (e.shiftKey ? isAtStart : document.activeElement === last) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  };

  return { ref, role: "dialog", "aria-modal": true, tabIndex: -1, onKeyDown };
};
