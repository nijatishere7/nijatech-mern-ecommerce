import { formatDateTime, formatOrderCode } from "./format";

// Types
import type { Notification } from "@/types";

// Texts for one entry of GET /api/admin/notifications.
export const describeNotification = ({
  _id,
  type,
  name,
  email,
  createdAt,
}: Notification) => ({
  time: formatDateTime(createdAt),
  ...(type === "order"
    ? {
        title: "Yeni sifariş",
        desc: `${name ?? "Silinmiş hesab"}, ${formatOrderCode(_id)}`,
        link: "/admin/orders",
      }
    : {
        title: "Yeni istifadəçi",
        desc: `${name} (${email})`,
        link: "/admin/users",
      }),
});
