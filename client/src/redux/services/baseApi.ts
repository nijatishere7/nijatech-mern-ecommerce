// RTK Query
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

// API
import { API_URL } from "@/api/config";
import { endSession } from "@/api/session";

const baseQuery = fetchBaseQuery({ baseUrl: API_URL });

const baseQueryWithSession: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  if (result.error?.status === 401) await endSession(api);
  return result;
};

// The other files in this folder add their endpoints to this API.
export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithSession,
  tagTypes: ["User", "Order", "Product"],
  endpoints: () => ({}),
});
