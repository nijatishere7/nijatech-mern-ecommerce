import type { ReactNode } from "react";

type StatCardProps = {
  title: string;
  value?: number; // missing until it loads
  icon: ReactNode;
  color: string;
};

export const StatCard = ({ title, value, icon, color }: StatCardProps) => (
  <div className="bg-white p-2 sm:p-3 md:p-5 rounded-xl border border-slate-100 flex items-center gap-4">
    <div className={`max-md:hidden p-3 rounded-xl ${color}`}>{icon}</div>
    <div>
      <p className="text-slate-500 text-[10px] font-bold sm:uppercase">{title}</p>
      <h3 className="text-xl font-bold text-slate-800">{value ?? "—"}</h3>
    </div>
  </div>
);
