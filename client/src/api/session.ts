// Redux
import type { Dispatch } from "@reduxjs/toolkit";
import { logout, type AuthState } from "@/redux/slices/authSlice";

// API
import { API_URL } from "./config";

// Toast
import toast from "react-hot-toast";

// Page scripts can't see the login cookie, so only the API can remove it.
// Returns false, and stays signed in, when that fails.
export const signOut = async (dispatch: Dispatch) => {
  const response = await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
  }).catch(() => null);

  if (!response?.ok) {
    toast.error("Çıxış alınmadı. Yenidən cəhd edin.");
    return false;
  }
  dispatch(logout());
  return true;
};

type Store = { getState: () => unknown; dispatch: Dispatch };

// Call after a 401. Asks the API again first, because the 401 may answer an
// older cookie that a password change replaced meanwhile.
export const endSession = async ({ getState, dispatch }: Store) => {
  const isSignedIn = () =>
    (getState() as { auth: AuthState }).auth.isAuthenticated;
  if (!isSignedIn()) return;

  const response = await fetch(`${API_URL}/auth/profile`).catch(() => null);
  if (response?.status !== 401 || !isSignedIn()) return;

  dispatch(logout());
  // Wait for the page's own error message, and replace it.
  setTimeout(() => {
    toast.remove();
    toast.error("Sessiyanız bitib. Yenidən daxil olun.");
  });
};
