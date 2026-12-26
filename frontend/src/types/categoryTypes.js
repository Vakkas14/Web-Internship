/**
 * Category — Frontend Model
 *
 * Represents a product category returned from GET /api/categories.
 * Used for filtering, display, and admin management.
 *
 * Shape:
 * {
 *   _id:         string   — MongoDB ObjectId
 *   name:        string   — Category display name (unique)
 *   description: string   — Short description of the category
 *   image:       string   — URL or path to category image (optional)
 *   isActive:    boolean  — Whether the category is visible to customers
 *   createdAt:   string   — ISO date string
 *   updatedAt:   string   — ISO date string
 * }
 *
 * NOTE: Product.category on the API response may be either:
 *   - A populated Category object (when the backend uses .populate('category'))
 *   - A raw ObjectId string (when not populated)
 * Components should handle both cases gracefully.
 */

/**
 * Creates a default empty Category object.
 * @returns {Object}
 */
export const createEmptyCategory = () => ({
  _id: '',
  name: '',
  description: '',
  image: '',
  isActive: true,
  createdAt: '',
  updatedAt: '',
});

/**
 * Resolves the display name of a category from a product.
 * Handles both a populated Category object and a plain string fallback.
 *
 * @param {Object|string} category — The product.category field
 * @returns {string}
 */
export const getCategoryName = (category) => {
  if (!category) return '';
  if (typeof category === 'string') return category;
  return category.name || '';
};
