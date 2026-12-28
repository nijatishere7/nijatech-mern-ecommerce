// Icons
import { Trash2, Package, ShoppingBag } from "lucide-react";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Swal
import Swal from "sweetalert2";

// Utils
import { canCancelOrder, formatPrice, getErrorMessage } from "@/utils";

// Components
import { Loading, OrderStatusBadge } from "@/components/shared";

// Types
import type { Order } from "@/types";

type OrderHistoryProps = {
  orders: Order[];
  isLoading: boolean;
  onCancelled: (orderId: string) => void;
};

export const OrderHistory = ({
  orders,
  isLoading,
  onCancelled,
}: OrderHistoryProps) => {
  const handleCancelOrder = async (orderId: string) => {
    const result = await Swal.fire({
      title: "Sifarişi ləğv etmək istəyirsiniz?",
      text: "Sifariş ləğv edilmiş kimi qeyd olunacaq.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Bəli, ləğv et",
      cancelButtonText: "Vazkeç",
      customClass: {
        popup: "rounded-[30px]",
        confirmButton: "rounded-xl",
        cancelButton: "rounded-xl",
      },
    });

    if (result.isConfirmed) {
      try {
        await API.delete(`/orders/${orderId}`);
        onCancelled(orderId);
        toast.success("Sifariş uğurla ləğv edildi");
      } catch (error) {
        toast.error(
          "Xəta baş verdi: " +
            (getErrorMessage(error) || "Sifariş ləğv edilmədi"),
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      {isLoading ? (
        <Loading text="Sifarişlər yüklənir..." />
      ) : orders.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl text-center border border-dashed border-gray-200">
          <Package className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 font-medium">
            Hələ heç bir sifarişiniz yoxdur.
          </p>
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-4">
                <div className="bg-slate-50 w-16 h-16 rounded-2xl overflow-hidden border border-gray-100 shrink-0">
                  {order.orderItems && order.orderItems[0]?.image ? (
                    <img
                      src={order.orderItems[0].image}
                      alt={order.orderItems[0].name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <Package size={24} />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">
                    Sifariş kodu
                  </p>
                  <p className="font-bold text-slate-900">
                    #{order._id.slice(-6).toUpperCase()}
                  </p>
                </div>
              </div>
              <div className="flex gap-8 sm:gap-18">
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">
                    Tarix
                  </p>
                  <p className="font-semibold text-slate-700">
                    {new Date(order.createdAt).toLocaleDateString(
                      "az-AZ",
                    )}
                  </p>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter">
                    Məbləğ
                  </p>
                  <p className="font-bold text-primary">
                    {formatPrice(order.totalPrice)} AZN
                  </p>
                </div>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <p className="text-sm text-gray-500 font-medium max-w-md">
                Məhsul:{" "}
                <span className="text-slate-900 font-semibold">
                  {order.orderItems.map((item) => item.name).join(", ")}
                </span>
              </p>

              {canCancelOrder(order) && (
                <button
                  onClick={() => handleCancelOrder(order._id)}
                  className="flex items-center justify-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-2xl text-xs font-bold hover:bg-red-100 transition-colors"
                >
                  <Trash2 size={14} />
                  Sifarişi ləğv et
                </button>
              )}
            </div>
          </div>
        ))
      )}

      <div className="flex justify-end">
        <div className="w-full md:w-100 min-h-22 h-auto md:h-22 bg-primary rounded-4xl px-6 py-6 md:py-0 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl shadow-slate-200">
          <div className="flex items-center gap-5 w-full md:w-auto">
            <div className="bg-green-600 p-4 rounded-2xl shadow-lg shadow-green-500/20">
              <ShoppingBag size={16} />
            </div>
            <div>
              <p className="text-blue-100 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">
                Ümumi Məbləğ
              </p>
              <h3 className="text-lg tracking-wider font-bold">
                {formatPrice(
                  orders
                    .filter((order) => order.status !== "cancelled")
                    .reduce((acc, curr) => acc + curr.totalPrice, 0),
                )}{" "}
                <span className="text-xs font-medium text-blue-100">
                  AZN
                </span>
              </h3>
            </div>
          </div>

          <div className="text-center md:text-right w-full md:w-auto border-t border-white/10 md:border-none pt-4 md:pt-0">
            <p className="text-blue-100 text-xs font-medium mb-1">
              Cəmi Sifariş Sayı
            </p>
            <p className="text-sm font-bold">{orders.length} Ədəd</p>
          </div>
        </div>
      </div>
    </div>
  );
};
