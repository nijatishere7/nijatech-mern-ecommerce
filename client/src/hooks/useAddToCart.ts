// Redux
import { useStore } from "react-redux";
import type { RootState } from "@/redux/store";
import { addToCart } from "@/redux/slices/cartSlice";

// Toast
import toast from "react-hot-toast";

// Utils
import { getMaxQuantity, toCartItem } from "@/utils";

// Types
import type { Product } from "@/types";

// Returns a function that adds a product if the limit allows it, tells the
// shopper what happened, and returns whether it was added.
export const useAddToCart = () => {
  const store = useStore<RootState>();

  return (
    product: Product,
    { quantity = 1, message = `${product.title} səbətə əlavə edildi!` } = {},
  ) => {
    const inCart =
      store.getState().cart.items.find((item) => item._id === product._id)
        ?.quantity ?? 0;
    const max = getMaxQuantity(product);

    if (inCart + quantity > max) {
      toast.error(
        max === 0
          ? "Bu məhsul stokda yoxdur"
          : `Bu məhsuldan səbətdə ən çoxu ${max} ədəd ola bilər`,
      );
      return false;
    }

    store.dispatch(addToCart(toCartItem(product, quantity)));
    toast.success(message, {
      style: {
        borderRadius: "6px",
        background: "#15803d",
        color: "#fff",
        padding: "12px",
      },
      iconTheme: {
        primary: "#3b82f6",
        secondary: "#fff",
      },
    });
    return true;
  };
};
