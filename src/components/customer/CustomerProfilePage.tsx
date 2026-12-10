import { useEffect, useState } from 'react';
import type { View, Order } from '../../types';
import type { AppProfile } from '../../lib/database';

interface CustomerProfilePageProps {
  onNavigate: (view: View) => void;
  profile: AppProfile | null;
  orders: Order[];
  onSave: (details: { name: string; phone: string; address: string }) => Promise<void>;
}

export default function CustomerProfilePage({ onNavigate, profile, orders, onSave }: CustomerProfilePageProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: profile?.name || '', phone: profile?.phone || '', email: profile?.email || '', address: profile?.address || '' });
  useEffect(() => {
    setForm({ name: profile?.name || '', phone: profile?.phone || '', email: profile?.email || '', address: profile?.address || '' });
  }, [profile]);

  async function handleSave() {
    if (!form.name.trim()) { window.alert('Please enter your name.'); return; }
    setSaving(true);
    try { await onSave({ name: form.name, phone: form.phone, address: form.address }); setEditing(false); window.alert('Profile saved successfully.'); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to save profile.'); }
    finally { setSaving(false); }
  }

  const spent = orders.filter(order => order.status !== 'Cancelled').reduce((sum, order) => sum + order.total, 0);
  const joined = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Manila'}) : '—';

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6"><button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button><span>/</span><span className="text-amber-600">My Profile</span></div>
      <h1 className="text-3xl font-bold text-stone-900 font-display mb-8">My Profile</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div>
          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4"><span className="text-3xl font-bold text-white">{profile?.name?.trim().charAt(0).toUpperCase() || 'U'}</span></div>
            <h2 className="font-bold text-stone-900 text-lg">{profile?.name || 'Your Account'}</h2><p className="text-stone-500 text-sm break-all">{profile?.email || ''}</p><p className="text-xs text-stone-400 mt-1">Member since {joined}</p>
            <div className="grid grid-cols-2 gap-3 mt-5"><div className="bg-amber-50 rounded-xl p-3"><p className="text-2xl font-bold text-amber-600">{orders.length}</p><p className="text-xs text-stone-500">Orders</p></div><div className="bg-amber-50 rounded-xl p-3"><p className="text-lg font-bold text-amber-600">₱{spent.toLocaleString('en-PH',{maximumFractionDigits:2})}</p><p className="text-xs text-stone-500">Spent</p></div></div>
            <span className={`inline-block mt-4 text-xs font-medium px-3 py-1 rounded-full ${profile?.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{profile?.isActive ? 'Active' : 'Inactive'} Account</span>
          </div>
          <div className="mt-4 bg-white rounded-2xl border border-stone-200 overflow-hidden">
            {[{label:'My Orders',icon:'📦',view:'my-orders' as View},{label:'Browse Catalog',icon:'🛍️',view:'catalog' as View},{label:'Shopping Cart',icon:'🛒',view:'cart' as View}].map(link => <button key={link.label} onClick={() => onNavigate(link.view)} className="w-full flex items-center gap-3 px-5 py-3.5 text-sm text-stone-700 hover:bg-amber-50 border-b border-stone-100 last:border-0 text-left"><span>{link.icon}</span><span className="font-medium">{link.label}</span><span className="ml-auto text-stone-400">›</span></button>)}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-stone-200 p-6">
            <div className="flex items-center justify-between mb-6"><h2 className="font-bold text-stone-900 text-lg">Personal Information</h2><button onClick={() => setEditing(value => !value)} className="px-4 py-2 rounded-xl text-sm font-medium bg-amber-50 text-amber-600 border border-amber-200">{editing ? 'Cancel' : 'Edit Profile'}</button></div>
            <div className="space-y-4">
              <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Full Name</label><input value={form.name} onChange={event => setForm(current => ({...current,name:event.target.value}))} readOnly={!editing} className={`w-full border rounded-xl px-4 py-2.5 text-sm ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
              <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Contact Number</label><input type="tel" value={form.phone} onChange={event => setForm(current => ({...current,phone:event.target.value}))} readOnly={!editing} className={`w-full border rounded-xl px-4 py-2.5 text-sm ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
              <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Email Address</label><input value={form.email} readOnly className="w-full border border-stone-200 bg-stone-50 rounded-xl px-4 py-2.5 text-sm text-stone-500" /><p className="text-xs text-stone-400 mt-1">Email is managed by your sign-in account.</p></div>
              <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Delivery Address</label><textarea value={form.address} onChange={event => setForm(current => ({...current,address:event.target.value}))} readOnly={!editing} rows={3} className={`w-full border rounded-xl px-4 py-2.5 text-sm resize-none ${editing ? 'border-amber-300' : 'bg-stone-50 border-stone-200'}`} /></div>
              {editing && <button onClick={handleSave} disabled={saving} className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving ? 'Saving…' : 'Save Changes'}</button>}
            </div>
          </div>
          <div className="mt-4 bg-white rounded-2xl border border-stone-200 p-6"><h2 className="font-bold text-stone-900 mb-4">Account Details</h2><div className="grid grid-cols-2 gap-3 text-sm"><div className="bg-stone-50 rounded-xl p-3"><p className="text-xs text-stone-400">Account Status</p><p className="font-semibold">{profile?.isActive ? 'Active' : 'Inactive'}</p></div><div className="bg-stone-50 rounded-xl p-3"><p className="text-xs text-stone-400">Member Since</p><p className="font-semibold">{joined}</p></div><div className="bg-stone-50 rounded-xl p-3"><p className="text-xs text-stone-400">Account ID</p><p className="font-semibold break-all">{profile?.id || '—'}</p></div><div className="bg-stone-50 rounded-xl p-3"><p className="text-xs text-stone-400">Role</p><p className="font-semibold capitalize">{profile?.role || 'customer'}</p></div></div></div>
        </div>
      </div>
    </div>
  );
}
