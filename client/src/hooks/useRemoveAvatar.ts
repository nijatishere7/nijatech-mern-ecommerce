// Redux
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/slices/authSlice";
import { useRemoveAvatarMutation } from "@/redux/services/userApi";

// Toast
import toast from "react-hot-toast";

// Utils
import { getErrorMessage } from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Returns a function that asks first, removes the profile picture, tells the
// user what happened, and returns whether it was removed.
export const useRemoveAvatar = () => {
  const dispatch = useDispatch();
  const [sendRemoval, { isLoading: isRemoving }] = useRemoveAvatarMutation();

  const removeAvatar = async () => {
    const isConfirmed = await confirmAction({
      title: "Profil şəkli silinsin?",
      text: "Yerində adınızın baş hərfi görünəcək.",
      confirmText: "Bəli, sil",
      isDanger: true,
    });
    if (!isConfirmed) return false;

    try {
      dispatch(setUser(await sendRemoval().unwrap()));
      toast.success("Profil şəkli silindi");
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error) || "Şəkil silinərkən xəta baş verdi");
      return false;
    }
  };

  return { removeAvatar, isRemoving };
};
