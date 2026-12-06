import { useState } from 'react';

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    lowStock: true,
    newOrders: true,
    newCustomers: false,
    salesReports: true,
    superAdminSync: true,
  });
  const [currency, setCurrency] = useState('PHP (₱)');
  const [timezone, setTimezone] = useState('Asia/Manila (GMT+8)');
  const [language, setLanguage] = useState('English');

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 font-display">Settings</h1>
        <p className="text-sm text-stone-500 mt-0.5">Beverages — System configuration</p>
      </div>

      {/* Organization info */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 font-display text-lg mb-4">Organization Information</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Organization Name', value: 'Beverages', readOnly: true },
            { label: 'Company', value: 'Drymunch', readOnly: true },
            { label: 'Organization Code', value: 'BVJ-001', readOnly: true },
            { label: 'In-charge', value: 'Perez, Jet Eliseo', readOnly: true },
          ].map(f => (
            <div key={f.label}>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">{f.label}</label>
              <input value={f.value} readOnly={f.readOnly} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm bg-stone-50 text-stone-600" />
            </div>
          ))}
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Description</label>
            <textarea defaultValue="Beverages organization under Drymunch — managing tropical fruit juices, iced tea, bottled water, and powdered drinks." rows={3} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm bg-stone-50 text-stone-600 resize-none" readOnly />
          </div>
        </div>
      </div>

      {/* Notification settings */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 font-display text-lg mb-4">Notification Settings</h2>
        <div className="space-y-4">
          {[
            { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Notify when product stock falls below reorder level' },
            { key: 'newOrders', label: 'New Order Notifications', desc: 'Alert when a new customer order is placed' },
            { key: 'newCustomers', label: 'New Customer Registrations', desc: 'Notify when a new customer registers' },
            { key: 'salesReports', label: 'Daily Sales Reports', desc: 'Receive end-of-day sales summary' },
            { key: 'superAdminSync', label: 'Super Admin Sync Alerts', desc: 'Notify when data is synced to Drymunch Super Admin' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <div>
                <p className="font-semibold text-stone-800 font-display text-sm">{item.label}</p>
                <p className="text-xs text-stone-400 mt-0.5">{item.desc}</p>
              </div>
              <button
                onClick={() => setNotifications(n => ({ ...n, [item.key]: !n[item.key as keyof typeof n] }))}
                className={`w-11 h-6 rounded-full transition-all relative flex-shrink-0 ${notifications[item.key as keyof typeof notifications] ? 'bg-amber-500' : 'bg-stone-300'}`}
              >
                <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all shadow-sm ${notifications[item.key as keyof typeof notifications] ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* System preferences */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 font-display text-lg mb-4">System Preferences</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Currency', value: currency, options: ['PHP (₱)', 'USD ($)', 'SGD (S$)'], setter: setCurrency },
            { label: 'Timezone', value: timezone, options: ['Asia/Manila (GMT+8)', 'UTC (GMT+0)', 'Asia/Singapore (GMT+8)'], setter: setTimezone },
            { label: 'Language', value: language, options: ['English', 'Filipino', 'Cebuano'], setter: setLanguage },
          ].map(pref => (
            <div key={pref.label}>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">{pref.label}</label>
              <select value={pref.value} onChange={e => pref.setter(e.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all">
                {pref.options.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Super Admin connection */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-amber-800 font-display">Drymunch Super Admin Connection</h3>
            <p className="text-amber-700 text-sm mt-1">All Beverages data (products, customers, transactions, inventory, reports) is automatically synced to the Drymunch Super Admin for centralized monitoring and consolidated reports.</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-green-700 font-medium font-display">Connected — Last sync: 2026-09-28 08:30 AM</span>
            </div>
          </div>
        </div>
      </div>

      <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-8 rounded-xl transition-all font-display shadow-sm">
        Save Settings
      </button>
    </div>
  );
}
