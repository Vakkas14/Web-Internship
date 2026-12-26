/**
 * Payment — Frontend Type (FRONTEND ONLY)
 *
 * Represents payment-related data used in the checkout UI flow.
 * This is a FRONTEND-ONLY type. There is NO corresponding MongoDB collection
 * or Mongoose model. Payment information after processing is stored inside
 * Order.paymentResult (see orderTypes.js).
 *
 * PaymentMethod shape (used in PaymentScreen.jsx):
 * {
 *   method: string   — Selected payment method (e.g. 'PayPal', 'Stripe')
 * }
 *
 * The list of supported payment methods for the UI:
 */

/** @type {string[]} Available payment method options shown in PaymentScreen */
export const PAYMENT_METHODS = ['PayPal'];

/**
 * The default payment method pre-selected in the UI.
 * Matches cartSlice.js initialState paymentMethod.
 * @type {string}
 */
export const DEFAULT_PAYMENT_METHOD = 'PayPal';

/**
 * Creates a default empty payment method selection object.
 * @returns {Object}
 */
export const createEmptyPayment = () => ({
  method: DEFAULT_PAYMENT_METHOD,
});

/**
 * StripePaymentIntent — Frontend Type
 * Represents Stripe's checkout response.
 *
 * Shape:
 * {
 *   clientSecret:     string
 *   paymentIntentId:  string
 *   status:           string
 *   amount:           number
 * }
 */
export const createEmptyStripePaymentIntent = () => ({
  clientSecret: '',
  paymentIntentId: '',
  status: '',
  amount: 0,
});
