/**
 * Product — Frontend Model
 *
 * Represents a product returned from GET /api/products and GET /api/products/:id.
 * This is the central data model used by ProductCard, ProductScreen, and the
 * productList Redux slice.
 *
 * Shape:
 * {
 *   _id:          string          — MongoDB ObjectId
 *   user:         string          — ObjectId of the admin who created the product
 *   name:         string          — Product display name
 *   image:        string          — URL or path to the main product image
 *   brand:        string          — Brand name
 *   category:     string|Object   — Category ObjectId, name string, or populated Category object
 *                                   (see getCategoryName() in categoryTypes.js)
 *   description:  string          — Full product description
 *   rating:       number          — Average rating (0–5)
 *   numReviews:   number          — Total review count
 *   price:        number          — Unit price in USD
 *   countInStock: number          — Available stock quantity
 *   reviews:      Review[]        — Array of embedded Review objects
 *   createdAt:    string          — ISO date string
 *   updatedAt:    string          — ISO date string
 * }
 */

/**
 * Creates a default empty Product object.
 * Useful for initialising Redux state or preventing undefined access errors.
 * @returns {Object}
 */
export const createEmptyProduct = () => ({
  _id: '',
  user: '',
  name: '',
  image: '',
  brand: '',
  category: '',
  description: '',
  rating: 0,
  numReviews: 0,
  price: 0,
  countInStock: 0,
  reviews: [],
  createdAt: '',
  updatedAt: '',
});
