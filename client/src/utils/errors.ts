// The API's own words for why it refused a request, if it sent any.
export const getErrorMessage = (error: unknown) =>
  (error as { data?: { message?: string } } | undefined)?.data?.message;
