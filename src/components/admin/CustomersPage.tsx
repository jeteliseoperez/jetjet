import { useState } from 'react';
import { CUSTOMERS } from '../../data';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = CUSTOMERS.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Customer Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — {CUSTOMERS.length} registered customers</p>
        </div>
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 font-display shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Customer
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Customers', value: CUSTOMERS.length, color: 'text-amber-600' },
          { label: 'Active', value: CUSTOMERS.filter(c => c.status === 'Active').length, color: 'text-green-600' },
          { label: 'Total Revenue', value: `₱${CUSTOMERS.reduce((s, c) => s + c.totalSpending, 0).toLocaleString()}`, color: 'text-sky-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold font-display mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers..." className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-stone-50" />
          </div>
          <div className="flex gap-2">
            {['All', 'Active', 'Inactive'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${statusFilter === s ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>{s}</button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['Customer ID', 'Customer', 'Contact', 'Email', 'Total Orders', 'Total Spending', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-4"><span className="font-mono text-xs text-amber-600 font-bold">{c.id}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-bold font-display">{c.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-display font-semibold text-stone-800">{c.name}</p>
                        <p className="text-xs text-stone-400">Joined {c.joinDate}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-stone-600">{c.contact}</td>
                  <td className="px-5 py-4 text-stone-600 text-xs">{c.email}</td>
                  <td className="px-5 py-4 font-bold text-stone-800 font-display text-center">{c.totalOrders}</td>
                  <td className="px-5 py-4 font-bold text-amber-600 font-display">₱{c.totalSpending.toLocaleString()}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${c.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-600'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50 transition-colors font-display">View</button>
                      <button className="px-3 py-1.5 text-xs font-medium text-stone-500 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors font-display">Edit</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500 flex justify-between">
          <span>Showing {filtered.length} of {CUSTOMERS.length} customers</span>
          <span className="font-display">Beverages — Customer Management</span>
        </div>
      </div>
    </div>
  );
}
