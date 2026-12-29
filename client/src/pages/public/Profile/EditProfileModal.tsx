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
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4 bg-black/40">
      <div
        {...dialog}
        aria-label="Məlumatları Redaktə Et"
        className="bg-white w-full max-w-lg max-h-full rounded-panel overflow-y-auto outline-none shadow-2xl">
        <div className="px-5 sm:px-8 pt-5 sm:pt-7 flex justify-between items-center gap-3">
          <h3 className="text-2xl font-medium tracking-tighter text-ink">
            Məlumatları Redaktə Et
          </h3>
          <button
            onClick={onClose}
            aria-label="Bağla"
            className="size-11 shrink-0 flex items-center justify-center rounded-full bg-page text-ink hover:text-primary transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-8 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="edit-name"
              className="block text-sm font-semibold text-ink"
            >
              Ad və Soyad
            </label>
            <input
              id="edit-name"
              name="name"
              defaultValue={user.name}
              className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-phone"
              className="block text-sm font-semibold text-ink"
            >
              Telefon
            </label>
            <input
              id="edit-phone"
              name="phone"
              defaultValue={user.phone}
              className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="edit-address"
              className="block text-sm font-semibold text-ink"
            >
              Ünvan
            </label>
            <input
              id="edit-address"
              name="address"
              defaultValue={user.address}
              className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary grow sm:flex-1 whitespace-nowrap"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              className="btn-primary grow sm:flex-1 whitespace-nowrap"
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
