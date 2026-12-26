import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import { Provider } from 'react-redux';
import store from './store';
import { observeSession } from './apiSession';
import { sessionChanged } from './slices/authSlice';
import App from './App.jsx';
import './index.css';

if (import.meta.env.VITE_API_BASE_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, '');
}

observeSession((session) => store.dispatch(sessionChanged(session)));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
