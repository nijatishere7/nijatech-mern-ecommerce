import { formatDateTime } from "./format";

// Texts for one entry of GET /api/admin/notifications.
export const describeNotification = ({ _id, type, name, email, createdAt }) => ({
  time: formatDateTime(createdAt),
  ...(type === "order"
    ? {
        title: "Yeni sifariş",
        desc: `${name ?? "Silinmiş hesab"} tərəfindən #${_id.slice(-6).toUpperCase()} nömrəli sifariş`,
        link: "/admin/orders",
      }
    : {
        title: "Yeni istifadəçi",
        desc: `${name} (${email}) sistemə qoşuldu`,
        link: "/admin/users",
      }),
});
