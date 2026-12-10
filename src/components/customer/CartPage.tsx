import type { View, CartItem } from '../../types';

interface CartPageProps {
  cart: CartItem[];
  onNavigate: (view: View) => void;
  onUpdateQty: (productId: string, qty: number, variantId: string) => void;
  onRemove: (productId: string, variantId: string) => void;
}

export default function CartPage({ cart, onNavigate, onUpdateQty, onRemove }: CartPageProps) {
  const subtotal = cart.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 60;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return <div className="max-w-6xl mx-auto px-6 py-20 text-center"><div className="text-6xl mb-4">🛒</div><h2 className="text-2xl font-bold text-stone-800 font-display mb-2">Your Cart is Empty</h2><p className="text-stone-500 mb-6">Choose a product and package size to get started.</p><button onClick={() => onNavigate('catalog')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3 rounded-xl">Browse Products</button></div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6"><button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button><span>/</span><span className="text-amber-600">Shopping Cart</span></div>
      <h1 className="text-3xl font-bold text-stone-900 font-display mb-8">Shopping Cart</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={`${item.product.id}-${item.variant.id}`} className="bg-white rounded-2xl border border-stone-200 p-5 flex gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">{item.product.image ? <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs text-stone-400 font-mono">{item.product.id}</p><h3 className="font-bold text-stone-900 font-display">{item.product.name}</h3><p className="text-xs text-amber-700 mt-1 font-medium">{item.variant.label}</p><p className="text-xs text-stone-400 mt-0.5">{item.product.category}</p></div>
                  <button onClick={() => onRemove(item.product.id, item.variant.id)} className="text-stone-400 hover:text-red-500 p-1" aria-label="Remove item">✕</button>
                </div>
                <div className="flex items-center justify-between mt-3 gap-3">
                  <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                    <button onClick={() => item.quantity > 1 ? onUpdateQty(item.product.id, item.quantity - 1, item.variant.id) : onRemove(item.product.id, item.variant.id)} className="w-8 h-8 hover:bg-stone-100 font-bold">−</button>
                    <span className="w-10 text-center font-bold text-sm">{item.quantity}</span>
                    <button onClick={() => onUpdateQty(item.product.id, item.quantity + 1, item.variant.id)} disabled={item.quantity >= item.variant.stock} className="w-8 h-8 hover:bg-stone-100 disabled:opacity-30 font-bold">+</button>
                  </div>
                  <div className="text-right"><p className="font-bold text-amber-600">₱{(item.variant.price * item.quantity).toFixed(2)}</p><p className="text-xs text-stone-400">₱{item.variant.price.toFixed(2)} each</p></div>
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => onNavigate('catalog')} className="text-sm text-amber-600 hover:text-amber-700 font-medium">← Continue Shopping</button>
        </div>

        <div>
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
            <h2 className="font-bold text-stone-900 font-display text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {cart.map(item => <div key={`${item.product.id}-${item.variant.id}`} className="flex justify-between text-sm gap-3"><span className="text-stone-600">{item.product.name} · {item.variant.label} × {item.quantity}</span><span className="font-medium whitespace-nowrap">₱{(item.variant.price * item.quantity).toFixed(2)}</span></div>)}
            </div>
            <div className="border-t border-stone-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-stone-500">Subtotal</span><span>₱{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-stone-500">Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}</span></div>
              {shipping === 0 && <p className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">You qualify for free delivery.</p>}
              {shipping > 0 && <p className="text-xs text-stone-400 bg-stone-50 px-3 py-1.5 rounded-lg">Add ₱{(500 - subtotal).toFixed(2)} for free delivery.</p>}
            </div>
            <div className="border-t border-stone-200 mt-3 pt-3 flex justify-between"><span className="font-bold text-stone-900">Total</span><span className="font-bold text-amber-600 text-xl">₱{total.toFixed(2)}</span></div>
            <button onClick={() => onNavigate('checkout')} className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl">Proceed to Checkout</button>
            <div className="mt-4 space-y-2 text-xs text-stone-400"><p>Accepted payment methods:</p><p>• GCash</p><p>• Cash on Delivery</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
