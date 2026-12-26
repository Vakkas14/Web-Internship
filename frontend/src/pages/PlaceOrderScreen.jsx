import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, resetOrder } from '../slices/orderSlice';
import { clearCartItems } from '../slices/cartSlice';
import CheckoutSteps from '../components/CheckoutSteps';
import { MapPin, CreditCard, ShoppingBag, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const PlaceOrderScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cart = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const orderCreate = useSelector((state) => state.order);
  const { order, success, error, loading } = orderCreate;

  useEffect(() => {
    if (success) {
      navigate(`/order/${order._id}`);
      dispatch(resetOrder());
      dispatch(clearCartItems());
      sessionStorage.removeItem('pendingCheckout');
    }
    // eslint-disable-next-line
  }, [navigate, success]);

  const placeOrderHandler = () => {
    if (!userInfo) {
      navigate('/login?redirect=/placeorder');
      return;
    }
    const orderItems = cart.cartItems.map(({ _id, qty }) => ({ product: _id, qty }));
    const payload = { orderItems, shippingAddress: cart.shippingAddress, paymentMethod: cart.paymentMethod };
    const signature = JSON.stringify([userInfo._id, payload]);
    const pending = JSON.parse(sessionStorage.getItem('pendingCheckout'));
    const checkoutId = pending?.signature === signature ? pending.checkoutId : crypto.randomUUID();
    sessionStorage.setItem('pendingCheckout', JSON.stringify({ signature, checkoutId }));
    dispatch(createOrder({ ...payload, checkoutId }));
  };

  return (
    <div className="max-w-6xl mx-auto py-8">
      <CheckoutSteps step1 step2 step3 step4 />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary-600" /> Shipping
            </h2>
            <div className="text-slate-600 dark:text-slate-300 font-medium">
              <p>{cart.shippingAddress.address}</p>
              <p>{cart.shippingAddress.city}, {cart.shippingAddress.postalCode}</p>
              <p>{cart.shippingAddress.country}</p>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary-600" /> Payment Method
            </h2>
            <div className="text-slate-600 dark:text-slate-300 font-medium">
              <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
                {cart.paymentMethod}
              </span>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-primary-600" /> Order Items
            </h2>
            {cart.cartItems.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400">Your cart is empty</p>
            ) : (
              <div className="space-y-4">
                {cart.cartItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-4 py-4 border-b border-slate-50 last:border-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-16 h-16 object-cover rounded-xl" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://placehold.co/200x200/0f172a/0ea5e9?text=IMG`;
                      }}
                    />
                    <div className="flex-grow">
                      <Link to={`/product/${item._id}`} className="text-slate-900 dark:text-white font-bold hover:text-primary-600">
                        {item.name}
                      </Link>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.qty} x ${item.price} = <span className="font-bold text-slate-900 dark:text-white">${(item.qty * item.price).toFixed(2)}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl sticky top-24">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Items</span>
                <span>${cart.itemsPrice}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Shipping</span>
                <span>${cart.shippingPrice}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Tax</span>
                <span>${cart.taxPrice}</span>
              </div>
              <div className="h-px bg-slate-100 dark:bg-slate-700"></div>
              <div className="flex justify-between text-2xl font-black text-slate-900 dark:text-white">
                <span>Total</span>
                <span>${cart.totalPrice}</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-2 text-red-700 mb-6 text-sm font-medium">
                <AlertCircle className="h-5 w-5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={cart.cartItems.length === 0 || loading}
              onClick={placeOrderHandler}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><ArrowRight className="h-5 w-5" /> Place Order</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceOrderScreen;
