/**
 * Cart — Frontend Model
 *
 * Represents the entire cart state managed by Redux (cartSlice.js) and
 * persisted to localStorage under the key 'cart'.
 *
 * Top-level Cart state shape:
 * {
 *   cartItems:     CartItem[]   — Array of products the user intends to buy
 *   shippingAddress: ShippingAddress — Saved shipping details (from ShippingScreen)
 *   paymentMethod: string       — Selected payment method (e.g. 'PayPal')
 *   itemsPrice:    string       — Subtotal formatted to 2 decimal places
 *   shippingPrice: string       — Shipping cost formatted to 2 decimal places
 *   taxPrice:      string       — Tax (15%) formatted to 2 decimal places
 *   totalPrice:    string       — Grand total formatted to 2 decimal places
 * }
 *
 * CartItem shape:
 * {
 *   _id:          string   — Product ObjectId (used as unique cart item key)
 *   name:         string   — Product name
 *   image:        string   — Product image URL
 *   price:        number   — Unit price
 *   countInStock: number   — Max available quantity (for qty capping)
 *   category:     string|Object — Category name or populated Category object
 *   qty:          number   — Quantity the user chose to add (min 1)
 * }
 *
 * NOTE: CartItem is a frontend-only concept. It is derived from a Product
 * with the `qty` field added. It does NOT exist as a MongoDB collection.
 */

/**
 * Creates the default empty cart state.
 * Matches cartSlice.js initialState when localStorage is empty.
 * @returns {Object}
 */
export const createEmptyCart = () => ({
  cartItems: [],
  shippingAddress: {},
  paymentMethod: 'PayPal',
  itemsPrice: '0.00',
  shippingPrice: '0.00',
  taxPrice: '0.00',
  totalPrice: '0.00',
});

/**
 * Creates an empty CartItem.
 * @returns {Object}
 */
export const createEmptyCartItem = () => ({
  _id: '',
  name: '',
  image: '',
  price: 0,
  countInStock: 0,
  category: '',
  qty: 1,
});
