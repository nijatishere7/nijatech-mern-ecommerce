// Hooks
import { useState } from "react";

// Icons
import { Edit3, Mail, MapPin, Phone, User as UserIcon } from "lucide-react";

// Redux
import { setUser } from "@/redux/slices/authSlice";
import { useDispatch } from "react-redux";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Utils
import { getErrorMessage } from "@/utils";

// Components
import { EditProfileModal } from "./EditProfileModal";

// Types
import type { User } from "@/types";

export const ProfileInfo = ({ user }: { user: User }) => {
  const dispatch = useDispatch();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSaveData = async (updatedData: object) => {
    try {
      const { data } = await API.put<User>("/auth/profile", updatedData);

      dispatch(setUser(data));

      setIsModalOpen(false);
      toast.success("Məlumatlarınız uğurla yeniləndi!");
    } catch (error) {
      toast.error(
        getErrorMessage(error) || "Yenilənmə zamanı xəta baş verdi",
      );
    }
  };

  const info = [
    { label: "Ad və Soyad", Icon: UserIcon, value: user.name },
    { label: "Email", Icon: Mail, value: user.email },
    { label: "Telefon", Icon: Phone, value: user.phone },
    { label: "Ünvan", Icon: MapPin, value: user.address },
  ];

  return (
    <section
      aria-labelledby="profile-info"
      className="bg-white rounded-panel overflow-hidden"
    >
      <header className="flex items-center justify-between gap-4 bg-tint px-5 sm:px-8 py-2.5">
        <h2
          id="profile-info"
          className="text-xl lg:text-2xl font-medium tracking-tighter text-ink"
        >
          Şəxsi məlumatlar
        </h2>
        <button
          onClick={() => setIsModalOpen(true)}
          aria-label="Redaktə et"
          className="btn-secondary min-h-11 px-4 py-2 text-sm"
        >
          <Edit3 size={16} />
          <span className="max-sm:hidden">Redaktə et</span>
        </button>
      </header>

      <dl className="p-2 sm:p-5">
        {info.map(({ label, Icon, value }) => (
          <div
            key={label}
            className="sm:flex gap-4 px-3 py-3 rounded-lg odd:bg-row"
          >
            <dt className="flex items-center gap-2.5 sm:w-44 shrink-0 self-start text-sm leading-6 text-muted">
              <Icon size={16} className="shrink-0 text-primary" />
              {label}
            </dt>
            <dd
              className={`max-sm:pl-6.5 min-w-0 wrap-anywhere ${value ? "font-semibold text-ink" : "text-muted"}`}
            >
              {value || "Qeyd edilməyib"}
            </dd>
          </div>
        ))}
      </dl>

      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user}
        onSave={handleSaveData}
      />
    </section>
  );
};
