// Hooks
import { useState } from "react";

// Icons
import { Edit3 } from "lucide-react";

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
    { label: "Ad və Soyad", value: user.name },
    { label: "Email", value: user.email },
    { label: "Telefon", value: user.phone },
    { label: "Ünvan", value: user.address },
  ];

  return (
    <div className="bg-white rounded-panel p-5 sm:p-8">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl lg:text-3xl font-medium tracking-tighter text-ink">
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
      </div>

      <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
        {info.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd
              className={`mt-0.5 text-lg wrap-break-word ${value ? "font-semibold text-ink" : "text-muted"}`}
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
    </div>
  );
};
