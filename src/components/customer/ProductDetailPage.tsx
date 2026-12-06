import { useState } from 'react';
import type { View, Product } from '../../types';

interface ProductDetailPageProps {
  product: Product | null;
  onNavigate: (view: View) => void;
  onAddToCart: (product: Product, qty: number) => void;
}

export default function ProductDetailPage({ product, onNavigate, onAddToCart }: ProductDetailPageProps) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <p className="text-stone-400">No product selected.</p>
        <button onClick={() => onNavigate('catalog')} className="mt-4 text-amber-600 font-medium">← Back to Catalog</button>
      </div>
    );
  }

  function handleAddToCart() {
    onAddToCart(product!, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handleBuyNow() {
    onAddToCart(product!, qty);
    onNavigate('cart');
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
        <span>/</span>
        <button onClick={() => onNavigate('catalog')} className="hover:text-amber-600">Catalog</button>
        <span>/</span>
        <span className="text-amber-600 font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden bg-amber-50 border border-stone-200 shadow-sm" style={{ height: 420 }}>
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="rounded-xl overflow-hidden border-2 border-amber-200 bg-amber-50 cursor-pointer hover:border-amber-400 transition-colors" style={{ height: 72 }}>
                <img src={product.image} alt="" className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${
              product.category === 'Premium' ? 'bg-amber-100 text-amber-800' :
              product.category === 'Bundle' ? 'bg-orange-100 text-orange-700' :
              'bg-stone-100 text-stone-700'
            }`}>{product.category}</span>
            <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${
              product.status === 'Active' ? 'bg-green-100 text-green-700' :
              product.status === 'Low Stock' ? 'bg-amber-100 text-amber-700' :
              'bg-red-100 text-red-700'
            }`}>{product.status}</span>
          </div>

          <p className="text-xs text-stone-400 font-mono mb-1">Product ID: {product.id}</p>
          <h1 className="text-4xl font-bold text-stone-900 font-display mb-4">{product.name}</h1>

          <div className="flex items-baseline gap-3 mb-6">
            <p className="text-4xl font-bold text-amber-600 font-display">₱{product.price.toFixed(2)}</p>
            <p className="text-sm text-stone-400">per item</p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-6">
            <p className="text-stone-700 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Product details table */}
          <div className="border border-stone-200 rounded-xl overflow-hidden mb-6">
            {[
              { label: 'Product ID', value: product.id },
              { label: 'Category', value: product.category },
              { label: 'Available Stock', value: `${product.stock} units` },
              { label: 'Status', value: product.status },
              { label: 'Organization', value: 'Beverages' },
            ].map((row, i) => (
              <div key={row.label} className={`flex text-sm ${i % 2 === 0 ? 'bg-white' : 'bg-stone-50'}`}>
                <div className="w-36 px-4 py-2.5 text-stone-500 font-medium border-r border-stone-200">{row.label}</div>
                <div className="flex-1 px-4 py-2.5 text-stone-800 font-display">{row.value}</div>
              </div>
            ))}
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <p className="text-sm font-semibold text-stone-700 font-display">Quantity:</p>
            <div className="flex items-center border border-stone-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setQty(q => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors font-bold"
              >
                −
              </button>
              <span className="w-12 text-center font-bold font-display text-stone-900">{qty}</span>
              <button
                onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                className="w-10 h-10 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors font-bold"
              >
                +
              </button>
            </div>
            <p className="text-sm font-bold text-amber-600 font-display">
              Total: ₱{(product.price * qty).toFixed(2)}
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              className={`flex-1 border-2 font-bold py-3.5 rounded-xl text-sm transition-all font-display ${
                added
                  ? 'border-green-500 text-green-600 bg-green-50'
                  : 'border-amber-500 text-amber-600 hover:bg-amber-50'
              }`}
            >
              {added ? '✓ Added to Cart!' : 'Add to Cart'}
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl text-sm transition-all font-display shadow-sm"
            >
              Buy Now
            </button>
          </div>

          <div className="flex items-center gap-6 mt-4 text-xs text-stone-500">
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              100% Natural
            </div>
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              No Preservatives
            </div>
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Free Delivery ₱500+
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
