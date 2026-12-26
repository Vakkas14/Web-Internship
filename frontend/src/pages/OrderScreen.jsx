import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getOrderDetails, payOrder, deliverOrder } from '../slices/orderSlice';
import { MapPin, CreditCard, ShoppingBag, CheckCircle2, AlertCircle, Loader2, Calendar } from 'lucide-react';

const OrderScreen = () => {
  const { id: orderId } = useParams();
  const dispatch = useDispatch();

  const { order, loading, error, loadingPay, loadingDeliver, errorPay, errorDeliver } = useSelector((state) => state.order);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getOrderDetails(orderId));
  }, [dispatch, orderId]);

  if (error && !loading) return <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</div>;
  if (loading || order?._id !== orderId) return <div role="status" className="flex justify-center py-20">Loading order…</div>;

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">Order Summary</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
            ID: <span className="text-primary-600 font-bold">#{order._id}</span>
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
          <Calendar className="h-5 w-5 text-slate-400" />
          <div className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm mb-12">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-2">
          Order Status
        </h2>
        <div className="relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 dark:bg-slate-700 rounded-full"></div>
          <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary-600 rounded-full transition-all duration-500`} style={{ width: order.isDelivered ? '100%' : order.isPaid ? '50%' : '0%' }}></div>
          
          <div className="relative flex justify-between">
            {/* Placed */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold z-10 shadow-lg shadow-primary-600/20">
                1
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-sm">Placed</span>
            </div>

            {/* Paid */}
            <div className="flex flex-col items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold z-10 transition-colors ${order.isPaid ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>
                2
              </div>
              <span className={`font-bold text-sm ${order.isPaid ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>Paid</span>
            </div>

            {/* Delivered */}
            <div className="flex flex-col items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold z-10 transition-colors ${order.isDelivered ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>
                3
              </div>
              <span className={`font-bold text-sm ${order.isDelivered ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>Delivered</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary-600" /> Shipping
            </h2>
            <div className="space-y-4">
              <div className="text-slate-600 dark:text-slate-300 font-medium">
                <p className="text-slate-900 dark:text-white font-bold mb-1">{order.user.name}</p>
                <p className="text-primary-600 text-sm mb-4">{order.user.email}</p>
                <p>{order.shippingAddress.address}, {order.shippingAddress.city}</p>
                <p>{order.shippingAddress.postalCode}, {order.shippingAddress.country}</p>
              </div>
              {order.isDelivered ? (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-3 text-sm font-bold">
                  <CheckCircle2 className="h-5 w-5" /> Delivered on {new Date(order.deliveredAt).toLocaleDateString()}
                </div>
              ) : (
                <div className="bg-amber-50 text-amber-700 p-4 rounded-xl flex items-center gap-3 text-sm font-bold">
                  <AlertCircle className="h-5 w-5" /> Not Delivered
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-primary-600" /> Payment
            </h2>
            <div className="space-y-4">
              <div className="text-slate-600 dark:text-slate-300 font-medium">
                <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full text-sm">
                  {order.paymentMethod}
                </span>
              </div>
              {order.isPaid ? (
                <div className="bg-green-50 text-green-700 p-4 rounded-xl flex items-center gap-3 text-sm font-bold">
                  <CheckCircle2 className="h-5 w-5" /> Paid on {new Date(order.paidAt).toLocaleDateString()}
                </div>
              ) : (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 text-sm font-bold">
                  <AlertCircle className="h-5 w-5" /> Not Paid
                </div>
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-primary-600" /> Order Items
            </h2>
            <div className="space-y-4">
              {order.orderItems.map((item, index) => (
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
                    <Link to={item.product ? `/product/${item.product}` : '/'} className="text-slate-900 dark:text-white font-bold hover:text-primary-600">
                      {item.name}
                    </Link>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{item.qty} x ${item.price} = <span className="font-bold text-slate-900 dark:text-white">${(item.qty * item.price).toFixed(2)}</span></p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl sticky top-24">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Items</span>
                <span>${order.itemsPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Shipping</span>
                <span>${order.shippingPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                <span>Tax</span>
                <span>${order.taxPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-slate-900 dark:text-white mb-6">
                <span>Total</span>
                <span>${order.totalPrice.toFixed(2)}</span>
              </div>
              
              {(errorPay || errorDeliver) && <p role="alert" className="mb-3 text-sm text-red-700">{errorPay || errorDeliver}</p>}
              {!order.isPaid && userInfo?.isAdmin && (
                <button
                  type="button"
                  className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all disabled:opacity-50"
                  disabled={loadingPay}
                  onClick={() => dispatch(payOrder(orderId))}
                >
                  {loadingPay ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Mark as Paid'}
                </button>
              )}
              
              {order.canDeliver && order.isPaid && !order.isDelivered && (
                <button
                  type="button"
                  className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 disabled:opacity-50 mt-4"
                  disabled={loadingDeliver}
                  onClick={() => dispatch(deliverOrder(orderId))}
                >
                  {loadingDeliver ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Mark as Delivered'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderScreen;
