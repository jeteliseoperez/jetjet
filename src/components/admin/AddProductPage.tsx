import { useState } from 'react';
import type { View } from '../../types';

interface AddProductPageProps {
  onNavigate: (view: View) => void;
}

export default function AddProductPage({ onNavigate }: AddProductPageProps) {
  const [form, setForm] = useState({
    id: 'PRD-B009',
    name: '',
    category: 'Regular',
    price: '',
    stock: '',
    reorderLevel: '20',
    description: '',
    status: 'Active',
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
          <h1 className="text-2xl font-bold text-stone-900 font-display">Add New Product</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Add product to catalog</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 font-display mb-4">Product Information</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Product ID', key: 'id', placeholder: 'PRD-B009', readOnly: true },
              { label: 'Product Name *', key: 'name', placeholder: 'e.g. Calamansi Juice' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">{f.label}</label>
                <input
                  value={form[f.key as keyof typeof form]}
                  onChange={e => set(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  readOnly={f.readOnly}
                  required={!f.readOnly}
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm transition-all ${
                    f.readOnly ? 'bg-stone-50 text-stone-400 border-stone-200' : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-100'
                  }`}
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Category *</label>
              <select
                value={form.category}
                onChange={e => set('category', e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              >
                {['Regular', 'Premium', 'Bundle'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Status *</label>
              <select
                value={form.status}
                onChange={e => set('status', e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              >
                {['Active', 'Inactive'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Price (₱) *</label>
              <input
                type="number"
                value={form.price}
                onChange={e => set('price', e.target.value)}
                placeholder="0.00"
                required
                min="0"
                step="0.01"
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Stock Quantity *</label>
              <input
                type="number"
                value={form.stock}
                onChange={e => set('stock', e.target.value)}
                placeholder="0"
                required
                min="0"
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Reorder Level</label>
              <input
                type="number"
                value={form.reorderLevel}
                onChange={e => set('reorderLevel', e.target.value)}
                placeholder="20"
                min="0"
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-1.5">Description *</label>
              <textarea
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Describe the product, ingredients, and benefits..."
                required
                rows={4}
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all resize-none"
              />
            </div>
          </div>
        </div>

        {/* Image upload */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 font-display mb-4">Product Image</h2>
          <div className="border-2 border-dashed border-stone-200 rounded-2xl p-8 text-center hover:border-amber-300 transition-colors cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="font-display font-semibold text-stone-600">Upload Product Image</p>
            <p className="text-xs text-stone-400 mt-1">PNG, JPG, WEBP up to 5MB</p>
            <button type="button" className="mt-3 px-4 py-2 bg-amber-50 text-amber-600 border border-amber-200 rounded-xl text-sm font-medium hover:bg-amber-100 transition-colors font-display">
              Choose File
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => onNavigate('admin-products')}
            className="flex-1 border border-stone-200 text-stone-600 hover:bg-stone-50 font-bold py-3 rounded-xl transition-all font-display"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all font-display shadow-sm"
          >
            Add Product
          </button>
        </div>
      </form>
    </div>
  );
}
