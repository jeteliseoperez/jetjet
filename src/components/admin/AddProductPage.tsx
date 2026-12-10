import { useState } from 'react';
import type { View } from '../../types';

interface ProductForm {
  name: string;
  category: string;
  price: string;
  stock: string;
  reorderLevel: string;
  description: string;
  imageUrl: string;
  status: 'Active' | 'Inactive' | 'Low Stock';
}
interface AddProductPageProps {
  onNavigate: (view: View) => void;
  onSave: (details: {
    name: string; category: string; price: number; stock: number; reorderLevel: number;
    description: string; imageUrl: string; status: 'Active' | 'Inactive' | 'Low Stock';
  }) => Promise<void>;
}

export default function AddProductPage({ onNavigate, onSave }: AddProductPageProps) {
  const [form, setForm] = useState<ProductForm>({
    name: '', category: 'Regular', price: '', stock: '', reorderLevel: '20',
    description: '', imageUrl: '', status: 'Active',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const price = Number(form.price);
    const stock = Number(form.stock);
    const reorderLevel = Number(form.reorderLevel);
    if (!form.name.trim() || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || !Number.isInteger(reorderLevel) || reorderLevel < 0) {
      setError('Enter a product name, valid price, stock, and reorder level.');
      return;
    }
    setSaving(true);
    try {
      await onSave({ name: form.name, category: form.category, price, stock, reorderLevel, description: form.description, imageUrl: form.imageUrl, status: form.status });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to add product.');
    } finally {
      setSaving(false);
    }
  }

  const inputClass = 'w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100';
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3"><button onClick={() => onNavigate('admin-products')} className="p-2 rounded-xl text-stone-500 hover:bg-stone-100">←</button><div><h1 className="text-2xl font-bold text-stone-900 font-display">Add New Product</h1><p className="text-sm text-stone-500">Save a product to the customer catalog</p></div></div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Name *</label><input value={form.name} onChange={event => set('name', event.target.value)} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Category</label><select value={form.category} onChange={event => set('category', event.target.value)} className={inputClass}>{['Regular', 'Premium', 'Bundle'].map(item => <option key={item}>{item}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Status</label><select value={form.status} onChange={event => set('status', event.target.value as ProductForm['status'])} className={inputClass}><option>Active</option><option>Inactive</option></select></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Price (₱) *</label><input type="number" value={form.price} onChange={event => set('price', event.target.value)} min="0" step="0.01" required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Stock Quantity *</label><input type="number" value={form.stock} onChange={event => set('stock', event.target.value)} min="0" step="1" required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Reorder Level</label><input type="number" value={form.reorderLevel} onChange={event => set('reorderLevel', event.target.value)} min="0" step="1" className={inputClass} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Image URL</label><input type="url" value={form.imageUrl} onChange={event => set('imageUrl', event.target.value)} placeholder="https://..." className={inputClass} /><p className="text-xs text-stone-400 mt-1">Paste an image URL. File uploads are not configured yet.</p></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Description</label><textarea value={form.description} onChange={event => set('description', event.target.value)} rows={4} className={inputClass} /></div>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>}
        <div className="flex gap-3"><button type="button" onClick={() => onNavigate('admin-products')} className="flex-1 border border-stone-200 text-stone-600 font-bold py-3 rounded-xl">Cancel</button><button type="submit" disabled={saving} className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving ? 'Saving…' : 'Add Product'}</button></div>
      </form>
    </div>
  );
}
