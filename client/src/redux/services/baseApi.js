// RTK Query
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// API
import { API_URL } from "@/api/config";
import { endSession, getToken } from "@/api/session";

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers) => {
    const token = getToken();
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// The other files in this folder add their endpoints to this API.
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: async (args, api, extraOptions) => {
    const sentToken = getToken();
    const result = await baseQuery(args, api, extraOptions);
    if (result.error?.status === 401) endSession(sentToken, api);
    return result;
  },
  tagTypes: ["User", "Order", "Product"],
  endpoints: () => ({}),
});
