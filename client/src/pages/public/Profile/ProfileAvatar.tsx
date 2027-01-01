// Hooks
import { useEffect, useRef, useState, type ChangeEvent } from "react";

// Icons
import { Camera, Trash2 } from "lucide-react";

// Redux
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/slices/authSlice";
import { useRemoveAvatarMutation } from "@/redux/services/userApi";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Utils
import { getErrorMessage } from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Types
import type { User } from "@/types";

const CHOICE =
  "min-h-11 lg:min-h-10 px-2.5 lg:px-4 flex items-center gap-2 rounded-xl text-sm font-medium whitespace-nowrap hover:bg-page transition-colors";

const CameraBadge = () => (
  <span className="absolute z-10 -right-0.5 -bottom-0.5 lg:right-0 lg:bottom-0 size-7 lg:size-8 flex items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-sm group-hover:scale-110 group-has-focus-visible:ring-2 group-has-focus-visible:ring-primary transition-transform">
    <Camera className="size-3.5 lg:size-4" />
  </span>
);

// Without a picture, a click opens the file window. With one, it opens a menu
// to change or remove it.
export const ProfileAvatar = ({ user }: { user: User }) => {
  const dispatch = useDispatch();

  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [removeAvatar, { isLoading: isRemoving }] = useRemoveAvatarMutation();
  const isBusy = uploading || isRemoving;

  useEffect(() => {
    if (!isMenuOpen) return;

    const close = (e: Event) => {
      if (!menuRef.current?.contains(e.target as Node)) setIsMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, [isMenuOpen]);

  // The choices disappear, so the focus goes back to the button.
  const closeMenu = () => {
    setIsMenuOpen(false);
    buttonRef.current?.focus();
  };

  const handleChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ""; // or choosing the same file again does nothing

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const { data } = await API.put<User>("/auth/profile/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      dispatch(setUser(data));
      toast.success("Profil şəkli yeniləndi!");
    } catch (error) {
      toast.error(
        getErrorMessage(error) || "Şəkil yüklənərkən xəta baş verdi",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    closeMenu();
    const isConfirmed = await confirmAction({
      title: "Profil şəkli silinsin?",
      text: "Yerində adınızın baş hərfi görünəcək.",
      confirmText: "Bəli, sil",
      isDanger: true,
    });
    if (!isConfirmed) return;

    try {
      dispatch(setUser(await removeAvatar().unwrap()));
      toast.success("Profil şəkli silindi");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Şəkil silinərkən xəta baş verdi");
    }
  };

  return (
    <div
      ref={menuRef}
      onKeyDown={(e) => e.key === "Escape" && isMenuOpen && closeMenu()}
      className="relative shrink-0"
    >
      <div className="portrait relative group size-19 lg:size-28 rounded-full flex items-center justify-center">
        {user.avatar ? (
          <button
            ref={buttonRef}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            disabled={isBusy}
            aria-expanded={isMenuOpen}
            className="size-full rounded-full outline-none"
          >
            <img
              src={user.avatar}
              alt="Profil şəkli"
              className="w-full h-full rounded-full object-cover"
            />
            <span className="absolute inset-0 rounded-full group-hover:bg-primary/15 transition-colors" />
            <CameraBadge />
          </button>
        ) : (
          <>
            <span className="text-3xl lg:text-5xl font-medium">
              {user.name?.charAt(0)}
            </span>
            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 rounded-full group-hover:bg-primary/15 transition-colors cursor-pointer"
            >
              <CameraBadge />
              <span className="sr-only">Profil şəklini dəyiş</span>
            </label>
          </>
        )}

        <input
          ref={inputRef}
          id="avatar-upload"
          type="file"
          // With a picture, the menu opens it.
          className={user.avatar ? "hidden" : "sr-only"}
          disabled={isBusy}
          onChange={handleChange}
          accept="image/*"
        />

        {isBusy && (
          <div className="absolute inset-0 rounded-full flex items-center justify-center bg-white/60">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {/* On phones it is as wide as the card below it. On large screens it is a
          row, which fits above the tabs. */}
      {user.avatar && (
        <div
          hidden={!isMenuOpen}
          className={`absolute z-20 left-0 top-full mt-2 w-37 lg:w-max p-1.5 lg:p-1 flex flex-col lg:flex-row bg-white rounded-2xl shadow-md origin-top-left transition-[opacity,scale,translate,display] transition-discrete duration-150 ease-out starting:opacity-0 starting:scale-95 starting:-translate-y-1 ${
            isMenuOpen ? "" : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
          }`}
        >
          <button
            onClick={() => {
              closeMenu();
              inputRef.current?.click();
            }}
            className={CHOICE}
          >
            <Camera size={18} /> Şəkli dəyiş
          </button>
          <button onClick={handleRemove} className={`${CHOICE} text-red-700`}>
            <Trash2 size={18} /> Şəkli sil
          </button>
        </div>
      )}
    </div>
  );
};
