import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listCategories, createCategory, deleteCategory, resetCategoryStatus } from '../slices/categorySlice';
import { Loader2, AlertCircle, Plus, Trash2 } from 'lucide-react';

const AdminCategoryListScreen = () => {
  const dispatch = useDispatch();
  const { categories, loading, error, successCreate, successDelete } = useSelector((state) => state.category);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (successCreate || successDelete) dispatch(resetCategoryStatus());
    dispatch(listCategories());
  }, [dispatch, successCreate, successDelete]);

  const submitHandler = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    const action = await dispatch(createCategory({ name, description }));
    if (createCategory.fulfilled.match(action)) {
      setName('');
      setDescription('');
    }
  };

  const deleteHandler = (id) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      dispatch(deleteCategory(id));
    }
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Manage Categories</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="text-xl font-bold mb-4">Add Category</h3>
            <form onSubmit={submitHandler} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g. Electronics"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Short description..."
                  rows="3"
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-primary-600 text-white font-bold py-2.5 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Plus className="h-5 w-5" /> Add Category</>}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          {error && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700 mb-6">
              <AlertCircle className="h-5 w-5" /> {error}
            </div>
          )}

          {loading && categories.length === 0 ? (
            <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-xs tracking-wider">
                      <th className="p-4">Name</th>
                      <th className="p-4">Description</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {categories.length === 0 ? (
                      <tr><td colSpan="3" className="p-4 text-center text-slate-500 dark:text-slate-400">No categories found.</td></tr>
                    ) : (
                      categories.map((category) => (
                        <tr key={category._id} className="hover:bg-slate-50 dark:bg-slate-900 transition-colors">
                          <td className="p-4 font-bold text-slate-900 dark:text-white">{category.name}</td>
                          <td className="p-4 text-slate-500 dark:text-slate-400">{category.description || '-'}</td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => deleteHandler(category._id)}
                              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                              title="Delete Category"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminCategoryListScreen;
