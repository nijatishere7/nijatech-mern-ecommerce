// Types
import type { Order, OrderStatus } from "@/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  processing: "Hazırlanır",
  shipped: "Yoldadır",
  delivered: "Çatdırıldı",
  cancelled: "Ləğv edilib",
};

// Keep in sync with server/models/order.model.ts.
const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

// Old orders can have an unknown status; they can still move on.
export const getNextStatuses = (status: OrderStatus) =>
  ORDER_TRANSITIONS[status] ?? ORDER_TRANSITIONS.processing;

export const canCancelOrder = (order: Pick<Order, "status">) =>
  getNextStatuses(order.status).includes("cancelled");
