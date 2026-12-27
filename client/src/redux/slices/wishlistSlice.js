// RTK Query
import { createSlice } from "@reduxjs/toolkit";

// Slices
import { logout, setCredentials } from "./authSlice";

const GUEST_KEY = "wishlist";

const readUser = () => JSON.parse(localStorage.getItem("userInfo"));

const getKey = (user) => (user ? `wishlist_${user._id}` : GUEST_KEY);

const readItems = (key) => JSON.parse(localStorage.getItem(key)) || [];

const saveItems = (items) =>
  localStorage.setItem(getKey(readUser()), JSON.stringify(items));

// A signed-in user also takes over what was saved as a guest.
const loadItems = (user) => {
  const items = readItems(getKey(user));
  if (!user) return items;

  readItems(GUEST_KEY).forEach((guestItem) => {
    if (!items.some((item) => item._id === guestItem._id)) items.push(guestItem);
  });
  localStorage.setItem(getKey(user), JSON.stringify(items));
  localStorage.removeItem(GUEST_KEY);
  return items;
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    items: loadItems(readUser()),
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const existingIndex = state.items.findIndex(
        (item) => item._id === action.payload._id,
      );

      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push(action.payload);
      }
      saveItems(state.items);
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((item) => item._id !== action.payload);
      saveItems(state.items);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(setCredentials, (state, action) => {
        state.items = loadItems(action.payload.user);
      })
      // The saved list stays in localStorage for the user's next login.
      .addCase(logout, (state) => {
        state.items = [];
      });
  },
});

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
