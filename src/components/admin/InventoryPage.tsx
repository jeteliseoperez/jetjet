import { useState } from 'react';
import { PRODUCTS } from '../../data';

export default function InventoryPage() {
  const [search, setSearch] = useState('');

  const filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()));

  function getStockStatus(stock: number, reorder: number) {
    if (stock === 0) return { label: 'Out of Stock', cls: 'bg-red-100 text-red-700' };
    if (stock <= reorder) return { label: 'Low Stock', cls: 'bg-amber-100 text-amber-700' };
    return { label: 'In Stock', cls: 'bg-green-100 text-green-700' };
  }

  const lowStockCount = PRODUCTS.filter(p => p.stock <= p.reorderLevel).length;
  const totalStock = PRODUCTS.reduce((s, p) => s + p.stock, 0);
  const totalValue = PRODUCTS.reduce((s, p) => s + p.stock * p.price, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Inventory Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Stock monitoring</p>
        </div>
        <div className="flex gap-3">
          <button className="border border-stone-200 text-stone-600 hover:bg-stone-50 font-bold px-4 py-2.5 rounded-xl text-sm transition-all font-display">
            Adjust Stock
          </button>
          <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all font-display shadow-sm">
            Reorder Report
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: PRODUCTS.length, color: 'text-amber-600', icon: '📦' },
          { label: 'Total Units', value: totalStock, color: 'text-green-600', icon: '🏪' },
          { label: 'Low Stock Items', value: lowStockCount, color: 'text-red-600', icon: '⚠️' },
          { label: 'Inventory Value', value: `₱${totalValue.toLocaleString()}`, color: 'text-sky-600', icon: '💰' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-bold font-display mt-1 ${s.color}`}>{s.value}</p>
              </div>
              <span className="text-xl">{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="font-bold text-amber-800 font-display text-sm">Low Stock Alert</p>
            <p className="text-amber-700 text-xs">{lowStockCount} product(s) need restocking. Check items marked "Low Stock" below.</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <div className="relative max-w-sm">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..." className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-stone-50" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['Product ID', 'Product', 'Category', 'Current Stock', 'Reorder Level', 'Stock Status', 'Inventory Value', 'Last Updated', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(p => {
                const status = getStockStatus(p.stock, p.reorderLevel);
                const pct = Math.min((p.stock / 200) * 100, 100);
                return (
                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-4"><span className="font-mono text-xs text-amber-600 font-bold">{p.id}</span></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-display font-semibold text-stone-800">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-display font-medium ${p.category === 'Premium' ? 'bg-amber-100 text-amber-700' : p.category === 'Bundle' ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-600'}`}>{p.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div>
                        <span className={`font-mono font-bold text-base ${p.stock <= p.reorderLevel ? 'text-red-600' : 'text-stone-800'}`}>{p.stock}</span>
                        <span className="text-xs text-stone-400 ml-1">units</span>
                        <div className="h-1.5 bg-stone-100 rounded-full mt-1 w-20">
                          <div className={`h-full rounded-full ${p.stock <= p.reorderLevel ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4"><span className="font-mono text-stone-600">{p.reorderLevel}</span></td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${status.cls}`}>{status.label}</span>
                    </td>
                    <td className="px-5 py-4 font-bold text-stone-700 font-display">₱{(p.stock * p.price).toLocaleString()}</td>
                    <td className="px-5 py-4 text-xs text-stone-400">{p.lastUpdated}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50 transition-colors font-display">Restock</button>
                        <button className="px-3 py-1.5 text-xs font-medium text-stone-500 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors font-display">Adjust</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500 flex justify-between">
          <span>Showing {filtered.length} of {PRODUCTS.length} products</span>
          <span className="font-display">Beverages — Inventory Management</span>
        </div>
      </div>
    </div>
  );
}
