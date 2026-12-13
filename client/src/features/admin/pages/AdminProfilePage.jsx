import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { UserCog, Save, LogOut } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '../components/AdminUI.jsx';
import { fetchCurrentUser, logoutUser } from '../../../store/slices/authSlice.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiClient.patch('/users/me', { name, phone });
      await dispatch(fetchCurrentUser());
      setStatusMsg('Admin profile updated in MongoDB.');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update admin profile');
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="ACCOUNT SECURITY"
        title="Admin Profile"
        description="Manage your administrator profile and active authenticated session."
        actions={
          <button
            type="button"
            onClick={() => dispatch(logoutUser())}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        }
      />

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {statusMsg && <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">{statusMsg}</div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <AdminCard title="Identity &amp; Role" className="lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-500 text-lg font-bold text-white">
              <UserCog className="h-7 w-7" />
            </div>
            <div className="text-xs">
              <p className="text-base font-bold text-slate-900">{user?.name}</p>
              <p className="text-slate-600">{user?.email}</p>
              <span className="mt-1.5 inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700">
                Role: {user?.role}
              </span>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500">
            Account ID: {user?._id}
          </p>
        </AdminCard>

        <AdminCard title="Update Profile" className="lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500" />
            </div>
            <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600">
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </form>
        </AdminCard>
      </div>
    </div>
  );
}
