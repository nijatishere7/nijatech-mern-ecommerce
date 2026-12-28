// Hooks
import { useState } from "react";

// Icons
import { Edit3 } from "lucide-react";

// Redux
import { setUser } from "@/redux/slices/authSlice";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Utils
import { formatPrice, getErrorMessage, getOrdersTotal } from "@/utils";

// Components
import { EditProfileModal } from "./EditProfileModal";

// Types
import type { Order, User } from "@/types";

type ProfileInfoProps = {
  user: User;
  orders?: Order[]; // missing until they load
};

export const ProfileInfo = ({ user, orders }: ProfileInfoProps) => {
  const dispatch = useDispatch();

  const cartItems = useSelector((state: RootState) => state.cart.items);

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

  const stats = [
    { label: "Ümumi sifariş", value: orders?.length ?? "—" },
    { label: "Səbətdə məhsul", value: cartItems.length },
    {
      label: "Ümumi Məbləğ",
      value: orders ? `${formatPrice(getOrdersTotal(orders))} AZN` : "—",
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-8 border border-line">
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2 className="text-xl sm:text-2xl font-bold text-ink">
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

      <dl className="divide-y divide-line">
        {info.map(({ label, value }) => (
          <div key={label} className="py-3 sm:flex sm:gap-4">
            <dt className="sm:w-40 shrink-0 text-muted">{label}</dt>
            <dd
              className={`min-w-0 wrap-break-word ${value ? "font-medium text-ink" : "text-muted"}`}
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

      <h3 className="mt-8 mb-4 text-lg font-bold text-ink">Statistika</h3>
      <div className="grid sm:grid-cols-3 gap-x-6 gap-y-3">
        {stats.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-row-reverse items-baseline justify-between sm:block"
          >
            <p className="text-lg sm:text-xl font-bold text-ink">{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
