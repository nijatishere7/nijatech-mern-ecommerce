// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// React Router
import { Link } from "react-router";

export const NotFoundPage = () => {
  usePageTitle("Səhifə tapılmadı");

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-bold text-slate-800">Səhifə tapılmadı</h1>
      <p className="text-gray-600">
        Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişib.
      </p>
      <Link
        to="/"
        className="btn-primary"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
};
