import { configureStore } from '@reduxjs/toolkit';
import productReducer from './slices/productSlice';
import cartReducer from './slices/cartSlice';
import authReducer from './slices/authSlice';
import orderReducer from './slices/orderSlice';
import dashboardReducer from './slices/dashboardApiSlice';
import categoryReducer from './slices/categorySlice';
import userAdminReducer from './slices/userAdminSlice';
import announcementReducer from './slices/announcementSlice';

const store = configureStore({
  reducer: {
    productList: productReducer,
    cart: cartReducer,
    auth: authReducer,
    order: orderReducer,
    dashboard: dashboardReducer,
    category: categoryReducer,
    userAdmin: userAdminReducer,
    announcement: announcementReducer,
  },
});

export default store;
