// RTK Query
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Types
import type { User } from "@/types";

// Logins from before the cookie kept their token here. They no longer work.
if (localStorage.getItem("token")) {
  localStorage.removeItem("token");
  localStorage.removeItem("userInfo");
}

const savedUser: User | null = JSON.parse(
  localStorage.getItem("userInfo") ?? "null",
);

export type AuthState = { user: User | null; isAuthenticated: boolean };

const initialState: AuthState = {
  user: savedUser,
  isAuthenticated: !!savedUser,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User }>) => {
      state.user = action.payload.user;
      state.isAuthenticated = true;

      localStorage.setItem("userInfo", JSON.stringify(action.payload.user));
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;

      localStorage.removeItem("userInfo");
      localStorage.removeItem("cart");
    },
    setUser: (
      state,
      action: PayloadAction<Partial<User> & Pick<User, "_id">>,
    ) => {
      // A slow answer must not sign someone back in after logout.
      if (!state.user || state.user._id !== action.payload._id) return;

      const updatedUser = { ...state.user, ...action.payload };
      state.user = updatedUser;
      state.isAuthenticated = true;
      localStorage.setItem("userInfo", JSON.stringify(updatedUser));
    },
  },
});

export const { setCredentials, logout, setUser } = authSlice.actions;
export default authSlice.reducer;
