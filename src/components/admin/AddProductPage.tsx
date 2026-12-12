import { useState } from 'react';
import type { View } from '../../types';

type VariantForm = { label: string; weightGrams: string; price: string; stock: string };
interface AddProductPageProps {
  onNavigate: (view: View) => void;
  onSave: (details: {
    name: string; category: string; price: number; stock: number; reorderLevel: number;
    description: string; imageUrl: string; status: 'Active' | 'Inactive' | 'Low Stock';
    variants: Array<{ label: string; weightGrams: number | null; price: number; stock: number }>;
  }) => Promise<void>;
}

const inputClass = 'w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100';
const PRODUCT_CATEGORIES = ['Dried Snacks', 'Fruit Juice', 'Lemonade', 'Iced Tea', 'Mixed Drinks', 'Other'];
const MAX_VARIANTS = 20;

export default function AddProductPage({ onNavigate, onSave }: AddProductPageProps) {
  const [form, setForm] = useState({ name: '', category: 'Fruit Juice', reorderLevel: '10', description: '', imageUrl: '' });
  const [variants, setVariants] = useState<VariantForm[]>([{ label: 'Per pack', weightGrams: '', price: '', stock: '' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [imagePreviewStatus, setImagePreviewStatus] = useState<'none' | 'loading' | 'loaded' | 'error'>('none');

  function updateForm(key: keyof typeof form, value: string) {
    setForm(current => ({ ...current, [key]: value }));
    if (key === 'imageUrl') setImagePreviewStatus(value.trim() ? 'loading' : 'none');
    if (error) setError('');
  }

  function updateVariant(index: number, key: keyof VariantForm, value: string) {
    setVariants(current => current.map((variant, row) => row === index ? { ...variant, [key]: value } : variant));
    if (error) setError('');
  }

  function addVariant(label = '', grams = '') {
    if (variants.length >= MAX_VARIANTS) {
      setError(`A product can have up to ${MAX_VARIANTS} pack or size options.`);
      return;
    }
    setVariants(current => [...current, { label, weightGrams: grams, price: '', stock: '' }]);
    setError('');
  }

  function removeVariant(index: number) {
    setVariants(current => current.length > 1 ? current.filter((_, row) => row !== index) : current);
    setError('');
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setError('');

    const prepared = variants.map(variant => ({
      label: variant.label.trim(),
      weightGrams: variant.weightGrams.trim() ? Number(variant.weightGrams) : null,
      price: Number(variant.price),
      stock: Number(variant.stock),
    }));
    const normalizedLabels = prepared.map(variant => variant.label.toLocaleLowerCase());
    const reorderLevel = Number(form.reorderLevel);
    const imageUrl = form.imageUrl.trim();
    const duplicateLabels = new Set(normalizedLabels).size !== normalizedLabels.length;

    if (!form.name.trim() || form.name.trim().length > 120) {
      setError('Enter a product name between 1 and 120 characters.');
      return;
    }
    if (prepared.length < 1 || prepared.length > MAX_VARIANTS || prepared.some(variant =>
      !variant.label || variant.label.length > 80 ||
      !Number.isFinite(variant.price) || variant.price < 0 || variant.price > 99999999.99 ||
      Math.abs(variant.price * 100 - Math.round(variant.price * 100)) > 0.000001 ||
      !Number.isInteger(variant.stock) || variant.stock < 0 || variant.stock > 1000000 ||
      (variant.weightGrams !== null && (!Number.isFinite(variant.weightGrams) || variant.weightGrams <= 0 || variant.weightGrams > 10000000))
    )) {
      setError('Check every option: use a label, a price with up to 2 decimal places, and whole-number stock. Weight is optional but must be greater than 0 when entered.');
      return;
    }
    if (duplicateLabels) {
      setError('Each pack or size option must have a different label.');
      return;
    }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
      setError('Reorder alert level must be zero or a positive whole number.');
      return;
    }
    if (form.description.length > 2000) {
      setError('Description must be 2,000 characters or fewer.');
      return;
    }
    if (imageUrl && (!/^https?:\/\//i.test(imageUrl) || imageUrl.length > 2048)) {
      setError('Enter a valid image link starting with https:// or http://.');
      return;
    }

    if (imageUrl && imagePreviewStatus !== 'loaded') {
      setError(imagePreviewStatus === 'error' ? 'This image link could not be loaded. Replace it or remove it before saving.' : 'Wait for the image preview to load, or remove the optional image link before saving.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: form.name.trim(),
        category: form.category,
        price: Math.min(...prepared.map(variant => variant.price)),
        stock: prepared.reduce((sum, variant) => sum + variant.stock, 0),
        reorderLevel,
        description: form.description.trim(),
        imageUrl,
        status: 'Active',
        variants: prepared,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to add product. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const imageUrl = form.imageUrl.trim();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onNavigate('admin-products')} className="p-2 rounded-xl text-stone-500 hover:bg-stone-100">←</button>
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Add New Product</h1>
          <p className="text-sm text-stone-500">Create product details and its available pack, bottle, or sachet options.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 mb-4">Product Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Name *</label>
              <input value={form.name} onChange={event => updateForm('name', event.target.value)} maxLength={120} required className={inputClass} placeholder="e.g. Mango Dried Fruit" />
              <p className="text-xs text-stone-400 mt-1">Product names must be unique. Use Edit if this product already exists.</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Category *</label>
              <select value={form.category} onChange={event => updateForm('category', event.target.value)} required className={inputClass}>
                {PRODUCT_CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Reorder Alert Level (total units) *</label>
              <input type="number" min="0" max="1000000" step="1" value={form.reorderLevel} onChange={event => updateForm('reorderLevel', event.target.value)} required className={inputClass} />
              <p className="text-xs text-stone-400 mt-1">Warns staff when combined stock reaches this level.</p>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Image URL (optional)</label>
              <input type="url" value={form.imageUrl} onChange={event => updateForm('imageUrl', event.target.value)} maxLength={2048} placeholder="https://example.com/product-image.jpg" className={inputClass} />
              <p className="text-xs text-stone-400 mt-1">Use a publicly accessible http:// or https:// image link.</p>
              {imageUrl && (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
                  {imagePreviewStatus === 'error'
                    ? <div className="w-20 h-20 rounded-lg bg-stone-200 flex items-center justify-center text-xs text-stone-500 text-center p-2">Image link unavailable</div>
                    : <img src={imageUrl} alt="Product image preview" onLoad={() => setImagePreviewStatus('loaded')} onError={() => setImagePreviewStatus('error')} className="w-20 h-20 rounded-lg object-cover bg-white" />}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-700">{imagePreviewStatus === 'loaded' ? 'Image preview ready' : imagePreviewStatus === 'error' ? 'Preview could not be loaded' : 'Loading image preview…'}</p>
                    <p className="text-xs text-stone-500 break-all">{imageUrl}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Description (optional)</label>
              <textarea value={form.description} onChange={event => updateForm('description', event.target.value)} maxLength={2000} rows={3} placeholder="Describe the product for customers..." className={inputClass} />
              <p className="text-xs text-stone-400 text-right mt-1">{form.description.length}/2000</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h2 className="font-bold text-stone-800">Pack / Bottle / Sachet Options</h2>
              <p className="text-xs text-stone-500 mt-1">{variants.length} of {MAX_VARIANTS} options</p>
            </div>
            <button type="button" disabled={variants.length >= MAX_VARIANTS} onClick={() => addVariant()} className="text-sm text-amber-700 font-semibold disabled:opacity-40">+ Add Option</button>
          </div>
          <p className="text-xs text-stone-500 mb-4">Each option has its own price and stock. Enter weight in grams only when it applies; leave it blank for bottles or items measured another way.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {[
              { label: '20 g sachet', grams: '20' },
              { label: '100 g pack', grams: '100' },
              { label: '250 g pack', grams: '250' },
              { label: '500 g pack', grams: '500' },
              { label: '1 kg pack', grams: '1000' },
              { label: '250 mL bottle', grams: '' },
              { label: '500 mL bottle', grams: '' },
            ].map(option => (
              <button type="button" key={option.label} disabled={variants.length >= MAX_VARIANTS} onClick={() => addVariant(option.label, option.grams)} className="px-3 py-1.5 text-xs border border-stone-200 rounded-lg hover:border-amber-400 hover:bg-amber-50 disabled:opacity-40">{option.label}</button>
            ))}
          </div>
          <div className="space-y-4">
            {variants.map((variant, index) => (
              <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-stone-50 rounded-xl p-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Option Label *</label>
                  <input value={variant.label} onChange={event => updateVariant(index, 'label', event.target.value)} maxLength={80} placeholder="e.g. 250 mL bottle" required className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Weight (grams)</label>
                  <input type="number" min="0.001" max="10000000" step="0.001" value={variant.weightGrams} onChange={event => updateVariant(index, 'weightGrams', event.target.value)} placeholder="Optional" className={inputClass} />
                </div>
                <div className="flex items-end justify-end">
                  <button type="button" onClick={() => removeVariant(index)} disabled={variants.length === 1} className="text-xs text-red-600 disabled:opacity-30">Remove option</button>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Price (₱) *</label>
                  <input type="number" min="0" max="99999999.99" step="0.01" required value={variant.price} onChange={event => updateVariant(index, 'price', event.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-500 mb-1">Initial Stock *</label>
                  <input type="number" min="0" max="1000000" step="1" required value={variant.stock} onChange={event => updateVariant(index, 'stock', event.target.value)} className={inputClass} />
                  <p className="text-xs text-stone-400 mt-1">Packs, bottles, or sachets ready to sell.</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Stock visibility</p>
          <p className="mt-1 text-xs">The product's stock is the combined stock of all active options. If the combined stock is 0, it will be archived automatically and hidden from customers until staff restock and restore it.</p>
        </div>

        {error && <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={() => onNavigate('admin-products')} disabled={saving} className="flex-1 border border-stone-200 text-stone-600 font-bold py-3 rounded-xl disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={saving} className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving ? 'Saving…' : 'Add Product'}</button>
        </div>
      </form>
    </div>
  );
}
