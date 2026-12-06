import type { View, Product } from '../../types';
import { PRODUCTS } from '../../data';

interface HomePageProps {
  onNavigate: (view: View) => void;
  onSelectProduct: (p: Product) => void;
  onAddToCart: (product: Product) => void;
}

export default function HomePage({ onNavigate, onSelectProduct, onAddToCart }: HomePageProps) {
  const featured = PRODUCTS.slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ minHeight: 480 }}>
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1583577612013-4fecf7bf8f13?w=1400&h=600&fit=crop&auto=format"
            alt="Assorted tropical fruit juices"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-amber-900/90 via-amber-800/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-24">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-full px-4 py-1.5 mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-amber-200 text-xs font-medium font-display tracking-wide">Drymunch — Beverages</span>
          </div>
          <h1 className="text-5xl font-bold text-white font-display mb-4 leading-tight max-w-lg">
            Freshness in Every<br />
            <span className="text-amber-300">Tropical Sip</span>
          </h1>
          <p className="text-amber-100 text-lg max-w-md mb-8 leading-relaxed">
            Refreshing drinks for every moment—from tropical fruit juices to iced tea, bottled water, and powdered favorites.
          </p>
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('catalog')}
              className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-xl font-display"
            >
              Shop Now
            </button>
            <button
              onClick={() => onNavigate('catalog')}
              className="border border-white/40 text-white hover:bg-white/10 px-8 py-3.5 rounded-xl transition-all font-medium"
            >
              View Catalog
            </button>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="bg-amber-800 text-white py-4">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-8">
          {[
            { label: 'Beverage Products', value: '8' },
            { label: 'Happy Customers', value: '200+' },
            { label: 'Orders Delivered', value: '1,200+' },
            { label: 'Customer Satisfaction', value: '98%' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-bold font-display text-amber-200">{s.value}</p>
              <p className="text-xs text-amber-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-6 py-14">
        <h2 className="text-2xl font-bold text-stone-900 font-display mb-6">Shop by Category</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Premium', color: 'from-amber-500 to-amber-700', icon: '⭐', count: 2 },
            { label: 'Regular', color: 'from-orange-400 to-orange-600', icon: '🍊', count: 4 },
            { label: 'Bundle', color: 'from-yellow-500 to-amber-600', icon: '🎁', count: 2 },
          ].map(cat => (
            <button
              key={cat.label}
              onClick={() => onNavigate('catalog')}
              className={`bg-gradient-to-br ${cat.color} rounded-2xl p-6 text-left text-white hover:scale-[1.02] transition-transform shadow-md`}
            >
              <div className="text-3xl mb-3">{cat.icon}</div>
              <p className="font-bold text-lg font-display">{cat.label}</p>
              <p className="text-white/70 text-xs mt-0.5">{cat.count} products</p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-stone-900 font-display">Featured Products</h2>
          <button
            onClick={() => onNavigate('catalog')}
            className="text-sm text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1"
          >
            View All
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 hover:shadow-md transition-all group"
            >
              <div
                className="relative h-48 cursor-pointer overflow-hidden bg-amber-50"
                onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${
                    product.category === 'Premium' ? 'bg-amber-100 text-amber-800' :
                    product.category === 'Bundle' ? 'bg-orange-100 text-orange-700' :
                    'bg-stone-100 text-stone-700'
                  }`}>{product.category}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-stone-400 font-mono mb-1">{product.id}</p>
                <h3
                  className="font-bold text-stone-900 font-display cursor-pointer hover:text-amber-600 transition-colors"
                  onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
                >
                  {product.name}
                </h3>
                <p className="text-stone-500 text-xs mt-1 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <p className="text-xl font-bold text-amber-600 font-display">₱{product.price.toFixed(2)}</p>
                  <p className="text-xs text-stone-400">{product.stock} in stock</p>
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => onAddToCart(product)}
                    className="flex-1 border border-amber-500 text-amber-600 hover:bg-amber-50 font-medium py-2 rounded-xl text-sm transition-all"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 rounded-xl text-sm transition-all"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banner */}
      <section className="bg-gradient-to-r from-amber-600 to-orange-500 py-14">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white font-display mb-3">Free Delivery on Orders ₱500+</h2>
          <p className="text-amber-100 mb-6">Order your favorite beverages and enjoy free delivery across Metro Manila</p>
          <button
            onClick={() => onNavigate('catalog')}
            className="bg-white text-amber-700 hover:bg-amber-50 font-bold px-8 py-3 rounded-xl transition-all font-display shadow-lg"
          >
            Shop Now
          </button>
        </div>
      </section>
    </div>
  );
}
