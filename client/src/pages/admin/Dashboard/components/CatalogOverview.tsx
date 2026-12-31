// Hooks
import { useState } from "react";

// Redux
import { useGetStatsQuery } from "@/redux/services/adminApi";
import { useGetCategoryCountsQuery } from "@/redux/services/productApi";

// Components
import { ErrorMessage } from "@/components/shared";

// Each category keeps its colour, whatever its size. Neighbours stay apart for
// colour-blind people too.
const PARTS = [
  { category: "Laptops", label: "Noutbuklar", color: "#8a4a83" },
  { category: "Monitors", label: "Monitorlar", color: "#e0892b" },
  { category: "Keyboards", label: "Klaviaturalar", color: "#1f9484" },
  { category: "Graphics Cards", label: "Videokartlar", color: "#4f7bd9" },
];
const OTHER = { label: "Digər aksesuarlar", color: "#c3adbd" };

// The ring is 100 long, so lengths are percentages.
const GAP = 0.7;
const RING = {
  cx: 50,
  cy: 50,
  r: 42,
  fill: "none",
  strokeWidth: 13,
  pathLength: 100,
};

const CategoryDonut = ({ counts }: { counts: Record<string, number> }) => {
  const [active, setActive] = useState<string | null>(null);

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const named = PARTS.map(({ category, ...part }) => ({
    ...part,
    count: counts[category] ?? 0,
  }));
  const namedTotal = named.reduce((sum, { count }) => sum + count, 0);
  const parts = [...named, { ...OTHER, count: total - namedTotal }];

  const drawn = parts
    .map((part, index) => ({
      ...part,
      share: (part.count / total) * 100,
      start:
        (parts.slice(0, index).reduce((sum, { count }) => sum + count, 0) /
          total) *
        100,
    }))
    .filter(({ count }) => count > 0);
  const gap = drawn.length > 1 ? GAP : 0;
  const shown = drawn.find(({ label }) => label === active);

  const fade = (label: string) =>
    `transition-opacity ${shown && shown.label !== label ? "opacity-35" : ""}`;
  const pointer = (label: string) => ({
    onPointerEnter: () => setActive(label),
    onPointerLeave: () => setActive(null),
  });

  return (
    <div className="flex-1 flex flex-col @min-[20rem]:flex-row items-center justify-center gap-x-5 @md:gap-x-8 gap-y-5">
      <div className="relative size-40 @min-[20rem]:size-36 @md:size-44 shrink-0">
        <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
          <mask id="donut-sweep">
            <circle
              {...RING}
              stroke="white"
              strokeDasharray="100"
              className="animate-sweep"
            />
          </mask>
          <circle {...RING} className="stroke-row" />
          <g mask="url(#donut-sweep)">
            {drawn.map(({ label, color, share, start }) => (
              <circle
                key={label}
                {...RING}
                {...pointer(label)}
                data-part={label}
                stroke={color}
                strokeDasharray={`${share - gap} 100`}
                strokeDashoffset={-start}
                className={fade(label)}
              />
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-3xl font-bold text-ink leading-none">
            {shown ? `${Math.round(shown.share)}%` : total}
          </span>
          <span className="mt-1 max-w-[56%] text-xs leading-tight text-slate-500 font-medium">
            {shown ? shown.label : "Məhsul"}
          </span>
        </div>
      </div>

      <ul className="w-full max-w-60 @min-[20rem]:flex-1">
        {parts.map(({ label, color, count }) => (
          <li
            key={label}
            {...pointer(label)}
            className={`flex items-center gap-2 py-1 text-xs @md:text-sm ${fade(label)}`}
          >
            <span
              className="size-2.5 rounded-full shrink-0"
              style={{ backgroundColor: color }}
            />
            <span className="text-slate-600">{label}</span>
            <span className="ml-auto font-bold text-slate-800 tabular-nums">
              {count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const CatalogOverview = () => {
  const { data: stats } = useGetStatsQuery();
  const { data: counts, isError, refetch } = useGetCategoryCountsQuery();

  // QuickStats shows the loading and the error of the same request.
  if (!stats) return null;

  const { products, soldOut, discounted } = stats;
  const inStock = products - soldOut;
  // Rounded down, so 100% always means every product.
  const percent = products ? Math.floor((inStock / products) * 100) : 0;

  return (
    <section className="@container lg:col-span-4 min-w-0 flex flex-col gap-6 bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-xs">
      <div>
        <h4 className="text-base md:text-lg font-bold text-slate-900 tracking-wide">
          Kataloq və Stok İcmalı
        </h4>
        <p className="text-xs md:text-sm text-slate-500 tracking-wide">
          Kateqoriya və stok paylanması
        </p>
      </div>

      {counts ? (
        <CategoryDonut counts={counts} />
      ) : isError ? (
        <ErrorMessage
          text="Kateqoriyaları yükləmək mümkün olmadı."
          onRetry={refetch}
        />
      ) : (
        <div className="flex-1 min-h-40" />
      )}

      <div>
        <p className="text-xs font-bold text-slate-600">
          Stok Vəziyyəti: {percent}% ({inStock}/{products})
        </p>
        <div className="mt-2 h-2 rounded-full bg-tint overflow-hidden">
          <div
            style={{ width: `${percent}%` }}
            className="h-full rounded-full bg-primary/70 origin-left animate-grow transition-[width] duration-1000"
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
            Endirimli: {discounted} məhsul
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full ${
              soldOut > 0
                ? "bg-rose-50 text-rose-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            Stokda olmayan: {soldOut}
          </span>
        </div>
      </div>
    </section>
  );
};
