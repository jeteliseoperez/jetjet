import { useState } from 'react';

export default function AdminProfilePage() {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: 'Jet Eliseo Perez',
    email: 'jet.perez@drymunch.com',
    contact: '+63 917 000 0001',
    role: 'Admin',
    org: 'Beverages',
  });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 font-display">Admin Profile</h1>
        <p className="text-sm text-stone-500 mt-0.5">Beverages — Profile management</p>
      </div>

      {/* Profile header */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-500 rounded-2xl p-6 text-white flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center flex-shrink-0">
          <span className="text-3xl font-bold font-display">JP</span>
        </div>
        <div>
          <p className="text-amber-200 text-xs font-display uppercase tracking-widest mb-1">Admin — Beverages</p>
          <h2 className="text-2xl font-bold font-display">{form.name}</h2>
          <p className="text-amber-200 text-sm">{form.email}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full font-display">{form.role}</span>
            <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full font-display">{form.org}</span>
          </div>
        </div>
      </div>

      {/* Profile details */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-stone-900 font-display text-lg">Personal Information</h2>
          <button
            onClick={() => setEditing(!editing)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${editing ? 'bg-stone-100 text-stone-600' : 'bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100'}`}
          >
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Full Name', key: 'name' },
            { label: 'Email Address', key: 'email' },
            { label: 'Contact Number', key: 'contact' },
            { label: 'Role', key: 'role', readOnly: true },
            { label: 'Organization', key: 'org', readOnly: true },
          ].map(f => (
            <div key={f.key} className={f.key === 'org' ? 'col-span-2' : ''}>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">{f.label}</label>
              <input
                value={form[f.key as keyof typeof form]}
                onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                readOnly={f.readOnly || !editing}
                className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-all ${
                  f.readOnly || !editing ? 'bg-stone-50 text-stone-600 border-stone-200' : 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-100'
                }`}
              />
            </div>
          ))}
        </div>

        {editing && (
          <button
            onClick={() => setEditing(false)}
            className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all font-display"
          >
            Save Changes
          </button>
        )}
      </div>

      {/* Change password */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 font-display text-lg mb-4">Security</h2>
        <div className="space-y-3">
          {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
            <div key={label}>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">{label}</label>
              <input type="password" placeholder="••••••••" className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
            </div>
          ))}
          <button className="bg-stone-900 hover:bg-stone-800 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all font-display">
            Update Password
          </button>
        </div>
      </div>

      {/* System info */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 font-display text-lg mb-4">System Access</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Staff ID', value: 'STF-B001' },
            { label: 'Access Level', value: 'Full Admin' },
            { label: 'Last Login', value: '2026-09-28 08:30 AM' },
            { label: 'Organization', value: 'Beverages' },
            { label: 'Reporting To', value: 'Drymunch Super Admin' },
            { label: 'Account Status', value: 'Active' },
          ].map(row => (
            <div key={row.label} className="bg-stone-50 rounded-xl p-3">
              <p className="text-stone-400 text-xs">{row.label}</p>
              <p className="font-semibold text-stone-800 font-display text-sm mt-0.5">{row.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
