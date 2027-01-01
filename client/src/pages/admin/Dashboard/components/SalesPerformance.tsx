// Hooks
import { useState } from "react";

// Utils
import { formatPrice } from "@/utils";

// Redux
import { useGetStatsQuery } from "@/redux/services/adminApi";

const MONTHS = [
  "Yan",
  "Fev",
  "Mar",
  "Apr",
  "May",
  "İyn",
  "İyl",
  "Avq",
  "Sen",
  "Okt",
  "Noy",
  "Dek",
];

export const SalesPerformance = () => {
  const { data: stats } = useGetStatsQuery();
  const sales = stats?.sales ?? [];

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const years = [
    ...new Set([currentYear, ...sales.map(({ year }) => year)]),
  ].sort((a, b) => b - a);

  const totals = MONTHS.map(
    (_, index) =>
      sales.find(
        ({ year, month }) => year === selectedYear && month === index + 1,
      )?.total ?? 0,
  );
  const highest = Math.max(...totals, 1);

  // Phones have no hover, so there a pressed month names its amount.
  const [pressedMonth, setPressedMonth] = useState<number | null>(null);
  const month =
    pressedMonth ??
    Math.max(
      totals.findLastIndex((total) => total > 0),
      0,
    );

  // QuickStats shows the loading and the error of the same request.
  if (!stats) return null;

  return (
    <div className="lg:col-span-8 min-w-0 flex flex-col bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-xs">
      <div className="flex items-start sm:items-center justify-between gap-4 mb-4 md:mb-8">
        <div>
          <h4 className="text-base md:text-lg font-bold text-slate-900 tracking-wide">
            Aylıq Satış Performansı
          </h4>
          <p className="text-xs md:text-sm text-slate-500 tracking-wide">
            Ləğv edilmiş sifarişlər daxil deyil
          </p>
        </div>
        <select
          aria-label="İl"
          value={selectedYear}
          onChange={(e) => {
            setSelectedYear(Number(e.target.value));
            setPressedMonth(null);
          }}
          className="bg-slate-50 border-none max-md:border-solid max-md:border-r-12 max-md:border-transparent rounded-lg text-base sm:text-xs font-bold px-3 max-md:pr-0 py-2.5 outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <p className="md:hidden mb-2 font-bold text-ink">
        {`${MONTHS[month]} ${selectedYear}: ${formatPrice(totals[month])} AZN`}
      </p>

      <div className="flex justify-between flex-1 min-h-64 px-1 md:px-4 relative">
        <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="border-b border-slate-100 w-full h-0"></div>
          ))}
        </div>

        {totals.map((total, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setPressedMonth(idx)}
            aria-pressed={idx === month}
            aria-label={`${MONTHS[idx]}: ${formatPrice(total)} AZN`}
            className="flex flex-col items-center gap-2 pt-8 group w-full z-10 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span className="flex gap-0.5 md:gap-1 items-end flex-1 w-full justify-center">
              <span
                style={{ height: `${(total / highest) * 100}%` }}
                className={`w-2 md:w-4 bg-primary rounded-t-sm transition-all duration-1000 ease-out hover:brightness-110 relative group/tooltip ${idx === month ? "" : "max-md:opacity-40"}`}
              >
                <span className="max-md:hidden absolute -top-8 left-1/2 -translate-x-1/2 bg-ink text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover/tooltip:opacity-100 group-focus-visible:opacity-100 transition-opacity whitespace-nowrap">
                  {formatPrice(total)} AZN
                </span>
              </span>
            </span>
            {/* Twelve names don't fit side by side on phones. */}
            <span
              className={`text-xs font-bold text-slate-500 ${idx % 2 ? "max-sm:invisible" : ""}`}
            >
              {MONTHS[idx]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
