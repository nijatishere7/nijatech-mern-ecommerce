// Icons
import {
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react";

// Utils
import { ORDER_STATUS_LABELS } from "@/utils";

// Types
import type { OrderStatus } from "@/types";

const STYLES: Record<OrderStatus, { icon: LucideIcon; color: string }> = {
  processing: { icon: Clock, color: "bg-blue-50 text-blue-700 border-blue-100" },
  shipped: { icon: Truck, color: "bg-amber-50 text-amber-800 border-amber-100" },
  delivered: {
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  cancelled: { icon: XCircle, color: "bg-red-50 text-red-700 border-red-100" },
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const { icon: Icon, color } = STYLES[status] ?? STYLES.processing;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-full border text-xs font-bold ${color}`}
    >
      <Icon size={14} /> {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
};
