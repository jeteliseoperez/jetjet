import type { View, CartItem } from '../../types';

interface CartPageProps {
  cart: CartItem[];
  onNavigate: (view: View) => void;
  onUpdateQty: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
}

export default function CartPage({ cart, onNavigate, onUpdateQty, onRemove }: CartPageProps) {
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 60;
  const total = subtotal + shipping;

  if (cart.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-stone-800 font-display mb-2">Your Cart is Empty</h2>
        <p className="text-stone-500 mb-6">Add some refreshing beverages to get started!</p>
        <button
          onClick={() => onNavigate('catalog')}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3 rounded-xl transition-all font-display"
        >
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
        <span>/</span>
        <span className="text-amber-600 font-medium">Shopping Cart</span>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 font-display mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.product.id} className="bg-white rounded-2xl border border-stone-200 p-5 flex gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-stone-400 font-mono">{item.product.id}</p>
                    <h3 className="font-bold text-stone-900 font-display">{item.product.name}</h3>
                    <p className="text-xs text-stone-500 mt-0.5">{item.product.category}</p>
                  </div>
                  <button
                    onClick={() => onRemove(item.product.id)}
                    className="text-stone-400 hover:text-red-500 transition-colors p-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => item.quantity > 1 ? onUpdateQty(item.product.id, item.quantity - 1) : onRemove(item.product.id)}
                      className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors font-bold text-sm"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-bold font-display text-stone-800 text-sm">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQty(item.product.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center text-stone-600 hover:bg-stone-100 transition-colors font-bold text-sm"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-bold text-amber-600 font-display">
                    ₱{(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={() => onNavigate('catalog')}
            className="text-sm text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Continue Shopping
          </button>
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
            <h2 className="font-bold text-stone-900 font-display text-lg mb-4">Order Summary</h2>

            <div className="space-y-3 mb-4">
              {cart.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="text-stone-600">{item.product.name} × {item.quantity}</span>
                  <span className="font-medium text-stone-800">₱{(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-100 pt-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Subtotal</span>
                <span className="text-stone-800 font-medium">₱{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : 'text-stone-800 font-medium'}>
                  {shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}
                </span>
              </div>
              {shipping === 0 && (
                <p className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                  🎉 You qualify for free delivery!
                </p>
              )}
              {shipping > 0 && (
                <p className="text-xs text-stone-400 bg-stone-50 px-3 py-1.5 rounded-lg">
                  Add ₱{(500 - subtotal).toFixed(2)} more for free delivery
                </p>
              )}
            </div>

            <div className="border-t border-stone-200 mt-3 pt-3 flex justify-between">
              <span className="font-bold text-stone-900 font-display">Total</span>
              <span className="font-bold text-amber-600 font-display text-xl">₱{total.toFixed(2)}</span>
            </div>

            <button
              onClick={() => onNavigate('checkout')}
              className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl transition-all font-display shadow-sm"
            >
              Proceed to Checkout
            </button>

            <div className="mt-4 space-y-2">
              {['GCash', 'Credit Card', 'Cash on Delivery', 'Bank Transfer'].map(pm => (
                <div key={pm} className="flex items-center gap-2 text-xs text-stone-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  {pm} accepted
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
