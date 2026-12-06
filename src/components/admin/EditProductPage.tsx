import { useState } from 'react';
import type { View, Product } from '../../types';
import { PRODUCTS } from '../../data';

interface EditProductPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
}

export default function EditProductPage({ product: initialProduct, onNavigate }: EditProductPageProps) {
  const product = initialProduct ?? PRODUCTS[0];
  const [form, setForm] = useState({
    name: product.name,
    category: product.category,
    price: String(product.price),
    stock: String(product.stock),
    reorderLevel: String(product.reorderLevel),
    description: product.description,
    status: product.status,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onNavigate('admin-products');
  }

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('admin-products')}
          className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Edit Product</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Editing: {product.name}</p>
        </div>
      </div>

      {/* Current image preview */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 flex gap-5">
        <div className="w-24 h-24 rounded-2xl overflow-hidden bg-amber-50 flex-shrink-0">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-stone-400 font-mono">{product.id}</p>
          <p className="font-bold text-stone-900 font-display text-lg">{product.name}</p>
          <p className="text-xs text-stone-400 mt-1">Last updated: {product.lastUpdated}</p>
          <button type="button" className="mt-2 px-3 py-1.5 bg-amber-50 text-amber-600 border border-amber-200 rounded-lg text-xs font-medium hover:bg-amber-100 transition-colors font-display">
            Change Image
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 font-display mb-4">Product Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Product ID</label>
              <input value={product.id} readOnly className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm bg-stone-50 text-stone-400" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Product Name *</label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                required
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Category</label>
              <select
                value={form.category}
                onChange={e => set('category', e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              >
                {['Regular', 'Premium', 'Bundle'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={e => set('status', e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              >
                {['Active', 'Low Stock', 'Inactive'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Price (₱)</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} step="0.01" min="0" className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Stock Quantity</label>
              <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} min="0" className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Reorder Level</label>
              <input type="number" value={form.reorderLevel} onChange={e => set('reorderLevel', e.target.value)} min="0" className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Description</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all resize-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => onNavigate('admin-products')} className="flex-1 border border-stone-200 text-stone-600 hover:bg-stone-50 font-bold py-3 rounded-xl transition-all font-display">
            Cancel
          </button>
          <button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all font-display shadow-sm">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
