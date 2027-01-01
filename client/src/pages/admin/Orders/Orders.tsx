// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState, type ReactNode } from "react";
import { useListFilters } from "@/hooks/useListFilters";

// React Router
import { useSearchParams } from "react-router";

// Redux
import {
  useSearchOrdersQuery,
  useDeleteOrderMutation,
} from "@/redux/services/orderApi";

// Icons
import {
  Package,
  Truck,
  Search,
  Eye,
  CheckCircle2,
  Calendar,
  Trash2,
  XCircle,
} from "lucide-react";

// Toast
import toast from "react-hot-toast";

// Utils
import {
  ORDER_STATUS_LABELS,
  canCancelOrder,
  formatDate,
  formatOrderCode,
  formatPrice,
  getErrorMessage,
} from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Components
import {
  ErrorMessage,
  Loading,
  OrderStatusBadge,
  Pagination,
} from "@/components/shared";
import { EmptyList } from "../EmptyList";
import { OrderDetailsModal } from "./OrderDetailsModal";

// Types
import type { AdminOrder, OrderStatus } from "@/types";

type CardStyle = { icon: ReactNode; color: string; bg: string };

const STATUS_CARDS: (CardStyle & { status: OrderStatus })[] = [
  {
    status: "processing",
    icon: <Package size={22} />,
    color: "text-primary",
    bg: "bg-tint",
  },
  {
    status: "shipped",
    icon: <Truck size={22} />,
    color: "text-amber-800",
    bg: "bg-amber-50",
  },
  {
    status: "delivered",
    icon: <CheckCircle2 size={22} />,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    status: "cancelled",
    icon: <XCircle size={22} />,
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
];

type OrderStatCardProps = CardStyle & {
  title: string;
  value?: number; // missing until it loads
};

const OrderStatCard = ({
  title,
  value,
  icon,
  color,
  bg,
}: OrderStatCardProps) => (
  <div className="bg-white p-3 md:p-5 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
    <div>
      <p className="text-slate-500 text-xs font-medium md:font-bold whitespace-nowrap">
        {title}
      </p>
      <h3 className="text-xl md:text-2xl font-bold text-slate-800 md:mt-1">{value ?? "—"}</h3>
    </div>
    <div className={`p-3 rounded-xl ${bg} ${color}`}>{icon}</div>
  </div>
);

export const OrdersPage = () => {
  usePageTitle("Sifarişlər");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);

  const [searchParams] = useSearchParams();

  const {
    filters,
    searchText,
    hasFilters,
    setFilter,
    setSearch,
    setPage,
    reset,
  } = useListFilters(searchParams.get("search") ?? "");

  const { data, isLoading, isError, refetch } = useSearchOrdersQuery(filters);

  const orders = data?.orders ?? [];

  const counts = data?.counts;

  const [deleteOrder] = useDeleteOrderMutation();

  const handleDelete = async (id: string) => {
    const isConfirmed = await confirmAction({
      title: "Sifarişi ləğv etmək istəyirsiniz?",
      isDanger: true,
    });
    if (isConfirmed) {
      try {
        await deleteOrder(id).unwrap();
        toast.success("Sifariş ləğv edildi");
      } catch (err) {
        toast.error(getErrorMessage(err) || "Xəta");
      }
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl font-bold tracking-wide md:sr-only">Sifarişlər</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-6">
        {STATUS_CARDS.map(({ status, ...card }) => (
          <OrderStatCard
            key={status}
            title={ORDER_STATUS_LABELS[status]}
            value={counts?.[status]}
            {...card}
          />
        ))}
      </div>

      <div className="bg-white p-3 md:p-4 rounded-xl border border-slate-100 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 md:gap-4">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              type="text"
              placeholder="ID və ya müştəri axtar..."
              aria-label="Sifariş axtar"
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              value={searchText}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 md:flex md:items-center md:gap-3">
            <select
              aria-label="Status"
              className="bg-slate-50 border border-slate-100 rounded-lg min-w-0 text-base sm:text-xs font-medium md:font-bold px-2.5 md:px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40 text-slate-600 cursor-pointer"
              value={filters.status ?? ""}
              onChange={(e) => setFilter("status", e.target.value)}
            >
              <option value="">Statuslar</option>
              {Object.entries(ORDER_STATUS_LABELS).map(([status, label]) => (
                <option key={status} value={status}>
                  {label}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg md:px-2">
              <Calendar size={14} className="max-md:hidden text-slate-500 ml-2" />
              <select
                aria-label="Tarix"
                className="max-md:w-full min-w-0 bg-transparent rounded-lg text-base sm:text-xs font-medium md:font-bold px-2.5 md:px-2 py-2.5 outline-none focus:ring-2 focus:ring-primary/40 text-slate-600 cursor-pointer"
                value={filters.days ?? ""}
                onChange={(e) => setFilter("days", e.target.value)}
              >
                <option value="">Bütün tarixlər</option>
                <option value="7">Son 7 gün</option>
                <option value="30">Son 30 gün</option>
                <option value="90">Son 3 ay</option>
                <option value="365">Son 1 il</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : isError ? (
        <ErrorMessage text="Sifarişləri yükləmək mümkün olmadı." onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyList
          text="Heç bir sifariş tapılmadı."
          onReset={hasFilters ? reset : undefined}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="card-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-xs font-bold uppercase tracking-widest">
                  <th className="px-6 py-4 border-b border-slate-50">Sifariş</th>
                  <th className="px-6 py-4 border-b border-slate-50">Müştəri</th>
                  <th className="px-6 py-4 border-b border-slate-50 text-center">
                    Tarix
                  </th>
                  <th className="px-6 py-4 border-b border-slate-50 text-center">
                    Məbləğ
                  </th>
                  <th className="px-6 py-4 border-b border-slate-50 text-center">
                    Status
                  </th>
                  <th className="px-6 py-4 border-b border-slate-50 text-right">
                    Fəaliyyət
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 max-md:divide-line text-slate-700">
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-primary">
                        {formatOrderCode(order._id)}
                      </span>
                    </td>
                    <td
                    data-label="Müştəri"
                    className="cell-end max-md:before:hidden px-6 py-4"
                  >
                      <p className="text-sm font-semibold text-slate-800">
                        {order.user?.name || "Silinmiş hesab"}
                      </p>
                    </td>
                    <td data-label="Tarix" className="px-6 text-center py-4 text-xs font-semibold text-slate-500">
                      {formatDate(order.createdAt)}
                    </td>
                    <td data-label="Məbləğ" className="cell-end px-6 py-4 text-center font-bold text-sm text-slate-900 whitespace-nowrap">
                      {formatPrice(order.totalPrice)} AZN
                    </td>
                    <td data-label="Status" className="px-6 py-4 text-center">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsModalOpen(true);
                          }}
                          aria-label="Sifarişə bax"
                          className="p-3 md:p-2 text-slate-500 hover:text-primary hover:bg-tint rounded-lg transition-all"
                        >
                          <Eye size={18} />
                        </button>
                        {canCancelOrder(order) && (
                          <button
                            onClick={() => handleDelete(order._id)}
                            aria-label="Sifarişi ləğv et"
                            className="p-3 md:p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      <OrderDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        // A changed order can leave the filtered list while it is still open.
        order={
          orders.find((order) => order._id === selectedOrder?._id) ??
          selectedOrder
        }
        onOrderUpdate={({ status }) =>
          setSelectedOrder((order) => order && { ...order, status })
        }
      />
    </div>
  );
};
