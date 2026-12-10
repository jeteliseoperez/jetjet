import { useState } from 'react';

type Preferences = {
  lowStock: boolean;
  newOrders: boolean;
  newCustomers: boolean;
  salesReports: boolean;
  currency: string;
  timezone: string;
  language: string;
};

const DEFAULTS: Preferences = {
  lowStock: true, newOrders: true, newCustomers: false, salesReports: true,
  currency: 'PHP (₱)', timezone: 'Asia/Manila (GMT+8)', language: 'English',
};

function loadSettings(): Preferences {
  try {
    const stored = localStorage.getItem('drymunch-admin-preferences');
    return stored ? { ...DEFAULTS, ...JSON.parse(stored) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Preferences>(loadSettings);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setSettings(current => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function saveSettings() {
    try {
      localStorage.setItem('drymunch-admin-preferences', JSON.stringify(settings));
      setSaved(true);
      window.alert('Settings saved in this browser.');
    } catch {
      window.alert('This browser did not allow settings to be saved.');
    }
  }

  const notifications = [
    { key: 'lowStock' as const, label: 'Low Stock Alerts', description: 'Show alerts when a product is at or below its reorder level.' },
    { key: 'newOrders' as const, label: 'New Order Notifications', description: 'Show a notification when a customer places an order.' },
    { key: 'newCustomers' as const, label: 'New Customer Registrations', description: 'Show a notification when a customer account is registered.' },
    { key: 'salesReports' as const, label: 'Daily Sales Reports', description: 'Enable a daily sales summary preference.' },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <div><h1 className="text-2xl font-bold text-stone-900 font-display">Settings</h1><p className="text-sm text-stone-500 mt-0.5">Application preferences for this browser.</p></div>
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 text-lg mb-2">Organization</h2>
        <p className="text-sm text-stone-600">Drymunch</p>
        <p className="text-xs text-stone-400 mt-1">This storefront is connected to the Supabase project for your Drymunch application.</p>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 text-lg mb-4">Notification Preferences</h2>
        <div className="space-y-4">{notifications.map(item=><div key={item.key} className="flex items-center justify-between gap-4 py-2"><div><p className="font-semibold text-stone-800 text-sm">{item.label}</p><p className="text-xs text-stone-400 mt-0.5">{item.description}</p></div><button type="button" role="switch" aria-checked={settings[item.key]} onClick={()=>update(item.key,!settings[item.key])} className={`w-11 h-6 rounded-full relative flex-shrink-0 ${settings[item.key]?'bg-amber-500':'bg-stone-300'}`}><span className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${settings[item.key]?'left-6':'left-1'}`} /></button></div>)}</div>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 p-6">
        <h2 className="font-bold text-stone-900 text-lg mb-4">System Preferences</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Currency</label><select value={settings.currency} onChange={event=>update('currency',event.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm"><option>PHP (₱)</option><option>USD ($)</option><option>SGD (S$)</option></select></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Timezone</label><select value={settings.timezone} onChange={event=>update('timezone',event.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm"><option>Asia/Manila (GMT+8)</option><option>UTC (GMT+0)</option><option>Asia/Singapore (GMT+8)</option></select></div>
          <div><label className="block text-xs font-semibold text-stone-500 uppercase mb-1.5">Language</label><select value={settings.language} onChange={event=>update('language',event.target.value)} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm"><option>English</option><option>Filipino</option><option>Cebuano</option></select></div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3"><p className="text-xs text-stone-400">Preferences are stored in this browser and do not change account or order data.</p><button onClick={saveSettings} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-8 rounded-xl">{saved?'Saved':'Save Settings'}</button></div>
    </div>
  );
}
