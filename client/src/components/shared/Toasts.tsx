// Hooks
import { useEffect } from "react";

// Toast
import toast, {
  Toaster,
  useToasterStore,
  type ToastPosition,
} from "react-hot-toast";

const LIMIT = 2;

type ToastsProps = {
  position: ToastPosition;
  top: number; // the height of the header, so it stays usable
};

export const Toasts = ({ position, top }: ToastsProps) => {
  const { toasts } = useToasterStore();

  // The newest come first.
  useEffect(() => {
    toasts
      .filter(({ visible }) => visible)
      .slice(LIMIT)
      .forEach(({ id }) => toast.dismiss(id));
  }, [toasts]);

  return (
    <Toaster
      position={position}
      containerStyle={{ top }}
      toastOptions={{
        style: { borderRadius: "var(--radius-xl)", color: "var(--color-ink)" },
      }}
    />
  );
};
