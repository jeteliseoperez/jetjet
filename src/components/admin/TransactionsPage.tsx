import { useState } from 'react';
import { TRANSACTIONS } from '../../data';

const STATUS_COLORS: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700',
  Processing: 'bg-amber-100 text-amber-700',
  Pending: 'bg-sky-100 text-sky-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const filtered = TRANSACTIONS.filter(t => {
    const matchSearch = t.id.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName.toLowerCase().includes(search.toLowerCase()) ||
      t.productName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || t.status === statusFilter;
    const matchPayment = paymentFilter === 'All' || t.paymentMethod === paymentFilter;
    return matchSearch && matchStatus && matchPayment;
  });

  const totalAmount = filtered.reduce((s, t) => s + t.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Transaction Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Sales & Orders</p>
        </div>
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 font-display shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Transactions', value: TRANSACTIONS.length, color: 'text-amber-600' },
          { label: 'Completed', value: TRANSACTIONS.filter(t => t.status === 'Completed').length, color: 'text-green-600' },
          { label: 'Processing', value: TRANSACTIONS.filter(t => t.status === 'Processing').length, color: 'text-amber-600' },
          { label: 'Total Revenue', value: `₱${TRANSACTIONS.filter(t => t.status === 'Completed').reduce((s, t) => s + t.totalAmount, 0).toLocaleString()}`, color: 'text-sky-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold font-display mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..." className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-stone-50" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {['All', 'Completed', 'Processing', 'Cancelled'].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${statusFilter === s ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}>{s}</button>
            ))}
          </div>
          <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)} className="border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-700 bg-stone-50">
            <option value="All">All Payments</option>
            {['GCash', 'Cash on Delivery', 'Credit Card', 'Bank Transfer'].map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['TXN ID', 'Customer', 'Product', 'Qty', 'Total Amount', 'Payment Method', 'Date', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(t => (
                <tr key={t.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-4"><span className="font-mono text-xs text-amber-600 font-bold">{t.id}</span></td>
                  <td className="px-5 py-4 font-display font-medium text-stone-800">{t.customerName}</td>
                  <td className="px-5 py-4 text-stone-600 text-xs">{t.productName}</td>
                  <td className="px-5 py-4 font-mono text-stone-600">{t.quantity}</td>
                  <td className="px-5 py-4 font-bold text-stone-800 font-display">₱{t.totalAmount.toFixed(2)}</td>
                  <td className="px-5 py-4 text-stone-500 text-xs">{t.paymentMethod}</td>
                  <td className="px-5 py-4 text-stone-500 text-xs">{t.date}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${STATUS_COLORS[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="px-5 py-4">
                    <button className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50 transition-colors font-display">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-amber-50 border-t-2 border-amber-100">
              <tr>
                <td colSpan={4} className="px-5 py-3 font-bold text-stone-700 font-display text-sm">Total ({filtered.length} records)</td>
                <td className="px-5 py-3 font-bold text-amber-600 font-display">₱{totalAmount.toFixed(2)}</td>
                <td colSpan={4} />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500 flex justify-between">
          <span>Showing {filtered.length} of {TRANSACTIONS.length} transactions</span>
          <span className="font-display">Beverages — Transaction Management</span>
        </div>
      </div>
    </div>
  );
}
