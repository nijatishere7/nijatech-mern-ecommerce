type EmptyListProps = {
  text: string;
  onReset?: () => void; // when filters may hide the rows
};

export const EmptyList = ({ text, onReset }: EmptyListProps) => (
  <div className="py-16 px-4 text-center">
    <p className="font-medium text-slate-600">{text}</p>
    {onReset && (
      <button
        onClick={onReset}
        className="mt-4 px-6 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
      >
        Filtrləri təmizlə
      </button>
    )}
  </div>
);
