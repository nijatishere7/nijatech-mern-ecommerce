// RTK Query
import { baseApi } from "./baseApi";

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchOrders: builder.query({
      query: (params) => ({ url: "/orders/search", params }),
      providesTags: ["Order"],
    }),
    updateStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/orders/${id}`,
        method: "PUT",
        body: { status },
      }),
      invalidatesTags: ["Order"],
    }),
    deleteOrder: builder.mutation({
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
