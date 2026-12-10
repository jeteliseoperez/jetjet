import { useEffect, useState } from 'react';
import type { View, Product, ProductVariant } from '../../types';

interface ProductDetailPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
  onAddToCart: (product: Product, qty: number, variant: ProductVariant) => void;
}

export default function ProductDetailPage({ product, onNavigate, onAddToCart }: ProductDetailPageProps) {
  const [qty, setQty] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedVariantId(product?.variants?.[0]?.id || '');
    setQty(1);
    setAdded(false);
  }, [product?.id]);

  if (!product) {
    return <div className="max-w-6xl mx-auto px-6 py-20 text-center"><p className="text-stone-400">No product selected.</p><button onClick={() => onNavigate('catalog')} className="mt-4 text-amber-600 font-medium">← Back to Catalog</button></div>;
  }

  const availableVariants = (product.variants || []).filter(variant => variant.isActive);
  const selectedVariant = availableVariants.find(variant => variant.id === selectedVariantId) || availableVariants[0];
  const isOutOfStock = !selectedVariant || selectedVariant.stock < 1;
  const formatSize = (variant: ProductVariant) => variant.weightGrams
    ? `${variant.weightGrams >= 1000 ? `${variant.weightGrams / 1000} kg` : `${variant.weightGrams} g`} · ${variant.label}`
    : variant.label;

  function handleAddToCart() {
    if (!selectedVariant || qty > selectedVariant.stock) return;
    onAddToCart(product!, qty, selectedVariant);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  function handleBuyNow() {
    if (!selectedVariant || qty > selectedVariant.stock) return;
    onAddToCart(product!, qty, selectedVariant);
    onNavigate('cart');
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button><span>/</span>
        <button onClick={() => onNavigate('catalog')} className="hover:text-amber-600">Catalog</button><span>/</span>
        <span className="text-amber-600 font-medium">{product.name}</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="rounded-2xl overflow-hidden bg-amber-50 border border-stone-200 shadow-sm" style={{ minHeight: 360, maxHeight: 480 }}>
          {product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" /> : <div className="min-h-96 flex items-center justify-center text-7xl">📦</div>}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-3"><span className="text-xs font-medium px-2 py-1 rounded-full bg-amber-100 text-amber-800">{product.category}</span><span className={`text-xs px-2 py-1 rounded-full ${product.status === 'Inactive' ? 'bg-red-100 text-red-700' : product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-600'}`}>{product.stock > 0 ? product.status : 'Out of stock'}</span></div>
          <p className="text-xs text-stone-400 font-mono mb-1">Product ID: {product.id}</p>
          <h1 className="text-4xl font-bold text-stone-900 font-display mb-4">{product.name}</h1>
          <p className="text-3xl font-bold text-amber-600 font-display mb-6">{selectedVariant ? `₱${selectedVariant.price.toFixed(2)}` : 'Price not available'}</p>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6"><p className="text-stone-700 text-sm leading-relaxed">{product.description}</p></div>

          <div className="bg-white rounded-xl border border-stone-200 p-4 mb-5">
            <label className="block text-sm font-semibold text-stone-800 font-display mb-2">Choose pack / size</label>
            <select value={selectedVariant?.id || ''} onChange={event => { setSelectedVariantId(event.target.value); setQty(1); }} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm bg-stone-50 focus:border-amber-400" disabled={!availableVariants.length}>
              {availableVariants.map(variant => <option key={variant.id} value={variant.id} disabled={variant.stock < 1}>{formatSize(variant)} — ₱{variant.price.toFixed(2)} ({variant.stock} available)</option>)}
            </select>
            {selectedVariant && <p className="text-xs text-stone-500 mt-2">{selectedVariant.weightGrams ? 'Sold by weight. The chosen pack contains ' + formatSize(selectedVariant) + '.' : 'Sold by unit or pack.'} Stock is tracked separately for each size.</p>}
          </div>

          {selectedVariant && (
            <>
              <div className="flex items-center gap-4 mb-6">
                <p className="text-sm font-semibold text-stone-700 font-display">Quantity</p>
                <div className="flex items-center border border-stone-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(value => Math.max(1, value - 1))} disabled={qty <= 1} className="w-10 h-10 disabled:opacity-30 hover:bg-stone-100 font-bold">−</button>
                  <span className="w-12 text-center font-bold">{qty}</span>
                  <button onClick={() => setQty(value => Math.min(selectedVariant.stock, value + 1))} disabled={qty >= selectedVariant.stock} className="w-10 h-10 disabled:opacity-30 hover:bg-stone-100 font-bold">+</button>
                </div>
                <p className="text-sm font-bold text-amber-600">Subtotal: ₱{(selectedVariant.price * qty).toFixed(2)}</p>
              </div>
              <p className="text-xs text-stone-400 mb-5">{selectedVariant.stock} {selectedVariant.label} unit(s) available</p>
            </>
          )}

          <div className="flex gap-3">
            <button onClick={handleAddToCart} disabled={isOutOfStock} className={`flex-1 border-2 font-bold py-3.5 rounded-xl text-sm transition-all ${added ? 'border-green-500 text-green-600 bg-green-50' : 'border-amber-500 text-amber-600 hover:bg-amber-50'} disabled:opacity-40 disabled:cursor-not-allowed`}>{added ? '✓ Added!' : 'Add to Cart'}</button>
            <button onClick={handleBuyNow} disabled={isOutOfStock} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-40 disabled:cursor-not-allowed">Buy Now</button>
          </div>
          {!availableVariants.length && <p className="text-sm text-red-600 mt-3">No size options are available for this product.</p>}
        </div>
      </div>
    </div>
  );
}
