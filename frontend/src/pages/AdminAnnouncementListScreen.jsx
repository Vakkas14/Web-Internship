import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { listAnnouncements, createAnnouncement, deleteAnnouncement, updateAnnouncement, resetAnnouncementStatus } from '../slices/announcementSlice';
import { Loader2, AlertCircle, Plus, Trash2, Power } from 'lucide-react';

const AdminAnnouncementListScreen = () => {
  const dispatch = useDispatch();
  const { announcements, loading, error, successCreate, successDelete } = useSelector((state) => state.announcement);
  
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState('announcement');
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (successCreate || successDelete) dispatch(resetAnnouncementStatus());
    dispatch(listAnnouncements());
  }, [dispatch, successCreate, successDelete]);

  const submitHandler = async (event) => {
    event.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const action = await dispatch(createAnnouncement({ title, message, type, isActive }));
    if (createAnnouncement.fulfilled.match(action)) {
      setTitle('');
      setMessage('');
      setType('announcement');
      setIsActive(false);
    }
  };

  const deleteHandler = (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      dispatch(deleteAnnouncement(id));
    }
  };

  const toggleActiveHandler = (announcement) => {
    dispatch(updateAnnouncement({ id: announcement._id, isActive: !announcement.isActive }));
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8">Manage Announcements</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="text-xl font-bold mb-4">Add Announcement</h3>
            <form onSubmit={submitHandler} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g. Summer Sale!"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Message</label>
                <textarea
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Details..."
                  rows="3"
                ></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full border-slate-200 dark:border-slate-600 rounded-xl px-4 py-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="announcement">Announcement</option>
                  <option value="sale">Sale</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500 border-slate-300 dark:border-slate-500"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  Set as Active (Disables others)
                </label>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-primary-600 text-white font-bold py-2.5 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 mt-4"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Plus className="h-5 w-5" /> Add</>}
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

          {loading && announcements.length === 0 ? (
            <div className="flex justify-center py-20"><Loader2 className="h-10 w-10 animate-spin text-primary-600" /></div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold uppercase text-xs tracking-wider">
                      <th className="p-4">Status</th>
                      <th className="p-4">Title</th>
                      <th className="p-4">Type</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {announcements.length === 0 ? (
                      <tr><td colSpan="4" className="p-4 text-center text-slate-500 dark:text-slate-400">No announcements found.</td></tr>
                    ) : (
                      announcements.map((announcement) => (
                        <tr key={announcement._id} className="hover:bg-slate-50 dark:bg-slate-900 transition-colors">
                          <td className="p-4">
                             {announcement.isActive ? (
                               <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full uppercase">Active</span>
                             ) : (
                               <span className="bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs font-bold px-2 py-1 rounded-full uppercase">Inactive</span>
                             )}
                          </td>
                          <td className="p-4 font-bold text-slate-900 dark:text-white">
                             <div>{announcement.title}</div>
                             <div className="font-normal text-slate-500 dark:text-slate-400 text-xs truncate max-w-[200px] mt-1">{announcement.message}</div>
                          </td>
                          <td className="p-4 uppercase text-xs font-bold text-slate-500 dark:text-slate-400">{announcement.type}</td>
                          <td className="p-4 text-right flex justify-end gap-2">
                            <button
                              onClick={() => toggleActiveHandler(announcement)}
                              className={`p-2 rounded-lg transition-colors ${announcement.isActive ? 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:bg-slate-600' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                              title={announcement.isActive ? 'Deactivate' : 'Activate'}
                            >
                              <Power className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => deleteHandler(announcement._id)}
                              className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                              title="Delete"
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

export default AdminAnnouncementListScreen;
