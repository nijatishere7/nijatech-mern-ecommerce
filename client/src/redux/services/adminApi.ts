// RTK Query
import { baseApi } from "./baseApi";

// Types
import type { Notification, Paging, Stats } from "@/types";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStats: builder.query<Stats, void>({
      query: () => "/admin/stats",
      providesTags: ["Order", "User", "Product"],
    }),
    getNotifications: builder.query<
      Paging & { notifications: Notification[] },
      number
    >({
      query: (page) => ({ url: "/admin/notifications", params: { page } }),
      providesTags: ["Order", "User"],
    }),
  }),
});

export const { useGetStatsQuery, useGetNotificationsQuery } = adminApi;
