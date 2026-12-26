import { useState, useContext, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, ArrowDownUp, X } from 'lucide-react';
import axios from 'axios';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import AnnouncementModal from '../components/AnnouncementModal';
import { Shop } from '../shop';

export default function HomeScreen() {
  const { keyword, pageNumber } = useParams();
  const [params, setParams] = useSearchParams();
  const { saved, ready } = useContext(Shop);
  const [catalog, setCatalog] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [filters, setFilters] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    axios
      .get('/api/products/catalog', { signal: controller.signal })
      .then(({ data }) => setCatalog(data))
      .catch((error) => {
        if (!axios.isCancel(error)) setFailed(true);
      });
    return () => controller.abort();
  }, [retry]);
  const query = params.get('q') || keyword || '';
  const studio = params.has('studio');
  const wishlist = params.has('saved');
  const category = params.get('category') || 'All';
  const sort = params.get('sort') || 'featured';
  const ceiling = Number(params.get('max')) || Infinity;
  const stock = params.has('stock');
  const home = !wishlist && !studio && !query && !pageNumber && !params.has('shop') && sort !== 'latest';
  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next, { preventScrollReset: true });
  }
  if (failed)
    return (
      <div className="empty">
        Couldn't load the collection.{' '}
        <button
          onClick={() => {
            setFailed(false);
            setRetry(retry + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!catalog || (wishlist && !ready))
    return <div className="skeleton" role="status" aria-label="Loading collection" />;
  const available = catalog.filter((p) => (!wishlist || saved.includes(p._id)) && (!studio || p.modelUrl));
  const categories = ['All', ...new Set(available.map((p) => p.category?.name).filter(Boolean))];
  const products = available.filter(
    (p) =>
      [p.name, p.brand, p.category?.name, p.description]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (category === 'All' || p.category?.name === category) &&
      p.price <= ceiling &&
      (!stock || p.countInStock > 0),
  );
  if (sort === 'low') products.sort((a, b) => a.price - b.price);
  if (sort === 'high') products.sort((a, b) => b.price - a.price);
  if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
  if (sort === 'latest') products.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const pages = Math.ceil(products.length / 8);
  const page = Math.max(1, Math.min(pages, Number(params.get('page') || pageNumber) || 1));
  const heading = wishlist
    ? 'Wishlist'
    : studio
      ? '3D Studio'
      : query
        ? 'Results for “' + query + '”'
        : sort === 'latest'
          ? 'New arrivals'
          : home
            ? 'Explore products'
            : 'Shop all';
  return (
    <>
      <AnnouncementModal />
      {home && <Hero products={catalog} />}
      <section className="catalog" id="latest-products">
        <div className="tools">
          <h2>{heading}</h2>
          <button className="control" aria-expanded={filters} onClick={() => setFilters(!filters)}>
            <SlidersHorizontal />
            Filters{(stock || ceiling < Infinity) && ' •'}
          </button>
          <label className="control">
            <ArrowDownUp />
            <select aria-label="Sort products" value={sort} onChange={(e) => change('sort', e.target.value)}>
              <option value="featured">Featured</option>
              <option value="latest">Newest</option>
              <option value="low">Price ↑</option>
              <option value="high">Price ↓</option>
              <option value="rating">Top rated</option>
            </select>
            <ChevronDown />
          </label>
        </div>
        {filters && (
          <div className="filters">
            <label>
              <input type="checkbox" checked={stock} onChange={() => change('stock', stock ? '' : '1')} /> In
              stock only
            </label>
            <select
              aria-label="Price range"
              value={params.get('max') || ''}
              onChange={(e) => change('max', e.target.value)}
            >
              <option value="">All prices</option>
              {[100, 200, 400].map((n) => (
                <option key={n} value={n}>
                  Up to ${n}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                const next = new URLSearchParams(params);
                for (const key of ['max', 'stock', 'category', 'page']) next.delete(key);
                setParams(next);
              }}
            >
              <X size={15} />
              Reset
            </button>
          </div>
        )}
        <div className="chips">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => change('category', c === 'All' ? '' : c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="tiles">
          {products.slice((page - 1) * 8, page * 8).map((p) => (
            <ProductCard key={p._id} product={p} studio={studio} />
          ))}
        </div>
        {!products.length && (
          <div className="empty">
            {wishlist && !saved.length ? 'Tap a heart to save a product here.' : 'No matching products.'}{' '}
            <Link to="/?shop=all">Browse all products</Link>
          </div>
        )}
        {pages > 1 && (
          <div className="chips">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                aria-pressed={i + 1 === page}
                onClick={() => {
                  change('page', String(i + 1));
                  document.querySelector('.catalog').scrollIntoView();
                }}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
