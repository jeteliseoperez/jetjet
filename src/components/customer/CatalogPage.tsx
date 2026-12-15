import { useState } from 'react';
import type { View, Product } from '../../types';


interface CatalogPageProps {
  products: Product[];
  initialCategory?: string;
  onNavigate: (view: View) => void;
  onSelectProduct: (p: Product) => void;
  onAddToCart: (product: Product) => void;
}

export default function CatalogPage({ products, initialCategory = 'All', onNavigate, onSelectProduct, onAddToCart }: CatalogPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('default');
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories = ['All', ...Array.from(new Set(products.map(product => product.category).filter(Boolean))).sort()];

  const filtered = products
    .filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = category === 'All' || p.category === category;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  function handleAddToCart(product: Product) {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-stone-400 mb-2">
          <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
          <span>/</span>
          <span className="text-amber-600 font-medium">Product Catalog</span>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-stone-900 font-display">Product Catalog</h1>
            <p className="text-stone-500 text-sm mt-1">Available products — {filtered.length} products</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-stone-50"
          />
        </div>
        <div className="flex gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                category === cat
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="border border-stone-200 rounded-xl px-3 py-2 text-sm text-stone-700 bg-stone-50 focus:border-amber-400"
        >
          <option value="default">Sort: Default</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name: A–Z</option>
        </select>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-display text-lg font-semibold text-stone-600">No products found</p>
          <p className="text-sm">Try a different search term or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(product => (
            <div
              key={product.id}
              className="h-full bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 hover:shadow-md transition-all group flex flex-col"
            >
              <div
                className="relative h-52 cursor-pointer overflow-hidden bg-amber-50"
                onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
              >
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">🥤</div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${
                    product.category === 'Fruit Juice' ? 'bg-amber-100 text-amber-800' :
                    product.category === 'Mixed Drinks' ? 'bg-orange-100 text-orange-700' :
                    'bg-stone-100 text-stone-700'
                  }`}>{product.category}</span>
                  {product.status === 'Low Stock' && (
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-700 font-display">Low Stock</span>
                  )}
                </div>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <p className="text-xs text-stone-400 font-mono mb-1">{product.id}</p>
                <h3
                  className="font-bold text-stone-900 font-display text-lg cursor-pointer hover:text-amber-600 transition-colors"
                  onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
                >
                  {product.name}
                </h3>
                <p className="text-stone-500 text-xs mt-1 line-clamp-2 leading-relaxed min-h-[2.25rem]">{product.description}</p>

                <div className="flex items-center justify-between mt-4">
                  <p className="text-2xl font-bold text-amber-600 font-display">₱{product.price.toFixed(2)}</p>
                  <p className="text-xs text-stone-400">{product.stock} in stock</p>
                </div>

                <div className="flex gap-2 mt-auto pt-3">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className={`flex-1 border font-medium py-2.5 rounded-xl text-sm transition-all ${
                      addedId === product.id
                        ? 'border-green-500 text-green-600 bg-green-50'
                        : 'border-amber-500 text-amber-600 hover:bg-amber-50'
                    }`}
                  >
                    {addedId === product.id ? '✓ Added!' : 'Add to Cart'}
                  </button>
                  <button
                    onClick={() => { onSelectProduct(product); onNavigate('product-detail'); }}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 rounded-xl text-sm transition-all"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
