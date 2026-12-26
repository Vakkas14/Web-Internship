import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Package, Plus } from 'lucide-react';

const empty = { name: '', brand: '', price: '', countInStock: '', description: '', category: '', image: '', modelUrl: '' };
const textFields = [
  ['name', 'Name', 'text', true], ['brand', 'Brand', 'text', false],
  ['price', 'Price', 'number', true], ['countInStock', 'Stock', 'number', true],
  ['image', 'Image URL', 'text', false], ['modelUrl', 'GLB model URL', 'text', false],
];
const fieldClass = 'w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-600';
const buttonClass = 'inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 font-bold text-white hover:bg-primary-700 disabled:opacity-50';

export default function AdminProductListScreen({ seller = false }) {
  const { userInfo } = useSelector((state) => state.auth);
  const sellerId = seller ? userInfo._id : undefined;
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [revision, setRevision] = useState(0);
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      axios.get('/api/products', { params: { pageNumber: page, seller: sellerId }, signal: controller.signal }),
      axios.get('/api/categories', { signal: controller.signal }),
    ]).then(([catalog, groups]) => {
      setProducts(catalog.data.products);
      setPages(catalog.data.pages);
      setCategories(groups.data);
      if (page > catalog.data.pages) setPage(catalog.data.pages);
    }).catch((failure) => {
      if (!axios.isCancel(failure)) setError(failure.response?.data?.message || failure.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [page, revision, sellerId]);

  const auth = () => ({ Authorization: 'Bearer ' + userInfo.token });

  function edit(product) {
    setError(null);
    setForm(product ? {
      ...empty, ...product, category: product.category?._id || '', modelUrl: product.modelUrl || '',
    } : { ...empty });
  }

  async function upload(file, isModel) {
    if (!file) return;
    const contentType = isModel ? 'model/gltf-binary' : file.type;
    const response = await axios.post('/api/media', file, {
      headers: { ...auth(), 'Content-Type': contentType },
    });
    return response.data.url;
  }

  async function save(event) {
    event.preventDefault();
    const files = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const photo = files.get('photo');
      const model = files.get('model');
      if (!form.image && !photo.size) throw new Error('Choose a product photo or enter its URL');
      const payload = {
        name: form.name, brand: form.brand, price: Number(form.price), countInStock: Number(form.countInStock),
        description: form.description, category: form.category || null,
        image: photo.size ? await upload(photo, false) : form.image,
        modelUrl: model.size ? await upload(model, true) : form.modelUrl || null,
      };
      const config = { headers: auth() };
      if (form._id) await axios.put('/api/products/' + form._id, payload, config);
      else await axios.post('/api/products', payload, config);
      setForm(null);
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(failure.response?.data?.message || failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(product) {
    if (!window.confirm('Delete ' + product.name + '?')) return;
    setBusy(true);
    setError(null);
    try {
      await axios.delete('/api/products/' + product._id, { headers: auth() });
      setRevision((value) => value + 1);
    } catch (failure) {
      setError(failure.response?.data?.message || failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 text-3xl font-black">
          <Package aria-hidden="true" className="size-8 text-primary-600" /> {seller ? 'My Products' : 'Manage Products'}
        </h1>
        <button type="button" className={buttonClass} onClick={() => edit()} disabled={busy}>
          <Plus aria-hidden="true" className="size-5" /> Create Product
        </button>
      </div>
      {error && <p role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
      {form && (
        <form key={form._id || 'new'} onSubmit={save} className="mb-8 grid gap-4 rounded-2xl border border-slate-200 p-5 dark:border-slate-700 sm:grid-cols-2">
          {textFields.map(([name, label, type, required]) => (
            <label key={name} className="grid content-start gap-1 text-sm font-medium">
              {label}
              <input className={fieldClass} type={type} required={required}
                min={type === 'number' ? 0 : undefined} step={name === 'price' ? '0.01' : undefined}
                value={form[name]} onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
            </label>
          ))}
          <label className="grid gap-1 text-sm font-medium">Upload photo
            <input className={fieldClass} type="file" name="photo" accept="image/jpeg,image/png,image/webp" />
          </label>
          <label className="grid gap-1 text-sm font-medium">Upload 3D model
            <input className={fieldClass} type="file" name="model" accept=".glb,model/gltf-binary" />
          </label>
          <label className="grid content-start gap-1 text-sm font-medium">Category
            <select className={fieldClass} value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option value="">Uncategorized</option>
              {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">Description
            <textarea className={fieldClass} rows={3} value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <div className="flex gap-4">
            <button className={buttonClass} disabled={busy}>{busy ? 'Saving…' : 'Save Product'}</button>
            <button type="button" disabled={busy} onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? <p role="status">Loading products…</p> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm dark:bg-slate-800">
              <tr>{['Product', 'Price', 'Stock', 'Category', 'Actions'].map((column) => (
                <th key={column} scope="col" className="p-4">{column}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {!products.length && <tr><td colSpan={5} className="p-4">No products found.</td></tr>}
              {products.map((product) => (
                <tr key={product._id}>
                  <td className="p-4 font-medium"><Link to={'/product/' + product._id}>{product.name}</Link></td>
                  <td className="p-4">${product.price.toFixed(2)}</td>
                  <td className="p-4">{product.countInStock}</td>
                  <td className="p-4">{product.category?.name || 'Uncategorized'}</td>
                  <td className="whitespace-nowrap p-4">
                    <button type="button" disabled={busy} onClick={() => edit(product)} className="mr-4 font-semibold text-primary-600">Edit</button>
                    <button type="button" disabled={busy} onClick={() => remove(product)} className="font-semibold text-red-600">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Product pages" className="mt-4 flex items-center gap-4">
          <button disabled={page === 1} onClick={() => setPage(page - 1)} className={buttonClass}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)} className={buttonClass}>Next</button>
        </nav>
      )}
    </section>
  );
}
