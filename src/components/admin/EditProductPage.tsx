import { useState } from 'react';
import type { View, Product } from '../../types';

type VariantForm = { id?: string; label: string; weightGrams: string; price: string; stock: string };
interface EditProductPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
  onSave: (details: {
    databaseId?: string; sku?: string; name: string; category: string; price: number;
    stock: number; reorderLevel: number; description: string; imageUrl: string;
    status: 'Active' | 'Inactive' | 'Low Stock';
    variants: Array<{ id?: string; label: string; weightGrams: number | null; price: number; stock: number }>;
  }) => Promise<void>;
}

const inputClass = 'w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100';
const PRODUCT_CATEGORIES = ['Dried Snacks', 'Fruit Juice', 'Lemonade', 'Iced Tea', 'Mixed Drinks', 'Other'];
const MAX_VARIANTS = 20;

export default function EditProductPage({ product, onNavigate, onSave }: EditProductPageProps) {
  const [form, setForm] = useState(() => ({ name: product?.name || '', category: product?.category || 'Fruit Juice', reorderLevel: String(product?.reorderLevel ?? 0), description: product?.description || '', imageUrl: product?.image || '' }));
  const [variants, setVariants] = useState<VariantForm[]>(() => product?.variants?.map(variant => ({ id: variant.id, label: variant.label, weightGrams: variant.weightGrams === null ? '' : String(variant.weightGrams), price: String(variant.price), stock: String(variant.stock) })) || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!product) return <div className="bg-white rounded-2xl p-8 text-center"><p className="text-stone-600">Select a product to edit first.</p><button onClick={() => onNavigate('admin-products')} className="mt-3 text-amber-600 font-semibold">Back to products</button></div>;
  const selectedProduct = product;
  const categoryOptions = Array.from(new Set([...PRODUCT_CATEGORIES, form.category]));

  function updateForm(key: keyof typeof form, value: string) { setForm(current => ({ ...current, [key]: value })); if (error) setError(''); }
  function updateVariant(index: number, key: keyof VariantForm, value: string) { setVariants(current => current.map((variant, row) => row === index ? { ...variant, [key]: value } : variant)); if (error) setError(''); }
  function addVariant(label = '', grams = '') {
    if (variants.length >= MAX_VARIANTS) { setError(`A product can have up to ${MAX_VARIANTS} pack or size options.`); return; }
    setVariants(current => [...current, { label, weightGrams: grams, price: '', stock: '' }]);
    setError('');
  }
  function removeVariant(index: number) { setVariants(current => current.length > 1 ? current.filter((_, row) => row !== index) : current); setError(''); }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setError('');
    const prepared = variants.map(variant => ({ id: variant.id, label: variant.label.trim(), weightGrams: variant.weightGrams.trim() ? Number(variant.weightGrams) : null, price: Number(variant.price), stock: Number(variant.stock) }));
    const reorderLevel = Number(form.reorderLevel);
    const labels = prepared.map(variant => variant.label.toLocaleLowerCase());
    const imageUrl = form.imageUrl.trim();

    if (!form.name.trim() || form.name.trim().length > 120 || prepared.length < 1 || prepared.length > MAX_VARIANTS ||
      prepared.some(variant => !variant.label || variant.label.length > 80 || !Number.isFinite(variant.price) || variant.price < 0 || variant.price > 99999999.99 ||
        Math.abs(variant.price * 100 - Math.round(variant.price * 100)) > 0.000001 ||
        !Number.isInteger(variant.stock) || variant.stock < 0 || variant.stock > 1000000 ||
        (variant.weightGrams !== null && (!Number.isFinite(variant.weightGrams) || variant.weightGrams <= 0 || variant.weightGrams > 10000000)))) {
      setError('Check the product name and every option. Use a valid label, price with up to 2 decimal places, whole-number stock, and positive weight when supplied.');
      return;
    }
    if (new Set(labels).size !== labels.length) { setError('Each pack or size option must have a different label.'); return; }
    if (!Number.isInteger(reorderLevel) || reorderLevel < 0 || reorderLevel > 1000000) { setError('Reorder alert level must be between 0 and 1,000,000.'); return; }
    if (form.description.length > 2000) { setError('Description must be 2,000 characters or fewer.'); return; }
    if (imageUrl && (!/^https?:\/\//i.test(imageUrl) || imageUrl.length > 2048)) { setError('Enter a valid image link starting with https:// or http://.'); return; }

    setSaving(true);
    try {
      await onSave({
        databaseId: selectedProduct.databaseId,
        sku: selectedProduct.id,
        name: form.name.trim(),
        category: form.category,
        price: Math.min(...prepared.map(variant => variant.price)),
        stock: prepared.reduce((sum, variant) => sum + variant.stock, 0),
        reorderLevel,
        description: form.description.trim(),
        imageUrl,
        status: selectedProduct.status === 'Inactive' ? 'Inactive' : 'Active',
        variants: prepared,
      });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3"><button onClick={() => onNavigate('admin-products')} className="p-2 rounded-xl text-stone-500 hover:bg-stone-100">←</button><div><h1 className="text-2xl font-bold text-stone-900 font-display">Edit Product</h1><p className="text-sm text-stone-500">{selectedProduct.name} · {selectedProduct.id}</p></div></div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-bold text-stone-800 mb-4">Product Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product ID</label><input value={selectedProduct.id} readOnly className={`${inputClass} bg-stone-50`} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Name *</label><input value={form.name} onChange={event => updateForm('name', event.target.value)} maxLength={120} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Category *</label><select value={form.category} onChange={event => updateForm('category', event.target.value)} className={inputClass}>{categoryOptions.map(value => <option key={value} value={value}>{value}</option>)}</select></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1.5">Reorder Alert Level (total units)</label><input type="number" min="0" max="1000000" step="1" value={form.reorderLevel} onChange={event => updateForm('reorderLevel', event.target.value)} className={inputClass} /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Product Image URL (optional)</label><input type="url" maxLength={2048} value={form.imageUrl} onChange={event => updateForm('imageUrl', event.target.value)} className={inputClass} placeholder="https://..." /></div>
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1.5">Description (optional)</label><textarea value={form.description} onChange={event => updateForm('description', event.target.value)} maxLength={2000} rows={3} className={inputClass} /><p className="text-xs text-stone-400 text-right mt-1">{form.description.length}/2000</p></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-center justify-between gap-3 mb-2"><div><h2 className="font-bold text-stone-800">Pack/Sachet Option</h2><p className="text-xs text-stone-500 mt-1">{variants.length} of {MAX_VARIANTS} options</p></div><button type="button" disabled={variants.length >= MAX_VARIANTS} onClick={() => addVariant()} className="text-sm text-amber-700 font-semibold disabled:opacity-40">+ Add Option</button></div>
          <p className="text-xs text-stone-500 mb-4">Choose from the available pack sizes below. Each option has its own price and stock.</p>
          <div className="flex flex-wrap gap-2 mb-4">{[{label:'250mL pack',grams:''},{label:'500mL pack',grams:''},{label:'1L pack',grams:''}].map(option=><button type="button" key={option.label} disabled={variants.length >= MAX_VARIANTS || variants.some(variant => variant.label.trim().toLowerCase() === option.label.toLowerCase())} onClick={() => addVariant(option.label,option.grams)} className="px-3 py-1.5 text-xs border border-stone-200 rounded-lg hover:border-amber-400 hover:bg-amber-50 disabled:opacity-40">{option.label}</button>)}</div>
          <div className="space-y-4">{variants.map((variant,index)=><div key={variant.id || index} className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-stone-50 rounded-xl p-4">
            <div className="sm:col-span-2"><label className="block text-xs font-semibold text-stone-500 mb-1">Option Label *</label><input value={variant.label} onChange={event=>updateVariant(index,'label',event.target.value)} maxLength={80} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Weight (grams)</label><input type="number" min="0.001" max="10000000" step="0.001" value={variant.weightGrams} onChange={event=>updateVariant(index,'weightGrams',event.target.value)} placeholder="Optional" className={inputClass} /></div>
            <div className="flex items-end justify-end"><button type="button" disabled={variants.length===1} onClick={()=>removeVariant(index)} className="text-xs text-red-600 disabled:opacity-30">Remove option</button></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Price (₱) *</label><input type="number" min="0" max="99999999.99" step="0.01" value={variant.price} onChange={event=>updateVariant(index,'price',event.target.value)} required className={inputClass} /></div>
            <div><label className="block text-xs font-semibold text-stone-500 mb-1">Stock *</label><input type="number" min="0" max="1000000" step="1" value={variant.stock} onChange={event=>updateVariant(index,'stock',event.target.value)} required className={inputClass} /></div>
          </div>)}</div>
        </div>
        {error && <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-xl p-3">{error}</p>}
        <div className="flex gap-3"><button type="button" onClick={() => onNavigate('admin-products')} disabled={saving} className="flex-1 border border-stone-200 text-stone-600 font-bold py-3 rounded-xl disabled:opacity-50">Cancel</button><button type="submit" disabled={saving} className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-3 rounded-xl">{saving ? 'Saving…' : 'Save Changes'}</button></div>
      </form>
    </div>
  );
}
