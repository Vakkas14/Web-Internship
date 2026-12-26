import { Link, useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Heart, ShoppingBag, UserRound, Search, Moon, Sun, ChevronDown, Box, Menu } from 'lucide-react';
import { useState, useContext, useEffect } from 'react';
import { logout } from '../slices/authSlice';
import { Shop } from '../shop';

export default function Header() {
  const user = useSelector((state) => state.auth.userInfo);
  const count = useSelector((state) => state.cart.cartItems.reduce((n, i) => n + i.qty, 0));
  const { saved } = useContext(Shop);
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));
  const [params] = useSearchParams();
  const { keyword } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  useEffect(() => {
    function close(event) {
      document.querySelectorAll('header details[open]').forEach((menu) => {
        if (event.key === 'Escape' || !menu.contains(event.target) || event.target.closest('a,button'))
          menu.open = false;
      });
    }
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', close);
    };
  }, []);
  const navigation = (
    <>
      <Link to="/?shop=all">Shop all</Link>
      <Link to="/?sort=latest">New arrivals</Link>
      <Link to="/?studio=1">
        <Box size={17} />
        3D Studio
      </Link>
    </>
  );
  const search = params.get('q') || keyword || '';
  return (
    <header className="mast">
      <div className="wrap topbar">
        <details className="mobile-menu">
          <summary aria-label="Menu">
            <Menu />
          </summary>
          <nav>{navigation}</nav>
        </details>
        <Link className="brand" to="/">
          <i />
          <i />
          <i />
          Forma
        </Link>
        <nav className="desktop">{navigation}</nav>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const query = new FormData(event.currentTarget).get('q').trim();
            navigate(query ? '/?q=' + encodeURIComponent(query) : '/?shop=all');
          }}
        >
          <Search size={19} />
          <input
            type="search"
            key={search}
            name="q"
            defaultValue={search}
            placeholder="Search products"
            aria-label="Search products"
            maxLength={100}
          />
        </form>
        <button
          aria-label="Switch theme"
          onClick={() => {
            document.documentElement.classList.toggle('dark', !dark);
            localStorage.theme = dark ? 'light' : 'dark';
            setDark(!dark);
          }}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <Link to="/?saved=1" aria-label="Wishlist" className="relative">
          <Heart />
          {saved.length > 0 && <b>{saved.length}</b>}
        </Link>
        <Link to="/cart" aria-label={'Bag, ' + count + ' items'} className="relative">
          <ShoppingBag />
          <b>{count}</b>
        </Link>
        {user ? (
          <details>
            <summary>
              <UserRound />
              <ChevronDown size={14} />
            </summary>
            <nav>
              <Link to="/profile">Profile & orders</Link>
              {user.isSeller && (
                <>
                  <Link to="/seller/dashboard">Seller dashboard</Link>
                  <Link to="/seller/productlist">My products</Link>
                  <Link to="/seller/orderlist">Vendor orders</Link>
                </>
              )}
              {user.isAdmin &&
                ['dashboard', 'productlist', 'orderlist', 'userlist', 'categorylist', 'announcementlist'].map(
                  (path, i) => (
                    <Link key={path} to={'/admin/' + path}>
                      {['Admin dashboard', 'Products', 'Orders', 'Users', 'Categories', 'Announcements'][i]}
                    </Link>
                  ),
                )}
              <button
                onClick={() => {
                  dispatch(logout());
                  navigate('/');
                }}
              >
                Sign out
              </button>
            </nav>
          </details>
        ) : (
          <Link className="account" to="/login" aria-label="Sign in">
            <UserRound />
            <span>Sign in</span>
          </Link>
        )}
      </div>
    </header>
  );
}
