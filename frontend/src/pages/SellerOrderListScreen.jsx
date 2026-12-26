import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Loader2, AlertCircle, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

const SellerOrderListScreen = ({ admin = false }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    const controller = new AbortController();
    const fetchSellerOrders = async () => {
      try {
        const config = {
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get(admin ? '/api/orders' : '/api/orders/seller', config);
        setOrders(data);
        setLoading(false);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };
    fetchSellerOrders();
    return () => controller.abort();
  }, [admin, userInfo]);

  return (
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">{admin ? 'Manage Orders' : 'My Vendor Orders'}</h2>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-xs tracking-wider">
                  <th className="p-4">ID</th>
                  <th className="p-4">User</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Paid</th>
                  <th className="p-4">Delivered</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {orders.length === 0 ? (
                  <tr><td colSpan="7" className="p-4 text-center text-slate-500 dark:text-slate-400">{admin ? 'No orders have been placed.' : 'No orders found containing your products.'}</td></tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50 dark:bg-slate-900 transition-colors">
                      <td className="p-4 font-bold text-primary-600">#{order._id.slice(-8)}</td>
                      <td className="p-4 font-medium text-slate-900 dark:text-white">{order.user && order.user.name}</td>
                      <td className="p-4 text-slate-500 dark:text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="p-4 font-bold text-slate-900 dark:text-white">${order.totalPrice.toFixed(2)}</td>
                      <td className="p-4">
                        {order.isPaid ? (
                          <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full w-fit">
                            <CheckCircle2 className="h-4 w-4" /> <span className="text-xs font-bold">Yes</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-full w-fit">
                            <XCircle className="h-4 w-4" /> <span className="text-xs font-bold">No</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        {order.isDelivered ? (
                          <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded-full w-fit">
                            <CheckCircle2 className="h-4 w-4" /> <span className="text-xs font-bold">Yes</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded-full w-fit">
                            <XCircle className="h-4 w-4" /> <span className="text-xs font-bold">No</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <Link
                          to={`/order/${order._id}`}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-700 hover:bg-primary-100 rounded-lg font-bold transition-colors text-xs"
                        >
                          <Eye className="h-4 w-4" /> Details
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerOrderListScreen;
