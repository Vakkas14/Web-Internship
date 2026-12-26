/**
 * Review — Frontend Model  (embedded inside Product)
 *
 * Represents a single user review embedded within a product document.
 * This is NOT a standalone route or Redux slice — it lives inside Product.
 *
 * Shape:
 * {
 *   _id:       string   — MongoDB ObjectId of the embedded review
 *   user:      string   — ObjectId of the reviewing User
 *   name:      string   — Reviewer display name (denormalised copy)
 *   rating:    number   — 1–5 inclusive
 *   comment:   string   — Review body text
 *   createdAt: string   — ISO date string
 *   updatedAt: string   — ISO date string
 * }
 */

/**
 * Creates a default empty Review object.
 * @returns {Object}
 */
export const createEmptyReview = () => ({
  _id: '',
  user: '',
  name: '',
  rating: 0,
  comment: '',
  createdAt: '',
  updatedAt: '',
});
