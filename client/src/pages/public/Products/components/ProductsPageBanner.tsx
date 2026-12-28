// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Utils
import { CATEGORY_LABELS } from "@/utils";

type ProductsPageBannerProps = {
  categoryName: string | null;
  count?: number; // missing while the products load
  isDiscountPage: boolean;
  brandName: string | null;
  searchFromUrl: string | null;
};

export const ProductsPageBanner = ({
  categoryName,
  count,
  isDiscountPage,
  brandName,
  searchFromUrl,
}: ProductsPageBannerProps) => {
  let title = "Bütün məhsullar";

  if (isDiscountPage) {
    title = "Endirimlər";
  } else if (brandName) {
    title = brandName.toUpperCase();
  } else if (categoryName) {
    title = CATEGORY_LABELS[categoryName] || categoryName;
  } else if (searchFromUrl) {
    title = `“${searchFromUrl}”`;
  }

  usePageTitle(title);

  return (
    <>
      <div
        className={`py-12 transition-all duration-500 ${
          isDiscountPage
            ? "bg-linear-to-r from-red-600 to-orange-600"
            : "bg-linear-to-r from-blue-600 to-purple-600"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-semibold text-white mb-2">{title}</h1>
          <p className="text-blue-100">
            {count === undefined ? "Yüklənir..." : `${count} məhsul tapıldı`}
          </p>
        </div>
      </div>
    </>
  );
};
