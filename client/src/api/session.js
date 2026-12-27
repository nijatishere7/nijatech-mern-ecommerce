// Redux
import { logout } from "@/redux/slices/authSlice";

// Toast
import toast from "react-hot-toast";

export const getToken = () =>
  JSON.parse(localStorage.getItem("userInfo"))?.token;

// Call after a 401: the sign-in has expired, the password was changed or the
// account is gone. A 401 for a token that was replaced meanwhile is ignored.
export const endSession = (sentToken, { getState, dispatch }) => {
  if (!getState().auth.isAuthenticated || sentToken !== getToken()) return;

  dispatch(logout());
  // Wait for the page's own error message, and replace it.
  setTimeout(() => {
    toast.remove();
    toast.error("Sessiyanız bitib. Yenidən daxil olun.");
  });
};
