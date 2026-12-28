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
      className="mb-6 flex flex-wrap items-center gap-2"
    >
      {filters.map(({ label, onRemove }) => (
        <button
          key={label}
          onClick={onRemove}
          aria-label={`${label}: filtri sil`}
          className="min-h-10 max-w-full px-4 py-2 flex items-center gap-2 rounded-full border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:border-primary hover:text-primary transition-colors"
        >
          <span className="truncate">{label}</span>
          <X size={16} className="shrink-0" />
        </button>
      ))}
      {filters.length > 1 && (
        <button
          onClick={onClear}
          className="min-h-10 px-3 text-sm font-semibold text-primary hover:underline"
        >
          Hamısını təmizlə
        </button>
      )}
    </div>
  );
};
