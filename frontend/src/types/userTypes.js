/**
 * User — Frontend Model
 *
 * Represents the authenticated user stored in Redux state and localStorage.
 * Mirrors the API response from POST /api/users/login and POST /api/users.
 *
 * NOTE: The password field is NEVER included here.
 *       The backend strips it before sending. Never store it on the frontend.
 *
 * Shape:
 * {
 *   _id:       string   — MongoDB ObjectId
 *   name:      string   — Full display name
 *   email:     string   — Email address (unique)
 *   isAdmin:   boolean  — Admin privilege flag
 *   token:     string   — JWT bearer token (stored in localStorage)
 *   createdAt: string   — ISO date string (from MongoDB timestamps)
 *   updatedAt: string   — ISO date string (from MongoDB timestamps)
 * }
 */

/**
 * Creates a default empty User object.
 * Useful for initialising state before the API response arrives.
 * @returns {Object}
 */
export const createEmptyUser = () => ({
  _id: '',
  name: '',
  email: '',
  isAdmin: false,
  token: '',
  createdAt: '',
  updatedAt: '',
});

/**
 * AdminUserToggle — Frontend Model
 * Represents the data sent to toggle a user's admin status.
 *
 * Shape:
 * {
 *   _id:       string   — MongoDB ObjectId
 *   isAdmin:   boolean  — Admin privilege flag
 * }
 */
export const createAdminUserToggle = (_id, isAdmin) => ({
  _id,
  isAdmin,
});
