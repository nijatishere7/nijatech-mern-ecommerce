// React Router
import { Link } from "react-router";

// Icons
import { ChevronRight } from "lucide-react";

// Utils
import { CATEGORY_LABELS } from "@/utils";

export const Breadcrumb = ({ categoryName }: { categoryName?: string | null }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1 flex items-center gap-2 text-sm text-muted">
      <Link to="/" className="py-3 hover:text-primary transition-colors">
        Ana səhifə
      </Link>
      <ChevronRight className="h-4 w-4" />
      {categoryName
        ? CATEGORY_LABELS[categoryName] || categoryName
        : "Bütün məhsullar"}
    </div>
  );
};
