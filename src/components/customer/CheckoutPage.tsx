import { useState } from 'react';
import type { View, CartItem } from '../../types';

interface CheckoutPageProps {
  cart: CartItem[];
  onNavigate: (view: View) => void;
  onPlaceOrder: (details: { name: string; contact: string; address: string; paymentMethod: string }) => Promise<void>;
  initialDetails?: { name: string; contact: string; address: string };
}

const PAYMENT_METHODS = ['GCash', 'Cash on Delivery', 'Credit Card', 'Bank Transfer'];

export default function CheckoutPage({ cart, onNavigate, onPlaceOrder, initialDetails }: CheckoutPageProps) {
  const [form, setForm] = useState({
    name: initialDetails?.name || '',
    contact: initialDetails?.contact || '',
    address: initialDetails?.address || '',
    paymentMethod: 'Cash on Delivery',
  });
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 60;
  const total = subtotal + shipping;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cart.length) { onNavigate('cart'); return; }
    setSubmitting(true);
    try {
      await onPlaceOrder(form);
      onNavigate('order-confirmation');
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
        <span>/</span>
        <button onClick={() => onNavigate('cart')} className="hover:text-amber-600">Cart</button>
        <span>/</span>
        <span className="text-amber-600 font-medium">Checkout</span>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 font-display mb-8">Checkout</h1>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {['Cart', 'Checkout', 'Confirmation'].map((step, i) => (
          <div key={step} className="flex items-center gap-2">
            <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
              i === 0 ? 'bg-green-500 text-white' : i === 1 ? 'bg-amber-500 text-white' : 'bg-stone-200 text-stone-500'
            }`}>
              {i === 0 ? '✓' : i + 1}
            </div>
            <span className={`text-sm font-medium ${i === 1 ? 'text-amber-600' : 'text-stone-500'}`}>{step}</span>
            {i < 2 && <div className="w-8 h-0.5 bg-stone-200" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: form */}
          <div className="lg:col-span-3 space-y-6">
            {/* Delivery info */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold">1</span>
                Delivery Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase tracking-wide font-display">
                    Customer Name *
                  </label>
                  <input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase tracking-wide font-display">
                    Contact Number *
                  </label>
                  <input
                    value={form.contact}
                    onChange={e => setForm(f => ({ ...f, contact: e.target.value }))}
                    required
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase tracking-wide font-display">
                    Delivery Address *
                  </label>
                  <textarea
                    value={form.address}
                    onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                    required
                    rows={3}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold">2</span>
                Payment Method
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(pm => (
                  <label
                    key={pm}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      form.paymentMethod === pm
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={pm}
                      checked={form.paymentMethod === pm}
                      onChange={() => setForm(f => ({ ...f, paymentMethod: pm }))}
                      className="accent-amber-500"
                    />
                    <div>
                      <p className="font-semibold text-stone-800 text-sm font-display">{pm}</p>
                      <p className="text-xs text-stone-400">
                        {pm === 'GCash' ? 'Mobile wallet' :
                         pm === 'Cash on Delivery' ? 'Pay on delivery' :
                         pm === 'Credit Card' ? 'Visa/Mastercard' : 'Direct transfer'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: order summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center font-bold">3</span>
                Order Summary
              </h2>

              <div className="space-y-3 mb-4">
                {cart.map(item => (
                  <div key={item.product.id} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-amber-50 flex-shrink-0">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-800 truncate font-display">{item.product.name}</p>
                      <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-bold text-amber-600 font-display">
                      ₱{(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-stone-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="font-medium">₱{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Shipping</span>
                  <span className={shipping === 0 ? 'text-green-600 font-medium' : 'font-medium'}>
                    {shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-stone-200 pt-2">
                  <span className="font-display">Total</span>
                  <span className="text-amber-600 font-display">₱{total.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700">
                <p className="font-semibold mb-1 font-display">Payment: {form.paymentMethod}</p>
                <p>{form.paymentMethod === 'GCash' ? 'You will receive a GCash payment link after placing your order.' :
                    form.paymentMethod === 'Cash on Delivery' ? 'Prepare the exact amount upon delivery.' :
                    form.paymentMethod === 'Credit Card' ? 'You will be redirected to the payment gateway.' :
                    'Bank details will be sent to your email.'}</p>
              </div>

              <p className="mt-3 text-xs text-stone-400">This checkout records your selected payment method. Online wallet/card payments are not charged by this prototype.</p>
              <button
                type="submit"
                disabled={submitting || cart.length === 0}
                className="w-full mt-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all font-display text-base shadow-sm"
              >
                {submitting ? 'Placing Order…' : `Place Order — ₱${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
