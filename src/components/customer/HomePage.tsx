import type { View, Product } from '../../types';

interface HomePageProps {
  products: Product[];
  onNavigate: (view: View) => void;
  onOpenCatalog: (category?: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export default function HomePage({ products, onNavigate, onOpenCatalog, onSelectProduct, onAddToCart }: HomePageProps) {
  const featured = products.filter(product => product.status !== 'Inactive').slice(0, 3);
  const categories = [
    { label: 'Dried Snacks', description: 'Dried fruit and snack packs', color: 'from-emerald-600 to-green-800', icon: '🥭' },
    { label: 'Fruit Juice', description: 'Single-fruit refreshing juices', color: 'from-amber-500 to-amber-700', icon: '🍎' },
    { label: 'Lemonade', description: 'Bright and citrusy drinks', color: 'from-blue-500 to-cyan-600', icon: '🍋' },
    { label: 'Iced Tea', description: 'Chilled tea refreshments', color: 'from-orange-400 to-orange-600', icon: '🧋' },
    { label: 'Mixed Drinks', description: 'Blended fruit combinations', color: 'from-yellow-500 to-amber-600', icon: '🍹' },
  ];

  return (
    <div>
      <section className="relative overflow-hidden" style={{ minHeight: 460 }}>
        <div className="absolute inset-0"><img src="https://images.unsplash.com/photo-1583577612013-4fecf7bf8f13?w=1400&h=600&fit=crop&auto=format" alt="Fresh tropical beverages" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-amber-900/90 via-amber-800/70 to-transparent" /></div>
        <div className="relative z-10 max-w-6xl mx-auto px-6 py-24">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-full px-4 py-1.5 mb-6"><div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /><span className="text-amber-200 text-xs font-medium tracking-wide">Drymunch</span></div>
          <h1 className="text-5xl font-bold text-white font-display mb-4 leading-tight max-w-lg">Good products.<br /><span className="text-amber-300">Simple shopping.</span></h1>
          <p className="text-amber-100 text-lg max-w-md mb-8 leading-relaxed">Browse available products, choose the pack or size you need, and place your order online.</p>
          <div className="flex items-center gap-4"><button onClick={() => onOpenCatalog()} className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-3.5 rounded-xl">Shop Now</button><button onClick={() => onOpenCatalog()} className="border border-white/40 text-white hover:bg-white/10 px-8 py-3.5 rounded-xl">View Catalog</button></div>
        </div>
      </section>

      <div className="bg-amber-800 text-white py-5">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-10">
          <div className="text-center"><p className="text-2xl font-bold text-amber-200">{products.length}</p><p className="text-xs text-amber-300">Available Products</p></div>
          <div className="text-center"><p className="text-2xl font-bold text-amber-200">{products.filter(product => product.stock > 0 && product.status !== 'Inactive').length}</p><p className="text-xs text-amber-300">In Stock</p></div>
          <div className="text-center"><p className="text-2xl font-bold text-amber-200">{new Set(products.map(product => product.category)).size}</p><p className="text-xs text-amber-300">Product Categories</p></div>
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-6 py-14">
        <h2 className="text-2xl font-bold text-stone-900 font-display mb-6">Shop by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {categories.map(category => {
            const count = products.filter(product => product.category === category.label && product.status !== 'Inactive').length;
            return <button key={category.label} onClick={() => onOpenCatalog(category.label)} className={`bg-gradient-to-br ${category.color} rounded-2xl p-6 text-left text-white hover:scale-[1.02] transition-transform shadow-md`}><div className="text-3xl mb-3">{category.icon}</div><p className="font-bold text-lg font-display">{category.label}</p><p className="text-white/80 text-xs mt-0.5">{category.description}</p><p className="text-white/90 text-xs mt-2">{count} available</p></button>;
          })}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="flex items-center justify-between mb-6"><h2 className="text-2xl font-bold text-stone-900 font-display">Available Products</h2><button onClick={() => onOpenCatalog()} className="text-sm text-amber-600 hover:text-amber-700 font-semibold">View All →</button></div>
        {featured.length === 0 ? <div className="bg-white border border-stone-200 rounded-2xl text-center py-16"><p className="text-4xl mb-3">📦</p><p className="font-semibold text-stone-700">No products available yet</p><p className="text-sm text-stone-400 mt-1">Please check back later.</p></div> : <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map(product => <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 hover:shadow-md transition-all">
            <button onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }} className="relative h-48 w-full overflow-hidden bg-amber-50 text-left">{product.image ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-5xl">📦</div>}<span className="absolute top-3 left-3 text-xs px-2 py-1 rounded-full bg-white/90 text-amber-800">{product.category}</span></button>
            <div className="p-4"><p className="text-xs text-stone-400 font-mono mb-1">{product.id}</p><button onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }} className="font-bold text-stone-900 hover:text-amber-600">{product.name}</button><p className="text-stone-500 text-xs mt-1 line-clamp-2">{product.description}</p><div className="flex items-center justify-between mt-3"><p className="text-xl font-bold text-amber-600">From ₱{product.price.toFixed(2)}</p><p className="text-xs text-stone-400">{product.stock} units</p></div><div className="flex gap-2 mt-3"><button onClick={() => onAddToCart(product)} disabled={!product.variants.length || product.variants[0].stock < 1} className="flex-1 border border-amber-500 text-amber-600 hover:bg-amber-50 disabled:opacity-40 font-medium py-2 rounded-xl text-sm">Add to Cart</button><button onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }} className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2 rounded-xl text-sm">View Details</button></div></div>
          </div>)}
        </div>}
      </section>
      <section className="bg-gradient-to-r from-amber-600 to-orange-500 py-14"><div className="max-w-6xl mx-auto px-6 text-center"><h2 className="text-3xl font-bold text-white font-display mb-3">Find the size that works for you</h2><p className="text-amber-100 mb-6">Choose an available pack size or quantity on each product page.</p><button onClick={() => onOpenCatalog()} className="bg-white text-amber-700 hover:bg-amber-50 font-bold px-8 py-3 rounded-xl">Browse Catalog</button></div></section>
    </div>
  );
}
