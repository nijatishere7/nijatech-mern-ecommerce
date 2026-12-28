// RTK Query
import { configureStore, type Middleware } from "@reduxjs/toolkit";

// Services
import { baseApi } from "./services/baseApi";

// Slices
import authReducer, { logout } from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import wishlistReducer from "./slices/wishlistSlice";

// Nothing loaded for one user may stay in memory for the next.
const clearApiOnLogout: Middleware = (store) => (next) => (action) => {
  const result = next(action);
  if (logout.match(action)) store.dispatch(baseApi.util.resetApiState());
  return result;
};

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware, clearApiOnLogout),
});

export type RootState = ReturnType<typeof store.getState>;
