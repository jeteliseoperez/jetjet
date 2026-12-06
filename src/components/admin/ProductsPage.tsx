import { useState } from 'react';
import type { View, Product } from '../../types';
import { PRODUCTS } from '../../data';

interface ProductsPageProps {
  onNavigate: (view: View) => void;
  onEditProduct: (p: Product) => void;
}

export default function ProductsPage({ onNavigate, onEditProduct }: ProductsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = PRODUCTS.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusColors: Record<string, string> = {
    Active: 'bg-green-100 text-green-700',
    Inactive: 'bg-stone-100 text-stone-600',
    'Low Stock': 'bg-amber-100 text-amber-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Product Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — {PRODUCTS.length} products</p>
        </div>
        <button
          onClick={() => onNavigate('admin-add-product')}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 font-display shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {/* Table filters */}
        <div className="px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-stone-50"
            />
          </div>
          <div className="flex gap-2">
            {['All', 'Active', 'Low Stock', 'Inactive'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  statusFilter === s ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['Product ID', 'Product', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(product => (
                <tr key={product.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs text-amber-600 font-bold">{product.id}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-display font-semibold text-stone-800">{product.name}</p>
                        <p className="text-xs text-stone-400 line-clamp-1 max-w-xs">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${
                      product.category === 'Premium' ? 'bg-amber-100 text-amber-700' :
                      product.category === 'Bundle' ? 'bg-orange-100 text-orange-700' :
                      'bg-stone-100 text-stone-700'
                    }`}>{product.category}</span>
                  </td>
                  <td className="px-5 py-4 font-bold text-stone-800 font-display">₱{product.price.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    <span className={`font-mono font-bold text-sm ${product.stock <= product.reorderLevel ? 'text-red-600' : 'text-stone-800'}`}>
                      {product.stock}
                    </span>
                    <span className="text-xs text-stone-400 ml-1">units</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${statusColors[product.status]}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { onEditProduct(product); onNavigate('admin-edit-product'); }}
                        className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50 transition-colors font-display"
                      >
                        Edit
                      </button>
                      <button className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors font-display">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span>Showing {filtered.length} of {PRODUCTS.length} products</span>
          <span className="font-display">Beverages — Product Management</span>
        </div>
      </div>
    </div>
  );
}
