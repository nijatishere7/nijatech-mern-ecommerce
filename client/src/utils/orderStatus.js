export const ORDER_STATUS_LABELS = {
  processing: "Hazırlanır",
  shipped: "Yoldadır",
  delivered: "Çatdırıldı",
  cancelled: "Ləğv edilib",
};

// Keep in sync with server/models/order.model.js.
const ORDER_TRANSITIONS = {
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

// Old orders can have an unknown status; they can still move on.
export const getNextStatuses = (status) =>
  ORDER_TRANSITIONS[status] ?? ORDER_TRANSITIONS.processing;

export const canCancelOrder = (order) =>
  getNextStatuses(order.status).includes("cancelled");
