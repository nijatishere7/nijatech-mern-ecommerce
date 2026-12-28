// Hooks
import type { SubmitEvent } from "react";
import { useDialog } from "@/hooks/useDialog";

// Icons
import { X, Save } from "lucide-react";

// Types
import type { User } from "@/types";

type EditProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSave: (fields: object) => void;
};

export const EditProfileModal = ({
  isOpen,
  onClose,
  user,
  onSave,
}: EditProfileModalProps) => {
  const dialog = useDialog(isOpen, onClose);

  if (!isOpen) return null;

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const updatedData = Object.fromEntries(formData.entries());
    onSave(updatedData);
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-[2px]">
      <div
        {...dialog}
        aria-label="Məlumatları Redaktə Et"
        className="bg-white w-full max-w-lg max-h-full rounded-4xl overflow-y-auto outline-none shadow-2xl">
        <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-xl font-bold text-slate-900">
            Məlumatları Redaktə Et
          </h3>
          <button
            onClick={onClose}
            aria-label="Bağla"
            className="p-2 hover:bg-white rounded-full transition-colors text-gray-500 hover:text-red-500"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="edit-name"
              className="text-xs font-bold text-gray-500 uppercase ml-1"
            >
              Ad və Soyad
            </label>
            <input
              id="edit-name"
              name="name"
              defaultValue={user.name}
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-primary focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-phone"
              className="text-xs font-bold text-gray-500 uppercase ml-1"
            >
              Telefon
            </label>
            <input
              id="edit-phone"
              name="phone"
              defaultValue={user.phone}
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-primary focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-address"
              className="text-xs font-bold text-gray-500 uppercase ml-1"
            >
              Ünvan
            </label>
            <input
              id="edit-address"
              name="address"
              defaultValue={user.address}
              className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:border-primary focus:bg-white transition-all"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-6 rounded-2xl font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-all"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-6 rounded-2xl font-bold text-white bg-primary hover:bg-primary-dark shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2"
            >
              <Save size={20} />
              Yadda saxla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
