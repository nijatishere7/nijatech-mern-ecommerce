// React
import type { ReactNode } from "react";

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
import { PhoneText } from "../../PhoneText";

type StatCardProps = {
  title: ReactNode;
  value: string | number;
  note: ReactNode;
  icon: LucideIcon;
  isWide?: boolean; // takes a whole row on phones
};

const StatCard = ({
  title,
  value,
  note,
  icon: Icon,
  isWide,
}: StatCardProps) => (
  <div
    className={`bg-white md:p-6 rounded-xl border border-slate-100 flex items-center justify-between ${isWide ? "max-md:col-span-3 px-4 py-3" : "p-3"}`}
  >
    <div className="flex-1 min-w-0">
      <p className="text-slate-500 text-xs md:text-sm font-medium whitespace-nowrap">
        {title}
      </p>
      <h3 className="text-xl md:text-2xl font-bold md:mt-1 md:tracking-wide">
        {value}
      </h3>
      <p className="text-slate-500 text-xs mt-1 md:mt-2 md:tracking-wide whitespace-nowrap">
        {note}
      </p>
    </div>
    <div
      className={`p-3 bg-tint text-ink rounded-xl shrink-0 ml-2 ${isWide ? "" : "max-md:hidden"}`}
    >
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
    <div className="grid grid-cols-3 md:grid-cols-2 xl:grid-cols-4 gap-2 md:gap-6">
      <StatCard
        title="Ümumi Gəlir"
        value={`${formatPrice(stats.revenue)} AZN`}
        note={`Bu ay: ${formatPrice(thisMonth.revenue)} AZN`}
        icon={Wallet}
        isWide
      />

      <StatCard
        title={<PhoneText short="İstifadəçilər">Ümumi İstifadəçilər</PhoneText>}
        value={stats.users}
        note={`Bu ay: ${thisMonth.users}`}
        icon={Users}
      />

      <StatCard
        title={<PhoneText short="Sifarişlər">Sifarişlərin Sayı</PhoneText>}
        value={stats.orders}
        note={`Bu ay: ${thisMonth.orders}`}
        icon={ShoppingCart}
      />

      <StatCard
        title={<PhoneText short="Məhsullar">Məhsulların Sayı</PhoneText>}
        value={stats.products}
        note={
          <PhoneText short={`Bitib: ${stats.soldOut}`}>
            {`Stokda olmayan: ${stats.soldOut}`}
          </PhoneText>
        }
        icon={ShoppingBag}
      />
    </div>
  );
};
