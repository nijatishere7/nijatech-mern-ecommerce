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
  processing: { icon: Clock, color: "bg-tint text-primary" },
  shipped: { icon: Truck, color: "bg-amber-100 text-amber-900" },
  delivered: {
    icon: CheckCircle2,
    color: "bg-emerald-100 text-emerald-900",
  },
  cancelled: { icon: XCircle, color: "bg-red-100 text-red-800" },
};

export const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const { icon: Icon, color } = STYLES[status] ?? STYLES.processing;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 rounded-lg text-xs font-semibold ${color}`}
    >
      <Icon size={14} /> {ORDER_STATUS_LABELS[status] ?? status}
    </span>
  );
};
