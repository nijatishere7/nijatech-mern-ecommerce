// Redux
import { baseApi } from "./baseApi";

// Types
import type { ListFilters, Paging, Product, ProductFields } from "@/types";

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<Product[], void>({
      query: () => "/products",
      providesTags: ["Product"],
    }),
    // Takes the filters as an object or as the text of an address.
    searchProducts: builder.query<
      Paging & { products: Product[] },
      ListFilters | string
    >({
      query: (params) => ({
        url: "/products/search",
        // Text works too, but the type of params doesn't know that.
        params: params as ListFilters,
      }),
      providesTags: ["Product"],
    }),
    getBrands: builder.query<Record<string, string[]>, void>({
      query: () => "/products/brands",
      providesTags: ["Product"],
    }),
    deleteProduct: builder.mutation<
      { message: string; product: Product },
      string
    >({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Product"],
    }),
    getCategoryCounts: builder.query<Record<string, number>, void>({
      query: () => "/products/category-counts",
      providesTags: ["Product"],
    }),
    getProductById: builder.query<Product, string>({
      query: (id) => `/products/${id}`,
    }),
    createProduct: builder.mutation<Product, ProductFields>({
      query: (newProduct) => ({
        url: "/products",
        method: "POST",
        body: newProduct,
      }),
      invalidatesTags: ["Product"],
    }),
    updateProduct: builder.mutation<Product, ProductFields & { id: string }>({
      query: ({ id, ...rest }) => ({
        url: `/products/${id}`,
        method: "PUT",
        body: rest,
      }),
      invalidatesTags: ["Product"],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useSearchProductsQuery,
  useGetBrandsQuery,
  useDeleteProductMutation,
  useGetCategoryCountsQuery,
  useGetProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
} = productApi;
