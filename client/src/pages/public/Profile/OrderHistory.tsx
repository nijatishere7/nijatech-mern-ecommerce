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
  getErrorMessage,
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
    <div>
      <h2 className="text-3xl lg:text-5xl font-medium tracking-tighter text-ink">
        Sifarişlər
      </h2>
      <p className="mt-1 mb-4 lg:mb-6 text-muted">{orders.length} sifariş</p>

      {orders.length === 0 ? (
        <div className="bg-white p-10 rounded-panel text-center">
          <Package className="mx-auto text-muted mb-4" size={48} />
          <p className="text-muted font-medium">
            Hələ heç bir sifarişiniz yoxdur.
          </p>
        </div>
      ) : (
        <div className="rooms grid gap-2.5 lg:gap-3.5">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl p-3.5 sm:p-4.5 sm:pr-6 grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_auto] items-center gap-x-3.5 sm:gap-x-5 gap-y-3"
            >
              <div className="room tile-arch self-start w-18.5 h-20.5 sm:w-24 sm:h-25 px-2 sm:px-3 pb-3">
                <ProductImage
                  src={order.orderItems?.[0]?.image}
                  alt={order.orderItems?.[0]?.name ?? ""}
                  className="relative z-10 w-full h-11 sm:h-14 object-contain object-bottom"
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted">
                  <span>{formatOrderCode(order._id)}</span> ·{" "}
                  <span>{formatDate(order.createdAt)}</span>
                </p>
                <h3 className="mt-1 mb-2 sm:text-xl font-semibold tracking-tight leading-tight text-ink wrap-break-word">
                  {order.orderItems.map((item) => item.name).join(", ")}
                </h3>
                <OrderStatusBadge status={order.status} />
              </div>
              <OrderDetails order={order}>
                {canCancelOrder(order) && (
                  <button
                    onClick={() => handleCancelOrder(order._id)}
                    className="min-h-11 px-2.5 text-sm font-semibold text-red-700 hover:underline"
                  >
                    Sifarişi ləğv et
                  </button>
                )}
              </OrderDetails>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
