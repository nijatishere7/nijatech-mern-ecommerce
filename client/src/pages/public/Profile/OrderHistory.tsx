// Icons
import { Package } from "lucide-react";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// Utils
import {
  canCancelOrder,
  formatDate,
  formatOrderCode,
  formatPrice,
  getErrorMessage,
  getOrdersTotal,
} from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Components
import {
  ErrorMessage,
  Loading,
  OrderStatusBadge,
  ProductImage,
} from "@/components/shared";

import { OrderDetails } from "./OrderDetails";

// Types
import type { Order } from "@/types";

type OrderHistoryProps = {
  orders?: Order[]; // missing until they load
  hasFailed: boolean;
  onRetry: () => void;
  onCancelled: (orderId: string) => void;
};

export const OrderHistory = ({
  orders,
  hasFailed,
  onRetry,
  onCancelled,
}: OrderHistoryProps) => {
  const handleCancelOrder = async (orderId: string) => {
    const isConfirmed = await confirmAction({
      title: "Sifarişi ləğv etmək istəyirsiniz?",
      text: "Sifariş ləğv edilmiş kimi qeyd olunacaq.",
      confirmText: "Bəli, ləğv et",
      isDanger: true,
    });

    if (isConfirmed) {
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

  if (!orders)
    return hasFailed ? (
      <ErrorMessage
        text="Sifarişləri yükləmək mümkün olmadı."
        onRetry={onRetry}
      />
    ) : (
      <Loading text="Sifarişlər yüklənir..." />
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">Sifarişlər</h2>
          <p className="text-sm text-muted">{orders.length} sifariş</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">Ümumi Məbləğ</p>
          <h3 className="text-lg font-bold text-ink">
            {formatPrice(getOrdersTotal(orders))} AZN
          </h3>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl text-center border border-line">
          <Package className="mx-auto text-muted mb-4" size={48} />
          <p className="text-muted font-medium">
            Hələ heç bir sifarişiniz yoxdur.
          </p>
        </div>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            className="bg-white rounded-2xl p-4 sm:p-6 border border-line"
          >
            <div className="grid grid-cols-[3rem_1fr_auto] md:grid-cols-[4rem_1fr_6.5rem_7.5rem_8rem] items-center gap-x-3 md:gap-x-4 gap-y-3 pb-4 border-b border-line">
              <div className="size-12 md:size-16 overflow-hidden">
                <ProductImage
                  src={order.orderItems?.[0]?.image}
                  alt={order.orderItems?.[0]?.name ?? ""}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs text-muted">Sifariş kodu</p>
                <p className="font-semibold text-ink">
                  {formatOrderCode(order._id)}
                </p>
              </div>
              {/* One row on phones; on wider screens two cells of the grid. */}
              <div className="max-md:col-span-full max-md:flex justify-between md:contents">
                <div>
                  <p className="text-xs text-muted">Tarix</p>
                  <p className="text-ink">{formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Məbləğ</p>
                  <p className="font-bold text-ink whitespace-nowrap">
                    {formatPrice(order.totalPrice)} AZN
                  </p>
                </div>
              </div>
              <div className="max-md:col-start-3 max-md:row-start-1 text-right">
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
            <p className="pt-4 font-medium text-ink">
              {order.orderItems.map((item) => item.name).join(", ")}
            </p>
            <OrderDetails order={order}>
              {canCancelOrder(order) && (
                <button
                  onClick={() => handleCancelOrder(order._id)}
                  className="min-h-11 text-sm text-muted hover:text-red-600 hover:underline"
                >
                  Sifarişi ləğv et
                </button>
              )}
            </OrderDetails>
          </div>
        ))
      )}
    </div>
  );
};
