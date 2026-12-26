import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Storefront from './components/Storefront';
import '@fontsource-variable/dm-sans';
import './storefront.css';
import Footer from './components/Footer';
import HomeScreen from './pages/HomeScreen';
import ProductScreen from './pages/ProductScreen';
import CartScreen from './pages/CartScreen';
import LoginScreen from './pages/LoginScreen';
import RegisterScreen from './pages/RegisterScreen';
import ShippingScreen from './pages/ShippingScreen';
import PaymentScreen from './pages/PaymentScreen';
import PlaceOrderScreen from './pages/PlaceOrderScreen';
import OrderScreen from './pages/OrderScreen';
import ProfileScreen from './pages/ProfileScreen';
import AdminRoute from './components/AdminRoute';
import SellerRoute from './components/SellerRoute';
const AdminDashboardScreen = lazy(() => import('./pages/AdminDashboardScreen'));
const AdminUserListScreen = lazy(() => import('./pages/AdminUserListScreen'));
const AdminCategoryListScreen = lazy(() => import('./pages/AdminCategoryListScreen'));
const AdminAnnouncementListScreen = lazy(() => import('./pages/AdminAnnouncementListScreen'));
const AdminProductListScreen = lazy(() => import('./pages/AdminProductListScreen'));
const AdminOrderListScreen = lazy(() => import('./pages/AdminOrderListScreen'));
const SellerDashboardScreen = lazy(() => import('./pages/SellerDashboardScreen'));
const SellerOrderListScreen = lazy(() => import('./pages/SellerOrderListScreen'));

const App = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Storefront>
          <Header />
          <main className="wrap flex-grow py-7">
            <Suspense
              fallback={
                <p role="status" className="py-8">
                  Loading…
                </p>
              }
            >
              <Routes>
                <Route path="/" element={<HomeScreen />} />
                <Route path="/search/:keyword" element={<HomeScreen />} />
                <Route path="/page/:pageNumber" element={<HomeScreen />} />
                <Route path="/search/:keyword/page/:pageNumber" element={<HomeScreen />} />
                <Route path="/product/:id" element={<ProductScreen />} />
                <Route path="/cart" element={<CartScreen />} />
                <Route path="/login" element={<LoginScreen />} />
                <Route path="/register" element={<RegisterScreen />} />
                <Route path="/shipping" element={<ShippingScreen />} />
                <Route path="/payment" element={<PaymentScreen />} />
                <Route path="/placeorder" element={<PlaceOrderScreen />} />
                <Route path="/order/:id" element={<OrderScreen />} />
                <Route path="/profile" element={<ProfileScreen />} />

                {/* Seller Routes */}
                <Route path="" element={<SellerRoute />}>
                  <Route path="/seller/dashboard" element={<SellerDashboardScreen />} />
                  <Route path="/seller/productlist" element={<AdminProductListScreen seller />} />
                  <Route path="/seller/orderlist" element={<SellerOrderListScreen />} />
                </Route>

                {/* Admin Routes */}
                <Route path="" element={<AdminRoute />}>
                  <Route path="/admin/dashboard" element={<AdminDashboardScreen />} />
                  <Route path="/admin/userlist" element={<AdminUserListScreen />} />
                  <Route path="/admin/categorylist" element={<AdminCategoryListScreen />} />
                  <Route path="/admin/announcementlist" element={<AdminAnnouncementListScreen />} />
                  <Route path="/admin/productlist" element={<AdminProductListScreen />} />
                  <Route path="/admin/orderlist" element={<AdminOrderListScreen />} />
                </Route>
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </Storefront>
      </div>
    </Router>
  );
};

export default App;
