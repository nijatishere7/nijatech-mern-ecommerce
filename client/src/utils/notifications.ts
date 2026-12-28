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
        desc: `${name ?? "Silinmiş hesab"} tərəfindən ${formatOrderCode(_id)} nömrəli sifariş`,
        link: "/admin/orders",
      }
    : {
        title: "Yeni istifadəçi",
        desc: `${name} (${email}) sistemə qoşuldu`,
        link: "/admin/users",
      }),
});
