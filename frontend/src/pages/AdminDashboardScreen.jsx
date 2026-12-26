import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminDashboard } from '../slices/dashboardApiSlice';
import { Loader2, AlertCircle, DollarSign, Users, ShoppingBag, Box } from 'lucide-react';

const AdminDashboardScreen = () => {
  const dispatch = useDispatch();
  const { adminData, loading, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchAdminDashboard());
  }, [dispatch]);

  return (
    <div className="container mx-auto">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Admin Dashboard</h2>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      ) : adminData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-primary-50 p-4 rounded-xl"><DollarSign className="h-8 w-8 text-primary-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Revenue</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">${adminData.totalSales.toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-blue-50 p-4 rounded-xl"><Users className="h-8 w-8 text-blue-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Users</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{adminData.totalUsers}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-amber-50 p-4 rounded-xl"><ShoppingBag className="h-8 w-8 text-amber-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Orders</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{adminData.totalOrders}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-green-50 p-4 rounded-xl"><Box className="h-8 w-8 text-green-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Products</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{adminData.totalProducts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
             <h3 className="text-xl font-bold mb-4">Daily Sales</h3>
             {adminData.dailySales.length === 0 ? (
               <p>No sales data yet.</p>
             ) : (
               <div className="space-y-4">
                 {adminData.dailySales.map(sale => (
                   <div key={sale._id} className="flex justify-between items-center border-b pb-2">
                     <span className="font-medium text-slate-700 dark:text-slate-200">{sale._id}</span>
                     <span className="font-bold text-primary-600">${sale.sales.toFixed(2)}</span>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </>
      ) : null}
    </div>
  );
};

export default AdminDashboardScreen;
