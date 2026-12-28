// Redux
import { useGetStatsQuery } from "@/redux/services/adminApi";

// Icons
import {
  Users,
  Wallet,
  ShoppingBag,
  ShoppingCart,
  type LucideIcon,
} from "lucide-react";

// Utils
import { formatPrice } from "@/utils";

// Components
import { ErrorMessage, Loading } from "@/components/shared";

type StatCardProps = {
  title: string;
  value: string | number;
  note: string;
  icon: LucideIcon;
  colorClass: string;
  bgClass: string;
};

const StatCard = ({
  title,
  value,
  note,
  icon: Icon,
  colorClass,
  bgClass,
}: StatCardProps) => (
  <div className="bg-white p-5 md:p-6 rounded-xl border border-slate-100 flex items-center justify-between shadow-xs transition-all hover:shadow-md">
    <div className="flex-1 min-w-0">
      <p className="text-slate-500 text-sm font-medium tracking-wide truncate">
        {title}
      </p>
      <h3 className="text-xl md:text-2xl font-bold mt-1 tracking-wide">
        {value}
      </h3>
      <p className="text-slate-500 text-[11px] md:text-xs mt-2 tracking-wide">
        {note}
      </p>
    </div>
    <div className={`p-3 ${bgClass} ${colorClass} rounded-xl shrink-0 ml-2`}>
      <Icon size={28} className="md:w-7.5 md:h-7.5" />
    </div>
  </div>
);

export const QuickStats = () => {
  const { data: stats, isLoading, refetch } = useGetStatsQuery();

  if (isLoading) return <Loading text="Məlumatlar yüklənir..." />;

  if (!stats) {
    return (
      <ErrorMessage
        text="Statistikanı yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );
  }

  const { thisMonth } = stats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      <StatCard
        title="Ümumi Gəlir"
        value={`${formatPrice(stats.revenue)} AZN`}
        note={`Bu ay: ${formatPrice(thisMonth.revenue)} AZN`}
        icon={Wallet}
        colorClass="text-primary"
        bgClass="bg-blue-50"
      />

      <StatCard
        title="Ümumi İstifadəçilər"
        value={stats.users}
        note={`Bu ay: ${thisMonth.users}`}
        icon={Users}
        colorClass="text-indigo-600"
        bgClass="bg-indigo-50"
      />

      <StatCard
        title="Sifarişlərin Sayı"
        value={stats.orders}
        note={`Bu ay: ${thisMonth.orders}`}
        icon={ShoppingCart}
        colorClass="text-purple-600"
        bgClass="bg-purple-50"
      />

      <StatCard
        title="Məhsulların Sayı"
        value={stats.products}
        note={`Stokda olmayan: ${stats.soldOut}`}
        icon={ShoppingBag}
        colorClass="text-emerald-600"
        bgClass="bg-emerald-50"
      />
    </div>
  );
};
