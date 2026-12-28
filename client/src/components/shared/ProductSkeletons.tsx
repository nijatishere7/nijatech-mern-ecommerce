// Gray cards that keep the place of the products while they load. They go
// inside the grid of the products.
export const ProductSkeletons = ({ count }: { count: number }) => (
  <>
    <span role="status" className="sr-only">
      Məhsullar yüklənir...
    </span>
    {Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        className="bg-white rounded-2xl border border-line overflow-hidden animate-pulse"
      >
        <div className="aspect-4/3 bg-gray-100" />
        <div className="p-3 sm:p-5 space-y-3">
          <div className="h-4 w-1/3 rounded-lg bg-gray-200" />
          <div className="h-8 rounded-lg bg-gray-200" />
          <div className="h-7 max-sm:h-11 w-1/2 rounded-lg bg-gray-200" />
          <div className="h-10 rounded-lg bg-gray-200" />
        </div>
      </div>
    ))}
  </>
);
