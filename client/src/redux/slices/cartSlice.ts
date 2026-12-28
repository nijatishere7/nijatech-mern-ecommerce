// RTK Query
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Slices
import { logout } from "./authSlice";

// Utils
import { MAX_QUANTITY } from "@/utils";

// Types
import type { CartItem } from "@/types";

const GUEST_CART_KEY = "cart_guest";

const getCartKey = () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");
  return userInfo ? `cart_${userInfo._id}` : GUEST_CART_KEY;
};

const readCart = (key: string): CartItem[] =>
  JSON.parse(localStorage.getItem(key) ?? "null") || [];

type NewItem = Omit<CartItem, "quantity"> & { quantity?: number };

const addItem = (items: CartItem[], item: NewItem) => {
  const quantity = item.quantity ?? 1;
  const existingItem = items.find((other) => other._id === item._id);

  if (existingItem) {
    // The added item is newer, so its price wins.
    Object.assign(existingItem, item, {
      quantity: Math.min(existingItem.quantity + quantity, MAX_QUANTITY),
    });
  } else {
    items.push({ ...item, quantity });
  }
};

const initialState = {
  items: readCart(getCartKey()),
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // Runs right after login, and adds what the shopper picked as a guest.
    loadUserCart: (state) => {
      state.items = readCart(getCartKey());
      readCart(GUEST_CART_KEY).forEach((item) => addItem(state.items, item));

      localStorage.setItem(getCartKey(), JSON.stringify(state.items));
      localStorage.removeItem(GUEST_CART_KEY);
    },
    addToCart: (state, action: PayloadAction<NewItem>) => {
      addItem(state.items, action.payload);
      localStorage.setItem(getCartKey(), JSON.stringify(state.items));
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item._id !== action.payload);
      localStorage.setItem(getCartKey(), JSON.stringify(state.items));
    },
    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((item) => item._id === action.payload);
      if (item && item.quantity < MAX_QUANTITY) {
        item.quantity += 1;
      }
      localStorage.setItem(getCartKey(), JSON.stringify(state.items));
    },
    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((item) => item._id === action.payload);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
      localStorage.setItem(getCartKey(), JSON.stringify(state.items));
    },
    clearCart: (state) => {
      state.items = [];
      localStorage.removeItem(getCartKey());
    },
  },
  extraReducers: (builder) => {
    // The saved cart stays in localStorage for the user's next login.
    builder.addCase(logout, (state) => {
      state.items = [];
    });
  },
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  loadUserCart,
} = cartSlice.actions;
export default cartSlice.reducer;
