import { useMemo, useState } from 'react';
import type { View, Product } from '../../types';

interface ProductsPageProps {
  products: Product[];
  onNavigate: (view: View) => void;
  onEditProduct: (product: Product) => void;
  onArchiveProduct: (product: Product) => Promise<void>;
  onRestoreProduct: (product: Product) => Promise<void>;
  onChangeStatus: (product: Product, status: 'Active' | 'Inactive') => Promise<void>;
}

export default function ProductsPage({ products, onNavigate, onEditProduct, onArchiveProduct, onRestoreProduct, onChangeStatus }: ProductsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [section, setSection] = useState<'products' | 'archive'>('products');
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleProducts = useMemo(() => products.filter(product => product.isArchived === (section === 'archive')), [products, section]);
  const filtered = visibleProducts.filter(product => {
    const matchSearch = product.name.toLowerCase().includes(search.toLowerCase()) || product.id.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (section === 'archive' || statusFilter === 'All' || product.status === statusFilter);
  });
  const statusColors: Record<string, string> = {
    Active: 'bg-green-100 text-green-700',
    'Low Stock': 'bg-amber-100 text-amber-700',
    Inactive: 'bg-red-100 text-red-700',
  };

  async function runProductAction(product: Product, action: 'archive' | 'restore') {
    if (!product.databaseId) return;
    const confirmed = window.confirm(action === 'archive'
      ? `Archive ${product.name}? It will be hidden from customers but kept in your archive and past orders.`
      : `Restore ${product.name} to the Products list? Its current Active or Inactive status will be preserved.`);
    if (!confirmed) return;
    setBusyId(product.id);
    try {
      if (action === 'archive') await onArchiveProduct(product);
      else await onRestoreProduct(product);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : action === 'archive' ? 'Unable to archive product.' : 'Unable to restore product.');
    } finally {
      setBusyId(null);
    }
  }

  async function runProductStatusAction(product: Product, status: 'Active' | 'Inactive') {
    if (!product.databaseId) return;
    const action = status === 'Inactive' ? 'deactivate' : 'activate';
    const confirmed = window.confirm(status === 'Inactive'
      ? `Deactivate ${product.name}? Customers will no longer see or purchase it. Its product details, stock, and past orders will be kept.`
      : `Activate ${product.name}? It will become available in the customer catalog again.`);
    if (!confirmed) return;
    setBusyId(product.id);
    try {
      await onChangeStatus(product, status);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : `Unable to ${action} product.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-stone-900 font-display">Product Management</h1><p className="text-sm text-stone-500 mt-0.5">{section === 'archive' ? 'Archived products are hidden from customers.' : 'Manage products shown in the customer catalog.'}</p></div>
        {section === 'products' && <button onClick={() => onNavigate('admin-add-product')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm font-display">+ Add Product</button>}
      </div>
      <div className="flex gap-2">
        <button onClick={() => { setSection('products'); setStatusFilter('All'); }} className={`px-4 py-2 rounded-xl text-sm font-semibold ${section === 'products' ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600'}`}>Products ({products.filter(product => !product.isArchived).length})</button>
        <button onClick={() => setSection('archive')} className={`px-4 py-2 rounded-xl text-sm font-semibold ${section === 'archive' ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600'}`}>Archive ({products.filter(product => product.isArchived).length})</button>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3">
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search products..." className="flex-1 border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" />
          {section === 'products' && <div className="flex gap-2 flex-wrap">{['All', 'Active', 'Low Stock', 'Inactive'].map(status => <button key={status} onClick={() => setStatusFilter(status)} className={`px-3 py-2 rounded-xl text-xs font-medium ${statusFilter === status ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600'}`}>{status}</button>)}</div>}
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
                  <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${statusColors[product.status]}`}>{section === 'archive' ? 'Archived' : product.status}</span></td>
                  <td className="px-5 py-4"><div className="flex gap-2">
                    {section === 'products' ? <>
                      <button onClick={() => { onEditProduct(product); onNavigate('admin-edit-product'); }} className="px-3 py-1.5 text-xs text-amber-600 border border-amber-300 rounded-lg">Edit</button>
                      {product.status === 'Inactive'
                        ? <button onClick={() => runProductStatusAction(product, 'Active')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs text-green-700 border border-green-300 rounded-lg disabled:opacity-40">{busyId === product.id ? 'Saving…' : 'Activate'}</button>
                        : <button onClick={() => runProductStatusAction(product, 'Inactive')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs text-red-600 border border-red-200 rounded-lg disabled:opacity-40">{busyId === product.id ? 'Saving…' : 'Deactivate'}</button>}
                      <button onClick={() => runProductAction(product, 'archive')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs text-stone-600 border border-stone-200 rounded-lg disabled:opacity-40">{busyId === product.id ? 'Saving…' : 'Archive'}</button>
                    </> : <button onClick={() => runProductAction(product, 'restore')} disabled={busyId === product.id} className="px-3 py-1.5 text-xs text-green-700 border border-green-300 rounded-lg disabled:opacity-40">{busyId === product.id ? 'Restoring…' : 'Restore'}</button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center py-10 text-sm text-stone-400">{section === 'archive' ? 'No archived products yet.' : 'No products match your search.'}</p>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">{section === 'archive' ? 'Restoring returns the product to the Products list and preserves its Active or Inactive status.' : 'Archived products are retained for records and can be restored anytime.'}</div>
      </div>
    </div>
  );
}
