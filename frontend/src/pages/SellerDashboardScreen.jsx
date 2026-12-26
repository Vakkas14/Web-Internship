import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchSellerDashboard } from '../slices/dashboardApiSlice';
import { Loader2, AlertCircle, DollarSign, ShoppingBag, Box, Package, ClipboardList } from 'lucide-react';

const SellerDashboardScreen = () => {
  const dispatch = useDispatch();
  const { sellerData, loading, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchSellerDashboard());
  }, [dispatch]);

  return (
    <div className="container mx-auto">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Seller Dashboard</h2>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      ) : sellerData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-primary-50 p-4 rounded-xl"><DollarSign className="h-8 w-8 text-primary-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Revenue</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">${sellerData.totalSales.toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-amber-50 p-4 rounded-xl"><ShoppingBag className="h-8 w-8 text-amber-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Orders</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{sellerData.totalOrders}</p>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4">
              <div className="bg-green-50 p-4 rounded-xl"><Box className="h-8 w-8 text-green-600" /></div>
              <div>
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase">Total Products</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{sellerData.totalProducts}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Link to="/seller/productlist" className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow group flex flex-col items-center text-center gap-4">
                <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-full group-hover:bg-primary-50 transition-colors">
                  <Package className="h-10 w-10 text-slate-400 group-hover:text-primary-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Manage My Products</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Add, edit, or remove your inventory.</p>
                </div>
             </Link>
             
             <Link to="/seller/orderlist" className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow group flex flex-col items-center text-center gap-4">
                <div className="bg-slate-50 dark:bg-slate-900 p-6 rounded-full group-hover:bg-primary-50 transition-colors">
                  <ClipboardList className="h-10 w-10 text-slate-400 group-hover:text-primary-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">View Vendor Orders</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Check orders containing your products.</p>
                </div>
             </Link>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default SellerDashboardScreen;
