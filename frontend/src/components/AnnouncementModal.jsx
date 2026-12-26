import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getActiveAnnouncement } from '../slices/announcementSlice';
import { X, Bell, Tag } from 'lucide-react';

const AnnouncementModal = () => {
  const dispatch = useDispatch();
  const { activeAnnouncement } = useSelector((state) => state.announcement);
  const [dismissed, setDismissed] = useState(null);

  useEffect(() => {
    dispatch(getActiveAnnouncement());
  }, [dispatch]);

  const id = activeAnnouncement?._id;
  if (!id || dismissed === id || sessionStorage.getItem('announcement_closed_' + id)) return null;

  const closeHandler = () => {
    setDismissed(id);
    sessionStorage.setItem('announcement_closed_' + id, 'true');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <button 
          onClick={closeHandler}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:bg-slate-700 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-8 text-center flex flex-col items-center">
          <div className={`p-4 rounded-full mb-6 ${activeAnnouncement.type === 'sale' ? 'bg-amber-100 text-amber-600' : 'bg-primary-100 text-primary-600'}`}>
            {activeAnnouncement.type === 'sale' ? <Tag className="w-10 h-10" /> : <Bell className="w-10 h-10" />}
          </div>
          
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">{activeAnnouncement.title}</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-lg">
            {activeAnnouncement.message}
          </p>
          
          <button 
            onClick={closeHandler}
            className="mt-8 px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors w-full sm:w-auto"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementModal;
