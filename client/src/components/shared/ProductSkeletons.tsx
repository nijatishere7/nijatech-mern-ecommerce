// Pale cards that keep the place of the products while they load. They go
// inside the grid of the products.
export const ProductSkeletons = ({ count }: { count: number }) => (
  <>
    <span role="status" className="sr-only">
      Məhsullar yüklənir...
    </span>
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="flex max-sm:gap-3 max-sm:p-2.5 max-sm:pr-3 max-sm:rounded-2xl max-sm:bg-white sm:flex-col animate-pulse"
      >
        <div className="room-arch shrink-0 max-sm:w-26.5 max-sm:min-h-42 sm:h-67 bg-(--wall)" />
        <div className="flex-1 min-w-0 space-y-2 max-sm:py-1.5 sm:px-5.5 sm:pt-4.5 sm:pb-3.5 sm:bg-white sm:rounded-b-2xl">
          <div className="h-5 sm:h-6 sm:mb-8 w-2/3 rounded-lg bg-tint" />
          <div className="h-24 sm:h-31 rounded-lg bg-row" />
          <div className="flex items-end justify-between pt-1">
            <div className="h-7 w-1/3 rounded-lg bg-tint" />
            <div className="size-11 sm:size-12 rounded-full bg-tint" />
          </div>
        </div>
      </div>
    ))}
  </>
);
