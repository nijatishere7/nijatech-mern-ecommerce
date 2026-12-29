// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// React Router
import { Link } from "react-router";

export const NotFoundPage = () => {
  usePageTitle("Səhifə tapılmadı");

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-8xl font-medium tracking-tighter text-primary">404</p>
      <h1 className="text-3xl font-medium tracking-tighter text-ink">Səhifə tapılmadı</h1>
      <p className="text-muted">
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
