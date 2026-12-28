// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// React Router
import { Link } from "react-router";

export const NotFoundPage = () => {
  usePageTitle("Səhifə tapılmadı");

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-7xl font-black text-primary">404</p>
      <h1 className="text-2xl font-bold text-slate-800">Səhifə tapılmadı</h1>
      <p className="text-gray-500">
        Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişib.
      </p>
      <Link
        to="/"
        className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-dark transition-all"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
};
