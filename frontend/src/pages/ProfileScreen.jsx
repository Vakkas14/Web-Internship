import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateUserProfile } from '../slices/authSlice';
import axios from 'axios';
import { User, Mail, Lock, ShieldCheck, ShoppingBag, Eye, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProfileScreen = () => {
  const [name, setName] = useState(null);
  const [email, setEmail] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [success, setSuccess] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const dispatch = useDispatch();

  const { userInfo, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!userInfo) return;
    const fetchMyOrders = async () => {
      try {
        const { data } = await axios.get('/api/orders/myorders', {
          headers: { Authorization: `Bearer ${userInfo.token}` }
        });
        setOrders(data);
        setLoadingOrders(false);
      } catch (err) {
        console.error(err);
        setLoadingOrders(false);
      }
    };

    fetchMyOrders();
  }, [userInfo]);

  const submitHandler = async (event) => {
    event.preventDefault();
    setMessage(null);
    setSuccess(false);
    if (password !== confirmPassword) {
      setMessage('Passwords do not match');
      return;
    }
    const action = await dispatch(updateUserProfile({ name: name ?? userInfo.name, email: email ?? userInfo.email, password }));
    if (updateUserProfile.fulfilled.match(action)) {
      setName(null);
      setEmail(null);
      setPassword('');
      setConfirmPassword('');
      setSuccess(action.payload.pendingEmail ? 'Check your email to confirm the change.' : 'Profile updated.');
    }
  };

  if (!userInfo) return <Link to="/login?redirect=/profile">Sign in to view your profile</Link>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="lg:col-span-1">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-xl">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8">User Profile</h2>
          
          {(message || error) && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700 mb-6 text-sm font-medium">
              <AlertCircle className="h-5 w-5" /> {message || error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3 text-green-700 mb-6 text-sm font-medium">
              <CheckCircle2 className="h-5 w-5" /> {success}
            </div>
          )}

          <form onSubmit={submitHandler} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider ml-1">Name</label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all"
                  value={name ?? userInfo.name}
                  onChange={(e) => setName(e.target.value)}
                />
                <User className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider ml-1">Email</label>
              <div className="relative">
                <input
                  type="email"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all"
                  value={email ?? userInfo.email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider ml-1">New Password</label>
              <div className="relative">
                <input
                  type="password"
                  placeholder="Leave blank to keep same"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider ml-1">Confirm Password</label>
              <div className="relative">
                <input
                  type="password"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 rounded-2xl focus:ring-2 focus:ring-primary-500 transition-all"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <ShieldCheck className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Update Profile'}
            </button>
          </form>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm min-h-full">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-3">
            <ShoppingBag className="h-8 w-8 text-primary-600" /> My Orders
          </h2>

          {loadingOrders ? (
            <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-slate-300" /></div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-slate-500 dark:text-slate-400 mb-4">You haven't placed any orders yet.</p>
              <Link to="/" className="text-primary-600 font-bold hover:underline">Start Shopping</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-700">
                    <th className="pb-4 font-bold text-slate-400 uppercase tracking-wider text-xs">ID</th>
                    <th className="pb-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Date</th>
                    <th className="pb-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Total</th>
                    <th className="pb-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Paid</th>
                    <th className="pb-4 font-bold text-slate-400 uppercase tracking-wider text-xs">Delivered</th>
                    <th className="pb-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {orders.map((order) => (
                    <tr key={order._id} className="group">
                      <td className="py-4 text-sm font-bold text-slate-900 dark:text-white">#{order._id.substring(0, 8)}...</td>
                      <td className="py-4 text-sm text-slate-500 dark:text-slate-400">{order.createdAt.substring(0, 10)}</td>
                      <td className="py-4 text-sm font-black text-slate-900 dark:text-white">${order.totalPrice.toFixed(2)}</td>
                      <td className="py-4">
                        {order.isPaid ? (
                          <span className="text-green-600 bg-green-50 px-2 py-1 rounded-full text-[10px] font-black uppercase">Yes</span>
                        ) : (
                          <span className="text-red-600 bg-red-50 px-2 py-1 rounded-full text-[10px] font-black uppercase">No</span>
                        )}
                      </td>
                      <td className="py-4">
                        {order.isDelivered ? (
                          <span className="text-green-600 bg-green-50 px-2 py-1 rounded-full text-[10px] font-black uppercase">Yes</span>
                        ) : (
                          <span className="text-amber-600 bg-amber-50 px-2 py-1 rounded-full text-[10px] font-black uppercase">No</span>
                        )}
                      </td>
                      <td className="py-4 text-right">
                        <Link to={`/order/${order._id}`} className="inline-flex p-2 bg-slate-50 dark:bg-slate-900 text-slate-400 rounded-lg hover:bg-primary-600 hover:text-white transition-all">
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileScreen;
