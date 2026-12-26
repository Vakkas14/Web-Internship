import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { X, Check } from 'lucide-react';
import axios from 'axios';
import { Shop, money } from '../shop';
import { addToCart } from '../slices/cartSlice';
import ProductMedia from './ProductMedia';

export default function Storefront({ children }) {
  const user = useSelector((state) => state.auth.userInfo);
  const items = useSelector((state) => state.cart.cartItems);
  const dispatch = useDispatch();
  const [wishlist, setWishlist] = useState(null);
  const owner = user?._id || 'guest';
  const ready = wishlist?.owner === owner;
  const saved = ready ? wishlist.ids : [];
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState('');
  const dialog = useRef(null);
  const timer = useRef();
  const location = useLocation();

  function notify(message) {
    clearTimeout(timer.current);
    setNotice(message);
    timer.current = setTimeout(() => setNotice(''), 3000);
  }
  useEffect(() => {
    dialog.current?.close();
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    let active = true;
    const read = async () => {
      try {
        const ids = user
          ? (await axios.get('/api/products/saved', { headers: { Authorization: 'Bearer ' + user.token } }))
              .data
          : JSON.parse(localStorage.getItem('forma-saved') || '[]');
        if (active) setWishlist({owner, ids});
      } catch {
        if (active) {
          setWishlist({owner, ids: []});
          notify('Could not load saved items');
        }
      }
    };
    read();
    return () => {
      active = false;
    };
  }, [user, owner]);
  async function toggle(id) {
    if (pending || !ready) return;
    setPending(true);
    const exists = saved.includes(id);
    const next = exists ? saved.filter((value) => value !== id) : [...saved, id];
    try {
      if (user)
        await axios({
          url: '/api/products/' + id + '/saved',
          method: exists ? 'delete' : 'put',
          headers: { Authorization: 'Bearer ' + user.token },
        });
      else localStorage.setItem('forma-saved', JSON.stringify(next));
      setWishlist(current => current?.owner === owner ? {owner, ids: next} : current);
      notify(exists ? 'Removed from saved items' : 'Saved to your wishlist');
    } catch {
      notify('Could not update saved items');
    } finally {
      setPending(false);
    }
  }
  function add(product) {
    const qty = (items.find((item) => item._id === product._id)?.qty || 0) + 1;
    dialog.current?.close();
    if (qty > product.countInStock) return notify('Stock limit reached');
    dispatch(addToCart({ ...product, qty }));
    notify(product.name + ' added to bag');
  }
  function show(product) {
    setPreview(product);
    dialog.current.showModal();
  }
  return (
    <Shop.Provider value={{ saved, toggle, add, show, ready, pending }}>
      {children}
      <dialog
        ref={dialog}
        className="preview"
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        aria-label="Product preview"
      >
        {preview && (
          <div>
            <button
              className="circle close"
              aria-label="Close preview"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
            <ProductMedia key={preview._id} product={preview} initialModel />
            <div className="preview-info">
              <Link to={'/product/' + preview._id}>
                {preview.name} ↗<small>{money(preview.price)}</small>
              </Link>
              <button className="pill" disabled={!preview.countInStock} onClick={() => add(preview)}>
                {preview.countInStock ? 'Add to bag' : 'Sold out'}
              </button>
            </div>
          </div>
        )}
      </dialog>
      {notice && (
        <div className="toast" role="status">
          <Check size={18} />
          {notice}
          {notice.endsWith('added to bag') && <Link to="/cart">View bag</Link>}
        </div>
      )}
    </Shop.Provider>
  );
}
