// React Router
import { Link } from "react-router";

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-7xl font-black text-blue-600">404</p>
      <h1 className="text-2xl font-bold text-slate-800">Səhifə tapılmadı</h1>
      <p className="text-gray-500">
        Axtardığınız səhifə mövcud deyil və ya ünvanı dəyişib.
      </p>
      <Link
        to="/"
        className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all"
      >
        Ana səhifəyə qayıt
      </Link>
    </div>
  );
};
