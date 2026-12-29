import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { UserCog, Save, LogOut, KeyRound, ShieldCheck, Loader2 } from 'lucide-react';
import { AdminPageHeader, AdminCard } from '../components/AdminUI.jsx';
import { fetchCurrentUser, logoutUser } from '../../../store/slices/authSlice.js';
import apiClient from '../../../services/apiClient.js';

export default function AdminProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setProfileSaving(true);
    try {
      await apiClient.patch('/users/me', { name: name.trim(), phone: phone.trim() });
      await dispatch(fetchCurrentUser());
      setStatusMsg('Admin profile updated in MongoDB Atlas.');
      window.setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update admin profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation password do not match.');
      return;
    }
    setPasswordSaving(true);
    try {
      await apiClient.patch('/users/me/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatusMsg('Password updated securely and session token refreshed.');
      window.setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update password');
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-[#1F2937]">
      <AdminPageHeader
        eyebrow="ACCOUNT SECURITY"
        title="Admin Profile"
        description="Manage administrator identity details, session controls, and password credentials."
        actions={
          <button
            type="button"
            onClick={() => dispatch(logoutUser())}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        }
      />

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}
      {statusMsg && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-semibold text-orange-800">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identity Summary */}
        <AdminCard title="Identity & Session" className="lg:col-span-4">
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-white shadow-xs">
                <UserCog className="h-7 w-7" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-[#1F2937]">{user?.name}</p>
                <p className="truncate text-slate-600">{user?.email}</p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F97316]">
                  <ShieldCheck className="h-3 w-3" /> Role: {user?.role}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FC] p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Session Security
              </p>
              <p className="text-slate-600">Authentication: HttpOnly JWT Cookie</p>
              <p className="truncate font-mono text-[11px] text-slate-500">
                ID: {user?._id}
              </p>
            </div>
          </div>
        </AdminCard>

        {/* Account Settings */}
        <div className="space-y-6 lg:col-span-8">
          <AdminCard title="Account Settings" subtitle="Update display name and contact number">
            <form onSubmit={handleSaveProfile} className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Full Name *</label>
                <input
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F97316] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  {profileSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          </AdminCard>

          <AdminCard
            title="Password Management"
            subtitle="Requires current password verification (min 8 chars, upper, lower & numeric)"
            action={<KeyRound className="h-4 w-4 text-[#F97316]" />}
          >
            <form onSubmit={handleChangePassword} className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Current Password *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">New Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-[#1F2937]">Confirm New Password *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm outline-none focus:border-[#F97316]"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1F2937] bg-[#080D1B] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
                >
                  {passwordSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <KeyRound className="h-4 w-4 text-[#F97316]" />
                  )}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
