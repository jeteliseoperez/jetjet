import { useState } from 'react';
import type { View } from '../../types';
import { CUSTOMERS } from '../../data';

interface CustomerProfilePageProps {
  onNavigate: (view: View) => void;
}

export default function CustomerProfilePage({ onNavigate }: CustomerProfilePageProps) {
  const customer = CUSTOMERS[0];
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: customer.name,
    contact: customer.contact,
    email: customer.email,
    address: customer.address,
  });

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
        <span>/</span>
        <span className="text-amber-600 font-medium">My Profile</span>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 font-display mb-8">My Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-3xl font-bold text-white font-display">
                {customer.name.charAt(0)}
              </span>
            </div>
            <h2 className="font-bold text-stone-900 font-display text-lg">{customer.name}</h2>
            <p className="text-stone-500 text-sm">{customer.email}</p>
            <p className="text-xs text-stone-400 mt-1">Customer since {customer.joinDate}</p>

            <div className="grid grid-cols-2 gap-3 mt-5">
              <div className="bg-amber-50 rounded-xl p-3">
                <p className="text-2xl font-bold text-amber-600 font-display">{customer.totalOrders}</p>
                <p className="text-xs text-stone-500">Orders</p>
              </div>
              <div className="bg-amber-50 rounded-xl p-3">
                <p className="text-xl font-bold text-amber-600 font-display">₱{customer.totalSpending.toLocaleString()}</p>
                <p className="text-xs text-stone-500">Spent</p>
              </div>
            </div>

            <div className="mt-4">
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-green-100 text-green-700 font-display">
                {customer.status} Account
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div className="mt-4 bg-white rounded-2xl border border-stone-200 overflow-hidden">
            {[
              { label: 'My Orders', icon: '📦', view: 'my-orders' as View },
              { label: 'Browse Catalog', icon: '🛍️', view: 'catalog' as View },
              { label: 'Shopping Cart', icon: '🛒', view: 'cart' as View },
            ].map(link => (
              <button
                key={link.label}
                onClick={() => onNavigate(link.view)}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-sm text-stone-700 hover:bg-amber-50 hover:text-amber-700 transition-colors border-b border-stone-100 last:border-0 text-left"
              >
                <span>{link.icon}</span>
                <span className="font-medium">{link.label}</span>
                <svg className="w-4 h-4 ml-auto text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        {/* Profile form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-stone-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-stone-900 font-display text-lg">Personal Information</h2>
              <button
                onClick={() => setEditing(!editing)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  editing
                    ? 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    : 'bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Full Name', key: 'name', type: 'text' },
                { label: 'Contact Number', key: 'contact', type: 'tel' },
                { label: 'Email Address', key: 'email', type: 'email' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">
                    {field.label}
                  </label>
                  <input
                    type={field.type}
                    value={form[field.key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                    readOnly={!editing}
                    className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-all ${
                      editing
                        ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 bg-white'
                        : 'border-stone-200 bg-stone-50 text-stone-600'
                    }`}
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">
                  Delivery Address
                </label>
                <textarea
                  value={form.address}
                  onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                  readOnly={!editing}
                  rows={2}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-all resize-none ${
                    editing
                      ? 'border-amber-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 bg-white'
                      : 'border-stone-200 bg-stone-50 text-stone-600'
                  }`}
                />
              </div>

              {editing && (
                <button
                  onClick={() => setEditing(false)}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all font-display"
                >
                  Save Changes
                </button>
              )}
            </div>
          </div>

          {/* Account info */}
          <div className="mt-4 bg-white rounded-2xl border border-stone-200 p-6">
            <h2 className="font-bold text-stone-900 font-display text-base mb-4">Account Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Customer ID', value: customer.id },
                { label: 'Account Status', value: customer.status },
                { label: 'Member Since', value: customer.joinDate },
                { label: 'Organization', value: 'Beverages' },
              ].map(row => (
                <div key={row.label} className="bg-stone-50 rounded-xl p-3">
                  <p className="text-stone-400 text-xs mb-0.5">{row.label}</p>
                  <p className="font-semibold text-stone-800 font-display">{row.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
