type ApiError = {
  data?: { message?: string }; // RTK Query
  response?: { data?: { message?: string } }; // Axios
};

// The API's own words for why it refused a request, if it sent any.
export const getErrorMessage = (error: unknown) => {
  const { data, response } = (error ?? {}) as ApiError;
  return (response?.data ?? data)?.message;
};
