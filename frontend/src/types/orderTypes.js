/**
 * Order — Frontend Model
 *
 * Represents a placed order returned from POST /api/orders and GET /api/orders/:id.
 * Used by PlaceOrderScreen, OrderScreen, and ProfileScreen.
 *
 * Top-level Order shape:
 * {
 *   _id:             string          — MongoDB ObjectId
 *   user:            string|Object   — User ObjectId or populated { name, email }
 *   orderItems:      OrderItem[]     — Snapshot of purchased items at time of order
 *   shippingAddress: ShippingAddress — Delivery address
 *   paymentMethod:   string          — e.g. 'PayPal'
 *   paymentResult:   PaymentResult   — Gateway response (populated after payment)
 *   itemsPrice:      number          — Subtotal
 *   taxPrice:        number          — Tax amount
 *   shippingPrice:   number          — Shipping cost
 *   totalPrice:      number          — Grand total
 *   isPaid:          boolean         — Has the order been paid?
 *   paidAt:          string          — ISO date string (if paid)
 *   isDelivered:     boolean         — Has the order been delivered?
 *   deliveredAt:     string          — ISO date string (if delivered)
 *   createdAt:       string          — ISO date string
 *   updatedAt:       string          — ISO date string
 * }
 *
 * OrderItem shape:
 * {
 *   name:    string   — Product name (snapshot copy)
 *   qty:     number   — Quantity purchased
 *   image:   string   — Product image URL (snapshot copy)
 *   price:   number   — Unit price at time of purchase (snapshot copy)
 *   product: string   — Reference to Product ObjectId
 * }
 *
 * ShippingAddress shape:
 * {
 *   address:    string
 *   city:       string
 *   postalCode: string
 *   country:    string
 * }
 *
 * PaymentResult shape:
 * {
 *   id:            string   — Payment gateway transaction ID
 *   status:        string   — Gateway status string
 *   update_time:   string   — Gateway update timestamp
 *   email_address: string   — Payer email from gateway
 * }
 */

/**
 * Creates a default empty ShippingAddress.
 * @returns {Object}
 */
export const createEmptyShippingAddress = () => ({
  address: '',
  city: '',
  postalCode: '',
  country: '',
});

/**
 * Creates a default empty PaymentResult.
 * @returns {Object}
 */
export const createEmptyPaymentResult = () => ({
  id: '',
  status: '',
  update_time: '',
  email_address: '',
});

/**
 * Creates a default empty OrderItem.
 * @returns {Object}
 */
export const createEmptyOrderItem = () => ({
  name: '',
  qty: 1,
  image: '',
  price: 0,
  product: '',
});

/**
 * Creates a default empty Order.
 * Matches orderSlice.js initialState shape for `order: {}`.
 * @returns {Object}
 */
export const createEmptyOrder = () => ({
  _id: '',
  user: '',
  orderItems: [],
  shippingAddress: createEmptyShippingAddress(),
  paymentMethod: '',
  paymentResult: createEmptyPaymentResult(),
  itemsPrice: 0,
  taxPrice: 0,
  shippingPrice: 0,
  totalPrice: 0,
  isPaid: false,
  paidAt: '',
  isDelivered: false,
  deliveredAt: '',
  createdAt: '',
  updatedAt: '',
});
