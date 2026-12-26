import { useState, useEffect, useContext } from 'react';
import { Shop, money } from '../shop';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchProductDetails } from '../slices/productSlice';
import { addToCart } from '../slices/cartSlice';
import ProductMedia from '../components/ProductMedia';
import { Star, ChevronLeft, Minus, Plus, ShoppingBag, Truck, Heart } from 'lucide-react';

const ProductScreen = () => {
  const [qty, setQty] = useState(1);
  const { id } = useParams();
  const { saved, toggle, ready, pending } = useContext(Shop);
  const inBag = useSelector(state => state.cart.cartItems.find(item => item._id === id)?.qty || 0);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { product, loading, error } = useSelector((state) => state.productList);

  useEffect(() => {
    dispatch(fetchProductDetails(id));
  }, [dispatch, id]);

  const limit = Math.max(0,(product?.countInStock ?? 1)-inBag);
  const quantity = Math.min(qty, limit);
  const addToCartHandler = () => {
    if (quantity) dispatch(addToCart({ ...product, qty: quantity + inBag }));
    navigate('/cart');
  };

  if (error && !loading) return <div className="bg-red-50 text-red-700 p-4 rounded-xl">{error}</div>;
  if (loading || product?._id !== id) return <div role="status" className="flex justify-center py-20">Loading product…</div>;

  return (
    <>
      <Link to="/" className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary-600 mb-8 transition-colors font-medium">
        <ChevronLeft className="h-5 w-5" /> Back to Store
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
        <ProductMedia key={product._id} product={product} />

        <div className="flex flex-col">
          <div className="mb-8">
            <span className="text-primary-600 font-bold uppercase tracking-[0.2em] text-sm mb-2 block">
              {product.category?.name || product.category}
            </span>
            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tight leading-tight">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-6">
              {product.numReviews>0 && <><div className="flex items-center gap-1 text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < Math.floor(product.rating) ? 'fill-current' : 'text-slate-200'}`} />
                ))}
              </div>
              <span className="text-slate-400 font-medium">({product.numReviews} Reviews)</span>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-600"></div></>}
              <span className={`font-bold ${product.countInStock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>

            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg mb-8">
              {product.description}
            </p>

            <div className="text-4xl font-black text-slate-900 dark:text-white mb-10">
              {money(product.price)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 mb-8 border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-xs">Quantity</span>
              <div className="flex items-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl overflow-hidden">
                <button 
                  onClick={() => setQty(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-slate-50 dark:bg-slate-900 transition-colors"
                  aria-label="Decrease quantity" disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-bold text-slate-900 dark:text-white">{quantity}</span>
                <button 
                  onClick={() => setQty(Math.min(limit, quantity + 1))}
                  className="p-3 hover:bg-slate-50 dark:bg-slate-900 transition-colors"
                  aria-label="Increase quantity" disabled={quantity >= limit}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              onClick={addToCartHandler}
              disabled={product.countInStock === 0}
              className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-primary-700 transition-all shadow-xl shadow-primary-200 disabled:opacity-50 disabled:shadow-none"
            >
              <ShoppingBag className="h-6 w-6" /> {quantity ? 'Add to bag' : inBag ? 'View bag' : 'Sold out'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <Truck className="h-5 w-5 text-primary-600" />
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Free Shipping</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">On orders over $100</p>
              </div>
            </div>
            <button className="flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] text-sm font-semibold" disabled={!ready||pending} aria-pressed={saved.includes(id)} onClick={()=>toggle(id)}>
              <Heart size={19} fill={saved.includes(id)?'currentColor':'none'}/>{saved.includes(id)?'Saved':'Save item'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductScreen;
