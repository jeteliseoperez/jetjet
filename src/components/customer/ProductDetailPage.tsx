import { useEffect, useState } from 'react';
import type { View, Product, ProductVariant, ProductReview } from '../../types';
import { fetchProductReviews } from '../../lib/database';

interface ProductDetailPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
  onAddToCart: (product: Product, qty: number, variant: ProductVariant) => void;
}

export default function ProductDetailPage({ product, onNavigate, onAddToCart }: ProductDetailPageProps) {
  const [qty, setQty] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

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
  const isOutOfStock = product.status === 'Inactive' || product.isArchived || !selectedVariant || selectedVariant.stock < 1;
  const formatSize = (variant: ProductVariant) => variant.label;

  function handleAddToCart() {
    if (product.status === 'Inactive' || product.isArchived || !selectedVariant || qty > selectedVariant.stock) return;
    onAddToCart(product!, qty, selectedVariant);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  function handleBuyNow() {
    if (product.status === 'Inactive' || product.isArchived || !selectedVariant || qty > selectedVariant.stock) return;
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
          {(product.status === 'Inactive' || product.isArchived) && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">This product is currently unavailable for purchase.</p>}
          <h1 className="text-4xl font-bold text-stone-900 font-display mb-4">{product.name}</h1>
          <p className="text-3xl font-bold text-amber-600 font-display mb-6">{selectedVariant ? `₱${selectedVariant.price.toFixed(2)}` : 'Price not available'}</p>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6"><p className="text-stone-700 text-sm leading-relaxed">{product.description}</p></div>

          <div className="bg-white rounded-xl border border-stone-200 p-4 mb-5">
            <label className="block text-sm font-semibold text-stone-800 font-display mb-2">Choose pack/sachet</label>
            <select value={selectedVariant?.id || ''} onChange={event => { setSelectedVariantId(event.target.value); setQty(1); }} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm bg-stone-50 focus:border-amber-400" disabled={!availableVariants.length}>
              {availableVariants.map(variant => <option key={variant.id} value={variant.id} disabled={variant.stock < 1}>{formatSize(variant)} — ₱{variant.price.toFixed(2)} ({variant.stock} available)</option>)}
            </select>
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
              <p className="text-xs text-stone-400 mb-5">{selectedVariant.stock} {selectedVariant.label} available</p>
            </>
          )}

          <div className="flex gap-3">
            <button onClick={handleAddToCart} disabled={isOutOfStock} className={`flex-1 border-2 font-bold py-3.5 rounded-xl text-sm transition-all ${added ? 'border-green-500 text-green-600 bg-green-50' : 'border-amber-500 text-amber-600 hover:bg-amber-50'} disabled:opacity-40 disabled:cursor-not-allowed`}>{added ? '✓ Added!' : 'Add to Cart'}</button>
            <button onClick={handleBuyNow} disabled={isOutOfStock} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl text-sm disabled:opacity-40 disabled:cursor-not-allowed">Buy Now</button>
          </div>
          {!availableVariants.length && <p className="text-sm text-red-600 mt-3">No size options are available for this product.</p>}
        </div>
      </div>
      <section className="mt-14 border-t border-stone-200 pt-8">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-5">
          <div><h2 className="text-2xl font-bold text-stone-900 font-display">Customer Reviews</h2><p className="text-sm text-stone-500 mt-1">Feedback from customers who completed a purchase.</p></div>
          {reviews.some(review => review.rating !== null) && <div className="text-right"><p className="text-2xl font-bold text-amber-600">{(reviews.filter(review => review.rating !== null).reduce((sum, review) => sum + (review.rating || 0), 0) / reviews.filter(review => review.rating !== null).length).toFixed(1)} <span className="text-amber-500">★</span></p><p className="text-xs text-stone-500">Average rating · {reviews.filter(review => review.rating !== null).length} ratings</p></div>}
        </div>
        {reviewsLoading ? <p className="text-sm text-stone-400 py-6">Loading reviews…</p>
          : reviews.length === 0 ? <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-500">No reviews yet for this product.</div>
          : <div className="space-y-3">{reviews.map(review => <article key={review.id} className="rounded-xl border border-stone-200 bg-white p-4"><div className="flex items-center justify-between gap-3">{review.rating !== null && <span className="text-amber-500 tracking-wide">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span>}<span className="text-xs text-stone-400">{new Date(review.createdAt).toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Manila'})}</span></div>{review.review && <p className="text-sm text-stone-700 mt-2 whitespace-pre-wrap">{review.review}</p>}<p className="text-xs text-green-700 mt-2">Verified purchase</p></article>)}</div>}
      </section>
    </div>
  );
}
