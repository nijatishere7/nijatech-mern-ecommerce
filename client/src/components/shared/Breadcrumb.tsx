// React Router
import { Link } from "react-router";

// Icons
import { ChevronRight } from "lucide-react";

// Utils
import { CATEGORY_LABELS } from "@/utils";

export const Breadcrumb = ({ categoryName }: { categoryName?: string | null }) => {
  return (
    <>
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5">
          <div className="flex items-center space-x-2 text-sm">
            <Link
              to="/"
              className="py-2.5 text-gray-600 hover:text-primary transition-colors"
            >
              Ana səhifə
            </Link>
            <ChevronRight className="h-4 w-4 text-gray-500" />
            {categoryName
              ? CATEGORY_LABELS[categoryName] || categoryName
              : "Bütün məhsullar"}
          </div>
        </div>
      </div>
    </>
  );
};
