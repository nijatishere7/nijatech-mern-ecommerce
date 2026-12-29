// Icons
import { ChevronLeft, ChevronRight } from "lucide-react";

const buttonClass =
  "flex items-center gap-1 min-h-11 px-4 rounded-xl bg-white text-sm font-medium text-ink enabled:hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

type PaginationProps = {
  page?: number;
  pages?: number;
  onChange: (page: number) => void;
};

export const Pagination = ({ page = 1, pages, onChange }: PaginationProps) => {
  if (!pages || pages < 2) return null;

  return (
    <nav
      aria-label="Səhifələr"
      className="flex items-center justify-center gap-4 py-6"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={buttonClass}
      >
        <ChevronLeft size={16} /> Əvvəlki
      </button>
      <span className="text-sm text-muted">
        Səhifə {page} / {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className={buttonClass}
      >
        Növbəti <ChevronRight size={16} />
      </button>
    </nav>
  );
};
