import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listUsers, deleteUser, resetUserAdminStatus } from '../slices/userAdminSlice';
import { Loader2, AlertCircle, Trash2, Check, X } from 'lucide-react';

const AdminUserListScreen = () => {
  const dispatch = useDispatch();
  const { users, loading, error, successDelete } = useSelector((state) => state.userAdmin);

  useEffect(() => {
    if (successDelete) {
      dispatch(resetUserAdminStatus());
    }
    dispatch(listUsers());
  }, [dispatch, successDelete]);

  const deleteHandler = (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      dispatch(deleteUser(id));
    }
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Manage Users</h2>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 text-red-700">
          <AlertCircle className="h-5 w-5" /> {error}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-xs tracking-wider">
                  <th className="p-4">ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4 text-center">Admin</th>
                  <th className="p-4 text-center">Seller</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50 dark:bg-slate-900 transition-colors">
                    <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400">{user._id}</td>
                    <td className="p-4 font-medium text-slate-900 dark:text-white">{user.name}</td>
                    <td className="p-4 text-primary-600"><a href={`mailto:${user.email}`}>{user.email}</a></td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        {user.isAdmin ? (
                          <div className="bg-green-100 text-green-700 p-1 rounded-full"><Check className="h-4 w-4" /></div>
                        ) : (
                          <div className="bg-red-100 text-red-700 p-1 rounded-full"><X className="h-4 w-4" /></div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        {user.isSeller ? (
                          <div className="bg-green-100 text-green-700 p-1 rounded-full"><Check className="h-4 w-4" /></div>
                        ) : (
                          <div className="bg-red-100 text-red-700 p-1 rounded-full"><X className="h-4 w-4" /></div>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      {!user.isAdmin && (
                        <button
                          onClick={() => deleteHandler(user._id)}
                          className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserListScreen;
