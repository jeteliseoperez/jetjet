import { useEffect, useState } from 'react';
import type { AppProfile } from '../../lib/database';

interface AdminProfilePageProps {
  profile: AppProfile | null;
  onSave: (details: { name: string; phone: string; address: string }) => Promise<void>;
  onUpdatePassword: (password: string) => Promise<void>;
}

export default function AdminProfilePage({ profile, onSave, onUpdatePassword }: AdminProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: profile?.name || '', phone: profile?.phone || '', address: profile?.address || '' });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => setForm({ name: profile?.name || '', phone: profile?.phone || '', address: profile?.address || '' }), [profile]);

  async function saveProfile() {
    if (!form.name.trim()) { window.alert('Enter your name first.'); return; }
    setSaving(true);
    try { await onSave(form); setEditing(false); window.alert('Profile saved.'); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to save profile.'); }
    finally { setSaving(false); }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    if (newPassword.length < 6) { window.alert('Use at least 6 characters for your password.'); return; }
    if (newPassword !== confirmPassword) { window.alert('The passwords do not match.'); return; }
    setPasswordBusy(true);
    try { await onUpdatePassword(newPassword); setNewPassword(''); setConfirmPassword(''); window.alert('Password updated successfully.'); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to update password.'); }
    finally { setPasswordBusy(false); }
  }

  const joined = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Manila'}) : '—';
  const role = profile?.role || 'admin';

  return (
    <div className="space-y-6 max-w-3xl">
      <div><h1 className="text-2xl font-bold text-stone-900 font-display">Admin Profile</h1><p className="text-sm text-stone-500 mt-0.5">Manage your own account information and password.</p></div>
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 rounded-2xl p-6 text-white flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center flex-shrink-0"><span className="text-3xl font-bold">{profile?.name?.trim().charAt(0).toUpperCase() || 'A'}</span></div>
        <div><p className="text-amber-100 text-xs uppercase tracking-widest mb-1">{role} Account</p><h2 className="text-2xl font-bold">{profile?.name || 'Administrator'}</h2><p className="text-amber-100 text-sm">{profile?.email || ''}</p><span className="inline-block mt-2 bg-white/20 text-white text-xs px-2 py-1 rounded-full capitalize">{role}</span></div>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex items-center justify-between mb-5"><h2 className="font-bold text-stone-900 text-lg">Personal Information</h2><button onClick={() => setEditing(value => !value)} className="px-4 py-2 rounded-xl text-sm font-medium bg-amber-50 text-amber-600 border border-amber-200">{editing ? 'Cancel' : 'Edit Profile'}</button></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Full Name</label><input value={form.name} readOnly={!editing} onChange={event => setForm(current => ({...current,name:event.target.value}))} className={`w-full border rounded-xl px-4 py-2.5 text-sm ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Email Address</label><input value={profile?.email || ''} readOnly className="w-full border border-stone-200 bg-stone-50 rounded-xl px-4 py-2.5 text-sm text-stone-500" /></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Contact Number</label><input value={form.phone} readOnly={!editing} onChange={event => setForm(current => ({...current,phone:event.target.value}))} className={`w-full border rounded-xl px-4 py-2.5 text-sm ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Delivery / Office Address</label><input value={form.address} readOnly={!editing} onChange={event => setForm(current => ({...current,address:event.target.value}))} className={`w-full border rounded-xl px-4 py-2.5 text-sm ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
        </div>
        {editing && <button onClick={saveProfile} disabled={saving} className="w-full mt-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving ? 'Saving…' : 'Save Changes'}</button>}
      </div>
      <form onSubmit={savePassword} className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 text-lg mb-2">Change Password</h2>
        <p className="text-xs text-stone-400 mb-4">Choose a new password for this signed-in account.</p>
        <div className="space-y-3">
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">New Password</label><input type="password" autoComplete="new-password" minLength={6} required value={newPassword} onChange={event => setNewPassword(event.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Confirm New Password</label><input type="password" autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <button type="submit" disabled={passwordBusy} className="bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white font-bold py-2.5 px-6 rounded-xl text-sm">{passwordBusy ? 'Updating…' : 'Update Password'}</button>
        </div>
      </form>
      <div className="bg-white rounded-2xl border border-stone-200 p-6"><h2 className="font-bold text-stone-900 text-lg mb-4">Account Details</h2><div className="grid grid-cols-2 gap-3 text-sm">
        {[{label:'Account ID',value:profile?.id || '—'},{label:'Role',value:role},{label:'Member Since',value:joined},{label:'Status',value:profile?.isActive ? 'Active' : 'Inactive'}].map(row => <div key={row.label} className="bg-stone-50 rounded-xl p-3"><p className="text-xs text-stone-400">{row.label}</p><p className="font-semibold break-all">{row.value}</p></div>)}
      </div></div>
    </div>
  );
}
