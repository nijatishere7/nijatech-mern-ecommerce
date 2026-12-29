// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useFormErrors } from "@/hooks/useFormErrors";
import { useState, type SubmitEvent } from "react";

// React Router
import { Link } from "react-router";

// Icons
import { Mail, ArrowLeft, Loader2, Send } from "lucide-react";

// Axios
import API from "@/api/axios";

// Utils
import { getEmailError, getErrorMessage } from "@/utils";

// Components
import { FieldNote, FormError } from "@/components/shared";

// Toast
import toast from "react-hot-toast";

export const ForgotPassword = () => {
  usePageTitle("Şifrənin bərpası");

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [isSent, setIsSent] = useState(false);

  const { errors, check, setFormError, formProps, getFieldProps } =
    useFormErrors();

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!check({ "forgot-email": getEmailError(email) })) return;

    setLoading(true);

    try {
      const { data } = await API.post<{ message: string }>(
        "/auth/forgot-password",
        { email },
      );
      setIsSent(true);
      toast.success(data.message);
    } catch (error) {
      setFormError(getErrorMessage(error) || "Xəta baş verdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white p-6 sm:p-10 rounded-panel">
        <Link
          to="/auth"
          className="inline-flex items-center min-h-11 text-sm font-semibold text-muted hover:text-primary mb-5 transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" /> Geri qayıt
        </Link>

        {!isSent ? (
          <>
            <div className="text-center mb-8">
              <h1 className="text-3xl sm:text-4xl font-medium tracking-tighter leading-tight text-ink">
                Şifrəni bərpa et
              </h1>
              <p className="mt-3 text-muted font-medium text-sm">
                Email ünvanınızı daxil edin, sizə şifrəni yeniləmək üçün link
                göndərək.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              {...formProps}
              className="space-y-6"
            >
              <div className="relative group">
                <label
                  htmlFor="forgot-email"
                  className="text-sm font-semibold text-muted ml-1 mb-2 block"
                >
                  Email Ünvanı
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center text-muted group-focus-within:text-primary transition-colors">
                    <Mail size={20} />
                  </div>
                  <input
                    {...getFieldProps("forgot-email")}
                    type="email"
                    autoComplete="email"
                    className="block w-full pl-12 pr-4 py-4 text-base sm:text-sm bg-page border border-transparent rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/20 outline-none transition-all aria-invalid:border-red-500 font-medium"
                    placeholder="example@mail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <FieldNote
                  id="forgot-email"
                  error={errors["forgot-email"]}
                />
              </div>

              <FormError text={errors.form} />

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? <Loader2 className="animate-spin" /> : "Link göndər"}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-green-50 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Send size={32} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-medium tracking-tighter leading-tight text-ink">
              Emailinizi yoxlayın
            </h1>
            <p className="mt-4 text-muted font-medium">
              <strong>{email}</strong> qeydiyyatdadırsa, bərpa linki göndərildi.
              Gələnlər qutusunu (və spamı) yoxlayın.
            </p>
            <button
              onClick={() => setIsSent(false)}
              className="mt-5 min-h-11 px-4 text-sm font-semibold text-primary hover:underline"
            >
              Yenidən cəhd et
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
