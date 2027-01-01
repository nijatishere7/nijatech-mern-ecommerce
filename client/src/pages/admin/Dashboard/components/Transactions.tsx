// Hooks
import { useState } from "react";

// Redux
import {
  useSearchOrdersQuery,
  useDeleteOrderMutation,
} from "@/redux/services/orderApi";

// Icons
import { ExternalLink, Eye, Package, XCircle } from "lucide-react";

// Toast
import toast from "react-hot-toast";

// Utils
import {
  canCancelOrder,
  formatDate,
  formatOrderCode,
  formatPrice,
  getErrorMessage,
} from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Components
import { ErrorMessage, Loading, OrderStatusBadge } from "@/components/shared";
import { OrderDetailsModal } from "../../Orders/OrderDetailsModal";

// React Router
import { useNavigate } from "react-router";

export const Transactions = () => {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useSearchOrdersQuery({
    page: 1,
  });

  const recentOrders = data?.orders.slice(0, 5) ?? [];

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
        toast.error(getErrorMessage(err) || "Xəta baş verdi");
      }
    }
  };

  if (isLoading) return <Loading />;

  if (isError)
    return (
      <ErrorMessage
        text="Son sifarişləri yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden col-span-12">
      <div className="p-4 md:p-6 border-b border-slate-50 flex justify-between items-center">
        <div>
          <h4 className="text-base md:text-lg font-bold text-slate-900 tracking-wide">
            Son Əməliyyatlar
          </h4>
          <p className="text-xs md:text-sm text-slate-500 tracking-wide">
            Sifarişlərin icra vəziyyəti
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/orders")}
          className="flex items-center gap-2 text-primary hover:bg-tint min-h-10 max-md:min-h-11 px-3 py-2 rounded-lg text-xs md:text-sm font-bold transition-all underline-offset-4 hover:underline"
        >
          Bütün siyahı <ExternalLink size={14} />
        </button>
      </div>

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
            {recentOrders.map((order) => (
              <tr
                key={order._id}
                className="hover:bg-slate-50/50 transition-colors group"
              >
                <td className="px-6 py-4 text-xs font-bold text-primary">
                  {formatOrderCode(order._id)}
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
                        setSelectedOrderId(order._id);
                        setIsModalOpen(true);
                      }}
                      aria-label="Sifarişə bax"
                      className="p-3.5 md:p-2 text-slate-500 hover:text-primary hover:bg-tint rounded-lg transition-all"
                    >
                      <Eye size={18} />
                    </button>
                    {canCancelOrder(order) && (
                      <button
                        onClick={() => handleDelete(order._id)}
                        aria-label="Sifarişi ləğv et"
                        className="p-3.5 md:p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <XCircle size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {recentOrders.length === 0 && (
        <div className="py-10 text-center">
          <Package className="mx-auto text-slate-200 mb-2" size={48} />
          <p className="text-slate-500 text-sm font-medium">
            Hələ ki, sifariş yoxdur.
          </p>
        </div>
      )}

      <OrderDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        order={recentOrders.find((order) => order._id === selectedOrderId)}
      />
    </div>
  );
};
