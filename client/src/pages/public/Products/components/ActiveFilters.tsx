// Icons
import { X } from "lucide-react";

type ActiveFiltersProps = {
  filters: { label: string; onRemove: () => void }[];
  onClear: () => void;
};

export const ActiveFilters = ({ filters, onClear }: ActiveFiltersProps) => {
  if (filters.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Seçilmiş filtrlər"
      className="min-w-0 flex flex-wrap items-center gap-2"
    >
      {filters.map(({ label, onRemove }) => (
        <button
          key={label}
          onClick={onRemove}
          aria-label={`${label}: filtri sil`}
          className="min-h-11 max-w-full pl-4 pr-3 flex items-center gap-1.5 rounded-xl border border-primary text-sm font-semibold text-primary hover:bg-white transition-colors"
        >
          <span className="truncate">{label}</span>
          <X size={16} className="shrink-0" />
        </button>
      ))}
      {filters.length > 1 && (
        <button
          onClick={onClear}
          className="min-h-11 px-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Hamısını təmizlə
        </button>
      )}
    </div>
  );
};
