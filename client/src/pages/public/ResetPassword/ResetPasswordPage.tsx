// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useFormErrors } from "@/hooks/useFormErrors";
import { useState, type SubmitEvent } from "react";

// React Router
import { Link, useParams, useNavigate } from "react-router";

// Icons
import { Lock, Eye, EyeOff, Loader2 } from "lucide-react";

// Axios
import { isAxiosError } from "axios";
import API from "@/api/axios";

// Utils
import {
  PASSWORD_HINT,
  getErrorMessage,
  getNewPasswordError,
  getRepeatError,
} from "@/utils";

// Components
import { FieldNote, FormError } from "@/components/shared";

// Toast
import toast from "react-hot-toast";

export const ResetPassword = () => {
  usePageTitle("Yeni şifrə");

  const { token } = useParams(); 

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [isBadLink, setIsBadLink] = useState(false);

  const { errors, check, setFormError, formProps, getFieldProps } =
    useFormErrors();

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    const { password, confirmPassword } = formData;
    const isCorrect = check({
      "reset-password": getNewPasswordError(password),
      "reset-confirm": getRepeatError(password, confirmPassword),
    });
    if (!isCorrect) return;

    setLoading(true);
    try {
      await API.post(`/auth/reset-password/${token}`, {
        password: formData.password,
      });
      toast.success("Şifrəniz uğurla yeniləndi!");
      navigate("/auth"); 
    } catch (error) {
      // The password is checked above, so 400 can only mean the link.
      const isBad = isAxiosError(error) && error.response?.status === 400;
      setIsBadLink(isBad);
      setFormError(
        isBad
          ? "Bu link yanlışdır və ya vaxtı bitib."
          : getErrorMessage(error) || "Xəta baş verdi",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-10 rounded-[40px] border border-gray-100 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock size={32} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Yeni Şifrə</h2>
          <p className="text-gray-500 mt-2">
            Zəhmət olmasa yeni şifrənizi təyin edin.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          {...formProps}
          className="space-y-5"
        >
          <div className="relative group">
            <label
              htmlFor="reset-password"
              className="text-xs font-semibold text-gray-500 uppercase ml-1 mb-2 block"
            >
              Yeni Şifrə
            </label>
            <div className="relative">
              <input
                {...getFieldProps("reset-password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="block w-full pl-6 pr-12 py-4 bg-gray-100 border border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-blue-100 outline-none transition-all aria-invalid:border-red-500"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                className="absolute right-4 top-4 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <FieldNote
              id="reset-password"
              error={errors["reset-password"]}
              hint={PASSWORD_HINT}
            />
          </div>

          <div className="relative group">
            <label
              htmlFor="reset-confirm"
              className="text-xs font-semibold text-gray-500 uppercase ml-1 mb-2 block"
            >
              Şifrəni Təsdiqlə
            </label>
            <input
              {...getFieldProps("reset-confirm")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              className="block w-full px-6 py-4 bg-gray-100 border border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-blue-100 outline-none transition-all aria-invalid:border-red-500"
              value={formData.confirmPassword}
              onChange={(e) =>
                setFormData({ ...formData, confirmPassword: e.target.value })
              }
            />
            <FieldNote
              id="reset-confirm"
              error={errors["reset-confirm"]}
            />
          </div>

          <FormError text={errors.form} />
          {errors.form && isBadLink && (
            <Link
              to="/forgot-password"
              className="block text-center text-sm font-bold text-primary hover:underline"
            >
              Yeni link istə
            </Link>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-primary transition-all disabled:opacity-70 flex justify-center"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Şifrəni Yenilə"}
          </button>
        </form>
      </div>
    </div>
  );
};
