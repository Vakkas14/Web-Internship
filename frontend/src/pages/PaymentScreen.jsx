import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { savePaymentMethod } from '../slices/cartSlice';
import CheckoutSteps from '../components/CheckoutSteps';
import { CreditCard, ArrowRight } from 'lucide-react';

const PaymentScreen = () => {
  const { shippingAddress } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  useEffect(() => {
    if (!shippingAddress.address) {
      navigate('/shipping');
    }
  }, [shippingAddress, navigate]);

  const [paymentMethod, setPaymentMethod] = useState('PayPal');

  const dispatch = useDispatch();

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(savePaymentMethod(paymentMethod));
    navigate('/placeorder');
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      <CheckoutSteps step1 step2 step3 />

      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-2xl mt-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Payment Method</h1>

        <form onSubmit={submitHandler} className="space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider ml-1">Select Method</label>
            
            <label className="flex items-center gap-4 p-5 bg-slate-50 dark:bg-slate-900 border-2 border-primary-600 rounded-2xl cursor-pointer transition-all">
              <input
                type="radio"
                className="w-5 h-5 text-primary-600 focus:ring-primary-500"
                name="paymentMethod"
                value="PayPal"
                checked
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="flex items-center gap-3">
                <CreditCard className="h-6 w-6 text-primary-600" />
                <span className="font-bold text-slate-900 dark:text-white">PayPal or Credit Card</span>
              </div>
            </label>
            
            <p className="text-slate-400 text-sm italic ml-2">
              * More payment methods coming soon.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition-all shadow-xl shadow-primary-100"
          >
            Continue to Place Order <ArrowRight className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentScreen;
