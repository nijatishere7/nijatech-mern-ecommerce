import type { ReactNode } from "react";

type StatCardProps = {
  title: ReactNode;
  value?: number; // missing until it loads
  icon: ReactNode;
};

export const StatCard = ({ title, value, icon }: StatCardProps) => (
  <div className="bg-white p-3 md:p-5 rounded-xl border border-slate-100 flex items-center gap-4">
    <div className="max-md:hidden p-3 rounded-xl bg-tint text-ink">{icon}</div>
    <div>
      <p className="text-slate-500 text-xs font-medium md:font-bold whitespace-nowrap">
        {title}
      </p>
      <h3 className="text-xl font-bold text-slate-800">{value ?? "—"}</h3>
    </div>
  </div>
);
