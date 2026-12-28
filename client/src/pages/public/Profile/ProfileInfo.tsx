// Hooks
import { useState, type ReactNode } from "react";

// Icons
import { User as UserIcon, Mail, Edit3, Phone, MapPin } from "lucide-react";

// Redux
import { setUser } from "@/redux/slices/authSlice";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Utils
import { formatPrice, getErrorMessage } from "@/utils";

// Components
import { EditProfileModal } from "./EditProfileModal";

// Types
import type { Order, User } from "@/types";

type FieldProps = {
  id: string;
  label: string;
  value?: string;
  children: ReactNode;
};

const Field = ({ id, label, value, children }: FieldProps) => (
  <div className="space-y-2">
    <label htmlFor={id} className="text-xs font-bold text-gray-500 uppercase">
      {label}
    </label>
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2">
        {children}
      </span>
      <input
        id={id}
        readOnly
        value={value || "Qeyd edilməyib"}
        className="w-full pl-12 pr-4 py-3.5 font-medium bg-gray-50/50 border border-gray-200 rounded-xl outline-none"
      />
    </div>
  </div>
);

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

  const stats = {
    totalOrders: orders?.length ?? "—",
    cartCount: cartItems.length,
    totalSpent: orders
      ? `${formatPrice(
          orders
            .filter((order) => order.status === "delivered")
            .reduce((acc, item) => acc + item.totalPrice, 0),
        )} AZN`
      : "—",
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-gray-100 relative">
      <button
        onClick={() => setIsModalOpen(true)}
        aria-label="Redaktə et"
        className="absolute top-4 right-4 sm:top-7 sm:right-8 min-h-10 flex items-center gap-2 px-3 py-1.5 border border-blue-400 text-primary rounded-lg text-sm font-bold hover:bg-blue-50 transition-all"
      >
        <Edit3 size={16} />{" "}
        <span className="hidden sm:block">Redaktə et</span>
      </button>

      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-8">
        Şəxsi məlumatlar
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <Field id="profile-name" label="Ad və Soyad" value={user.name}>
          <UserIcon className="text-primary" size={18} />
        </Field>
        <Field id="profile-email" label="Email" value={user.email}>
          <Mail className="text-primary" size={18} />
        </Field>
        <Field id="profile-phone" label="Telefon" value={user.phone}>
          <Phone className="text-green-500" size={18} />
        </Field>
        <Field id="profile-address" label="Ünvan" value={user.address}>
          <MapPin className="text-red-500" size={18} />
        </Field>
      </div>

      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={user}
        onSave={handleSaveData}
      />

      <div className="mt-12">
        <h3 className="text-lg font-bold text-slate-800 mb-6">
          Statistika
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-100 p-6 rounded-2xl border border-blue-100">
            <p className="text-2xl font-bold text-primary mb-2">
              {stats.totalOrders}
            </p>
            <p className="text-sm font-semibold text-gray-700">
              Ümumi sifariş
            </p>
          </div>

          <div className="bg-blue-200 p-6 rounded-2xl border border-blue-100">
            <p className="text-2xl font-bold text-primary mb-2">
              {stats.cartCount}
            </p>
            <p className="text-sm font-semibold text-gray-700">
              Səbətdə məhsul
            </p>
          </div>

          <div className="bg-green-200 p-6 rounded-2xl border border-green-100">
            <p className="text-2xl font-bold text-green-800 mb-2">
              {stats.totalSpent}
            </p>
            <p className="text-sm font-semibold text-gray-700">
              Ümumi xərc
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
