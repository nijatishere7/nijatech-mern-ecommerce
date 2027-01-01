// RTK Query
import { baseApi } from "./baseApi";

// Types
import type { AdminUser, ListFilters, Paging, Role, User } from "@/types";

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchUsers: builder.query<
      Paging & { users: AdminUser[]; counts: Record<Role, number> },
      ListFilters | void
    >({
      query: (params) => ({ url: "/users/search", params: params ?? undefined }),
      providesTags: ["User"],
    }),
    deleteUser: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),
    updateProfile: builder.mutation<User, FormData | object>({
      query: (data) => ({
        url: "/auth/profile",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["User"],
    }),
    removeAvatar: builder.mutation<Pick<User, "_id" | "avatar">, void>({
      query: () => ({ url: "/auth/profile/avatar", method: "DELETE" }),
      invalidatesTags: ["User"],
    }),
    updateUserRole: builder.mutation<User, { id: string; role: Role }>({
      query: ({ id, role }) => ({
        url: `/users/${id}`,
        method: "PUT",
        body: { role },
      }),
      invalidatesTags: ["User"],
    }),
  }),
});

export const {
  useSearchUsersQuery,
  useDeleteUserMutation,
  useRemoveAvatarMutation,
  useUpdateUserRoleMutation,
  useUpdateProfileMutation,
} = userApi;
