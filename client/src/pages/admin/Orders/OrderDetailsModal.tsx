// Hooks
import { useDialog } from "@/hooks/useDialog";

// Icons
import { X, Package, User, MapPin, Phone } from "lucide-react";

// Swal
import Swal from "sweetalert2";

// Toast
import toast from "react-hot-toast";

// Redux
import { useUpdateStatusMutation } from "@/redux/services/orderApi";

// Utils
import {
  ORDER_STATUS_LABELS,
  formatPrice,
  getErrorMessage,
  getNextStatuses,
} from "@/utils";

// Components
import { OrderStatusBadge } from "@/components/shared";

// Types
import type { AdminOrder, Order, OrderStatus } from "@/types";

type OrderDetailsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  order?: AdminOrder | null;
  onOrderUpdate?: (order: Order) => void;
};

export const OrderDetailsModal = ({
  isOpen,
  onClose,
  order,
  onOrderUpdate,
}: OrderDetailsModalProps) => {
  const [updateStatus, { isLoading: isUpdating }] = useUpdateStatusMutation();

  const dialog = useDialog(Boolean(isOpen && order), onClose);

  if (!isOpen || !order) return null;

  const nextStatuses = getNextStatuses(order.status);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (getNextStatuses(newStatus).length === 0) {
      const result = await Swal.fire({
        title: `Status "${ORDER_STATUS_LABELS[newStatus]}" olsun?`,
        text: "Bu statusu sonra dəyişmək mümkün olmayacaq.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#155dfc",
        confirmButtonText: "Bəli",
        cancelButtonText: "Xeyr",
      });
      if (!result.isConfirmed) return;
    }

    try {
      const updatedOrder = await updateStatus({
        id: order._id,
        status: newStatus,
      }).unwrap();
      onOrderUpdate?.(updatedOrder);
      toast.success("Status yeniləndi!");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Xəta baş verdi");
    }
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div
        {...dialog}
        aria-label="Sifariş Detalları"
        className="bg-white w-full max-w-2xl outline-none rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Sifariş Detalları
            </h2>
            <p className="text-[10px] text-primary font-mono font-bold uppercase tracking-wider">
              ID: {order._id}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Bağla"
            className="p-2 hover:bg-slate-200 rounded-full transition-colors"
          >
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100">
              <div className="flex items-center gap-2 mb-3 text-primary">
                <User size={16} />{" "}
                <span className="text-xs font-bold uppercase tracking-tight">
                  Müştəri Məlumatı
                </span>
              </div>
              <p className="text-sm font-bold text-slate-800">
                {order.user?.name || "Silinmiş hesab"}
              </p>
              <p className="text-xs text-slate-500 mb-2">{order.user?.email}</p>

              <div className="flex items-center gap-2 text-slate-700 mt-2 pt-2 border-t border-blue-100/50">
                <Phone size={14} className="text-primary" />
                <span className="text-xs font-bold">
                  {order.phone
                    ? order.phone
                    : order.user?.phone
                      ? order.user.phone
                      : "Nömrə yoxdur"}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100">
              <div className="flex items-center gap-2 mb-3 text-emerald-700">
                <MapPin size={16} />{" "}
                <span className="text-xs font-bold uppercase tracking-tight">
                  Çatdırılma Ünvanı
                </span>
              </div>
              {order.recipientName && (
                <p className="text-sm font-bold text-slate-800">
                  {order.recipientName}
                </p>
              )}
              <p className="text-sm font-medium text-slate-700 leading-relaxed">
                {order.address || "Ünvan qeyd edilməyib"}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3 text-slate-500">
              <Package size={16} />{" "}
              <span className="text-xs font-bold uppercase tracking-widest">
                Sifariş Olunan Məhsullar
              </span>
            </div>
            <div className="space-y-3">
              {order.orderItems.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="size-14 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 group-hover:text-primary transition-colors">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {item.qty} ədəd <span className="mx-1">×</span>{" "}
                        {formatPrice(item.price)} ₼
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {formatPrice(item.qty * item.price)} ₼
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Sifariş Statusu
              </span>
              {nextStatuses.length === 0 ? (
                <OrderStatusBadge status={order.status} />
              ) : (
                <select
                  aria-label="Sifariş Statusu"
                  value={order.status}
                  disabled={isUpdating}
                  onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                  className="px-3 py-2 rounded-lg text-base sm:text-xs font-bold border outline-none focus:ring-2 focus:ring-primary/40 transition-all cursor-pointer bg-blue-50 text-blue-700 border-blue-200"
                >
                  {[order.status, ...nextStatuses].map((status) => (
                    <option key={status} value={status}>
                      {ORDER_STATUS_LABELS[status] ?? status}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Ümumi Məbləğ
              </p>
              <p className="text-3xl font-bold text-slate-900 tracking-tight">
                {formatPrice(order.totalPrice)} <span className="text-lg">₼</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
