import { useState } from 'react';
import axios from 'axios';
import { Send } from 'lucide-react';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState(false);

  const submitHandler = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const { data } = await axios.post('/api/newsletter', { email });
      setStatus({ type: 'success', message: data.message });
      setEmail('');
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.response?.data?.message || 'Could not subscribe right now',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-primary-600 rounded-3xl p-8 md:p-16 relative overflow-hidden my-20">
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-black/10 rounded-full blur-3xl"></div>

      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="text-center lg:text-left">
          <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
            Join the Tech Revolution
          </h2>
          <p className="text-primary-100 text-lg max-w-md">
            Subscribe to get exclusive deals, early access to new products, and tech news delivered to your inbox.
          </p>
        </div>

        <form onSubmit={submitHandler} className="w-full max-w-md flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              className="flex-grow bg-white dark:bg-slate-800 px-6 py-4 rounded-2xl font-medium focus:ring-4 focus:ring-primary-400/30 outline-none border-none transition-all"
              required
            />
            <button
              type="submit"
              disabled={busy}
              className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl shadow-black/20 disabled:opacity-60"
            >
              {busy ? 'Joining…' : 'Subscribe'} <Send className="h-5 w-5" />
            </button>
          </div>
          {status.message && (
            <p
              role="status"
              className={`text-sm font-medium ${status.type === 'error' ? 'text-red-100' : 'text-white'}`}
            >
              {status.message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default Newsletter;
