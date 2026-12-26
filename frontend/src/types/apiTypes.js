/**
 * API Types — Supporting Frontend Types
 *
 * Generic, reusable structures for API communication and pagination.
 * These are used across slices, hooks, and components.
 */

/**
 * ApiError shape — the standard error format returned by all slices.
 * Populated via rejectWithValue() in async thunks.
 *
 * Shape:
 * {
 *   message: string   — Human-readable error message
 * }
 */

/**
 * PaginatedResponse shape — the shape of paginated product list responses.
 * Matches the response from GET /api/products.
 *
 * Shape:
 * {
 *   products: Product[]   — The current page of products
 *   page:     number      — Current page number (1-based)
 *   pages:    number      — Total number of pages
 * }
 */

/**
 * Creates a default empty PaginatedResponse for product lists.
 * Matches productSlice.js initialState.
 * @returns {Object}
 */
export const createEmptyPaginatedProducts = () => ({
  products: [],
  page: 1,
  pages: 1,
});

/**
 * Creates a standard API error object from a thunk's rejectWithValue payload.
 *
 * Usage in components:
 *   const errorMessage = parseApiError(error) ?? 'Something went wrong.';
 *
 * @param {string|Object|null} payload — The error payload
 * @returns {string}
 */
export const parseApiError = (payload) => {
  if (!payload) return 'An unexpected error occurred.';
  if (typeof payload === 'string') return payload;
  if (payload.message) return payload.message;
  return 'An unexpected error occurred.';
};

/**
 * Helper: extracts the error message from an Axios error response.
 * Used in async thunk catch blocks.
 *
 * @param {Object} error — Axios error object
 * @returns {string}
 */
export const getAxiosErrorMessage = (error) =>
  error.response && error.response.data && error.response.data.message
    ? error.response.data.message
    : error.message;
