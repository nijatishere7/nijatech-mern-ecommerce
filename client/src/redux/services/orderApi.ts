// RTK Query
import { baseApi } from "./baseApi";

// Types
import type { AdminOrder, ListFilters, Order, OrderStatus, Paging } from "@/types";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchOrders: builder.query<
      Paging & { orders: AdminOrder[]; counts: Record<OrderStatus, number> },
      ListFilters
    >({
      query: (params) => ({ url: "/orders/search", params }),
      providesTags: ["Order"],
    }),
    updateStatus: builder.mutation<Order, { id: string; status: OrderStatus }>({
      query: ({ id, status }) => ({
        url: `/orders/${id}`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Order"],
    }),
    deleteOrder: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/orders/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Order"],
    }),
  }),
});

export const {
  useSearchOrdersQuery,
  useUpdateStatusMutation,
  useDeleteOrderMutation,
} = orderApi;
