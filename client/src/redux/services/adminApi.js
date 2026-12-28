// RTK Query
import { baseApi } from "./baseApi";

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStats: builder.query({
      query: () => "/admin/stats",
      providesTags: ["Order", "User", "Product"],
    }),
    getNotifications: builder.query({
      query: (page) => ({ url: "/admin/notifications", params: { page } }),
      providesTags: ["Order", "User"],
    }),
  }),
});

export const { useGetStatsQuery, useGetNotificationsQuery } = adminApi;
