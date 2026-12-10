import { useState } from 'react';
import type { View, Product } from '../../types';

interface ProductsPageProps {
  products: Product[];
  onNavigate: (view: View) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (product: Product) => Promise<void>;
}

export default function ProductsPage({ products, onNavigate, onEditProduct, onDeleteProduct }: ProductsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = products.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(search.toLowerCase()) || product.id.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (statusFilter === 'All' || product.status === statusFilter);
  });
  const statusColors: Record<string, string> = {
    Active: 'bg-green-100 text-green-700',
    Inactive: 'bg-stone-100 text-stone-600',
    'Low Stock': 'bg-amber-100 text-amber-700',
  };

  async function handleDelete(product: Product) {
    setDeletingId(product.id);
    try {
      await onDeleteProduct(product);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to deactivate product.');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-stone-900 font-display">Product Management</h1><p className="text-sm text-stone-500 mt-0.5">Live catalog — {products.length} products</p></div>
        <button onClick={() => onNavigate('admin-add-product')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm font-display">+ Add Product</button>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3">
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products..." className="flex-1 border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" />
          <div className="flex gap-2 flex-wrap">{['All', 'Active', 'Low Stock', 'Inactive'].map(status => <button key={status} onClick={() => setStatusFilter(status)} className={`px-3 py-2 rounded-xl text-xs font-medium ${statusFilter === status ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600'}`}>{status}</button>)}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50"><tr>{['Product ID', 'Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(label => <th key={label} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase">{label}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(product => (
                <tr key={product.id}>
                  <td className="px-5 py-4 font-mono text-xs text-amber-600 font-bold">{product.id}</td>
                  <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-amber-50 overflow-hidden">{product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}</div><div><p className="font-semibold text-stone-800">{product.name}</p><p className="text-xs text-stone-400 max-w-xs line-clamp-1">{product.description}</p></div></div></td>
                  <td className="px-5 py-4 text-stone-600">{product.category}</td>
                  <td className="px-5 py-4 font-bold">₱{product.price.toFixed(2)}</td>
                  <td className="px-5 py-4">{product.stock} units</td>
                  <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColors[product.status]}`}>{product.status}</span></td>
                  <td className="px-5 py-4"><div className="flex gap-2"><button onClick={() => { onEditProduct(product); onNavigate('admin-edit-product'); }} className="px-3 py-1.5 text-xs text-amber-600 border border-amber-300 rounded-lg">Edit</button><button onClick={() => handleDelete(product)} disabled={deletingId === product.id || product.status === 'Inactive'} className="px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-lg disabled:opacity-40">{deletingId === product.id ? 'Saving…' : 'Deactivate'}</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center py-10 text-sm text-stone-400">No products match your search.</p>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Showing {filtered.length} of {products.length} products. Deactivated products remain in past order records.</div>
      </div>
    </div>
  );
}
