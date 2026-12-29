// Components
import { ProductImage } from "@/components/shared";

// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Utils
import { CATEGORY_LABELS } from "@/utils";

type ProductsPageTitleProps = {
  categoryName: string | null;
  count?: number; // missing while the products load
  isDiscountPage: boolean;
  brandName: string | null;
  searchFromUrl: string | null;
  photos: string[]; // of the first products, at most two
};

export const ProductsPageTitle = ({
  categoryName,
  count,
  isDiscountPage,
  brandName,
  searchFromUrl,
  photos,
}: ProductsPageTitleProps) => {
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
    <div className="stage rounded-panel overflow-hidden min-h-57 md:min-h-68 text-ink flex flex-col md:flex-row justify-between">
      <div className="min-w-0 px-5.5 pt-6.5 md:py-12 md:pl-10 md:pr-0 lg:pl-14">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-medium tracking-tighter leading-none wrap-break-word">
          {title}
        </h1>
        <p className="mt-2 md:mt-3.5 lg:text-lg">
          {count === undefined ? "Yüklənir..." : `${count} məhsul tapıldı`}
        </p>
      </div>

      {/* The products are in the list, so these photos are only decoration.
          Phones have a place for one. */}
      <div className="shrink-0 flex items-end justify-end gap-2.5 px-4 pb-4 md:pl-0 md:pr-7.5 md:pb-7.5 lg:pr-11">
        {photos.map((photo, index) => (
          <div
            key={index}
            className={`stand ${index === 0 ? "w-42 lg:w-58" : "max-md:hidden w-48 lg:w-68"}`}
          >
            <ProductImage
              src={photo}
              alt=""
              iconSize={64}
              className={`relative z-10 w-full object-contain object-bottom ${
                index === 0 ? "h-25 lg:h-38" : "h-32 lg:h-48"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
