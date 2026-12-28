import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus } from 'lucide-react';
import { addToCart, removeFromCart } from '../slices/cartSlice';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const CartScreen = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const reducedMotion = useReducedMotion();
  const userInfo = useSelector((state) => state.auth.userInfo);

  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice } = useSelector(
    (state) => state.cart
  );

  const removeFromCartHandler = (id) => {
    dispatch(removeFromCart(id));
  };

  const checkoutHandler = () => {
    navigate(userInfo ? '/shipping' : '/login?redirect=/shipping');
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
        <ShoppingBag className="h-8 w-8 text-primary-600" />
        Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
          <p className="text-slate-500 dark:text-slate-400 mb-6 text-lg">Your cart is empty</p>
          <Link to="/" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence initial={false}>
            {cartItems.map((item) => (
              <motion.div key={item._id} layout={!reducedMotion} exit={reducedMotion ? undefined : { opacity: 0, x: -12 }} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 flex items-center gap-6 group hover:shadow-lg transition-shadow">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-24 h-24 object-cover rounded-xl"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = `https://placehold.co/200x200/0f172a/0ea5e9?text=IMG`;
                  }}
                />

                <div className="flex-grow">
                  <Link to={`/product/${item._id}`} className="text-lg font-bold text-slate-900 dark:text-white hover:text-primary-600 transition-colors">
                    {item.name}
                  </Link>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">{item.category?.name || item.category}</p>
                </div>
                <div className="flex items-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700">
                  <button 
                    aria-label={'Decrease quantity for ' + item.name}
                    disabled={item.qty <= 1}
                    onClick={() => dispatch(addToCart({ ...item, qty: Math.max(1, item.qty - 1) }))}
                    className="p-2 hover:bg-slate-100 dark:bg-slate-700"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-bold text-slate-900 dark:text-white">{item.qty}</span>
                  <button 
                    aria-label={'Increase quantity for ' + item.name}
                    disabled={item.qty >= item.countInStock}
                    onClick={() => dispatch(addToCart({ ...item, qty: Math.min(item.countInStock, item.qty + 1) }))}
                    className="p-2 hover:bg-slate-100 dark:bg-slate-700"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white w-24 text-right">
                  ${(item.price * item.qty).toFixed(2)}
                </div>
                <button 
                  aria-label={'Remove ' + item.name + ' from bag'}
                  onClick={() => removeFromCartHandler(item._id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl sticky top-24">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Order Summary</h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal ({cartItems.reduce((acc, item) => acc + item.qty, 0)} items)</span>
                  <span>${itemsPrice}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Shipping</span>
                  <span>${shippingPrice}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Tax (15%)</span>
                  <span>${taxPrice}</span>
                </div>
                <div className="h-px bg-slate-100 dark:bg-slate-700"></div>
                <div className="flex justify-between text-2xl font-black text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span>${totalPrice}</span>
                </div>
              </div>
              <button
                disabled={cartItems.length === 0}
                onClick={checkoutHandler}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
              >
                Checkout <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartScreen;
