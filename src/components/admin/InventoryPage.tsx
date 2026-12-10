import { useState } from 'react';
import type { Product } from '../../types';

interface InventoryPageProps {
  products: Product[];
  onAdjustStock: (productId: string, quantityChange: number, movementType: 'restock' | 'adjustment', note: string) => Promise<void>;
}

export default function InventoryPage({ products, onAdjustStock }: InventoryPageProps) {
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const filtered = products.filter(product => product.name.toLowerCase().includes(search.toLowerCase()) || product.id.toLowerCase().includes(search.toLowerCase()));
  const lowStockCount = products.filter(product => product.stock <= product.reorderLevel).length;
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const totalValue = products.reduce((sum, product) => sum + product.stock * product.price, 0);

  function statusFor(stock: number, reorder: number) {
    if (stock === 0) return { label: 'Out of Stock', className: 'bg-red-100 text-red-700' };
    if (stock <= reorder) return { label: 'Low Stock', className: 'bg-amber-100 text-amber-700' };
    return { label: 'In Stock', className: 'bg-green-100 text-green-700' };
  }

  function exportReorderReport() {
    const rows = [['Product ID', 'Product', 'Stock', 'Reorder Level', 'Units Needed']];
    products.filter(product => product.stock <= product.reorderLevel).forEach(product => rows.push([
      product.id, product.name, String(product.stock), String(product.reorderLevel), String(Math.max(0, product.reorderLevel - product.stock)),
    ]));
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = 'drymunch-reorder-report.csv'; link.click(); URL.revokeObjectURL(url);
  }

  async function changeStock(product: Product, movement: 'restock' | 'adjustment') {
    if (!product.databaseId) { window.alert('This product has no database ID. Refresh the page and try again.'); return; }
    const label = movement === 'restock' ? 'Enter quantity to add' : 'Enter stock adjustment (use a negative number to remove stock)';
    const raw = window.prompt(label, movement === 'restock' ? '10' : '0');
    if (raw === null) return;
    const change = Number(raw);
    if (!Number.isInteger(change) || change === 0 || (movement === 'restock' && change < 0)) {
      window.alert('Enter a valid non-zero whole number. Restock must be positive.');
      return;
    }
    const note = window.prompt('Note (optional):', movement === 'restock' ? 'Inventory restock' : 'Manual stock adjustment') || '';
    setBusyId(product.id);
    try {
      await onAdjustStock(product.databaseId, change, movement, note);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to update stock.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-stone-900 font-display">Inventory Management</h1><p className="text-sm text-stone-500 mt-0.5">Stock quantities are saved in Supabase</p></div><button onClick={exportReorderReport} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm">Download Reorder Report</button></div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: products.length, icon: '📦' },
          { label: 'Total Units', value: totalStock.toLocaleString(), icon: '🏪' },
          { label: 'Low Stock Items', value: lowStockCount, icon: '⚠️' },
          { label: 'Inventory Value', value: `₱${totalValue.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`, icon: '💰' },
        ].map(stat => <div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{stat.label}</p><p className="text-2xl font-bold text-amber-600 mt-1">{stat.value}</p><span>{stat.icon}</span></div>)}
      </div>
      {lowStockCount > 0 && <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">{lowStockCount} product(s) are at or below their reorder level.</div>}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-5 border-b border-stone-100"><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products..." className="w-full max-w-sm border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" /></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm"><thead className="bg-stone-50"><tr>{['Product', 'Stock', 'Reorder Level', 'Status', 'Inventory Value', 'Actions'].map(label => <th key={label} className="px-5 py-3 text-left text-xs uppercase text-stone-500">{label}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(product => {
                const status = statusFor(product.stock, product.reorderLevel);
                return <tr key={product.id}>
                  <td className="px-5 py-4"><p className="font-semibold text-stone-800">{product.name}</p><p className="text-xs text-stone-400">{product.id}</p></td>
                  <td className="px-5 py-4 font-bold">{product.stock} units</td>
                  <td className="px-5 py-4">{product.reorderLevel}</td>
                  <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${status.className}`}>{status.label}</span></td>
                  <td className="px-5 py-4 font-semibold">₱{(product.stock * product.price).toLocaleString('en-PH', { maximumFractionDigits: 2 })}</td>
                  <td className="px-5 py-4"><div className="flex gap-2"><button onClick={() => changeStock(product, 'restock')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs border border-amber-300 text-amber-700 rounded-lg disabled:opacity-50">{busyId === product.id ? 'Saving…' : 'Restock'}</button><button onClick={() => changeStock(product, 'adjustment')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs border border-stone-200 text-stone-600 rounded-lg disabled:opacity-50">Adjust</button></div></td>
                </tr>;
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center py-10 text-sm text-stone-400">No products found.</p>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Restocks and adjustments are recorded in inventory history.</div>
      </div>
    </div>
  );
}
