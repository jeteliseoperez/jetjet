import { useState } from 'react';
import type { View, CartItem } from '../../types';

interface CheckoutPageProps {
  cart: CartItem[];
  onNavigate: (view: View) => void;
  onPlaceOrder: (details: { name: string; contact: string; address: string; paymentMethod: string }) => Promise<void>;
  initialDetails?: { name: string; contact: string; address: string };
}

const PAYMENT_METHODS = ['GCash', 'Cash on Delivery'];

export default function CheckoutPage({ cart, onNavigate, onPlaceOrder, initialDetails }: CheckoutPageProps) {
  const [form, setForm] = useState({
    name: initialDetails?.name || '',
    contact: initialDetails?.contact || '',
    address: initialDetails?.address || '',
    paymentMethod: 'Cash on Delivery',
  });
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const shipping = subtotal >= 500 ? 0 : 60;
  const total = subtotal + shipping;
  const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Manila' });

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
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

  if (!cart.length) {
    return <div className="max-w-4xl mx-auto px-6 py-20 text-center"><h2 className="text-2xl font-bold text-stone-800">Your cart is empty</h2><button onClick={() => onNavigate('catalog')} className="mt-4 text-amber-600 font-semibold">Browse products</button></div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6"><button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button><span>/</span><button onClick={() => onNavigate('cart')} className="hover:text-amber-600">Cart</button><span>/</span><span className="text-amber-600">Checkout</span></div>
      <h1 className="text-3xl font-bold text-stone-900 font-display mb-2">Checkout</h1>
      <p className="text-sm text-stone-500 mb-8">Order date: {today}</p>

      <div className="flex items-center gap-2 mb-8">
        {['Cart', 'Checkout', 'Confirmation'].map((step, index) => <div key={step} className="flex items-center gap-2"><div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${index < 2 ? 'bg-amber-500 text-white' : 'bg-stone-200 text-stone-500'}`}>{index === 0 ? '✓' : index + 1}</div><span className={`text-sm font-medium ${index === 1 ? 'text-amber-600' : 'text-stone-500'}`}>{step}</span>{index < 2 && <div className="w-8 h-0.5 bg-stone-200" />}</div>)}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4">1. Delivery Information</h2>
              <div className="space-y-4">
                <div><label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase">Customer Name *</label><input value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} required className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm" /></div>
                <div><label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase">Contact Number *</label><input type="tel" value={form.contact} onChange={event => setForm(current => ({ ...current, contact: event.target.value }))} required className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm" /></div>
                <div><label className="block text-xs font-semibold text-stone-600 mb-1.5 uppercase">Delivery Address *</label><textarea value={form.address} onChange={event => setForm(current => ({ ...current, address: event.target.value }))} required rows={3} className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm resize-none" /></div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4">2. Payment Method</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(method => <label key={method} className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer ${form.paymentMethod === method ? 'border-amber-500 bg-amber-50' : 'border-stone-200 hover:border-amber-300'}`}>
                  <input type="radio" name="payment" value={method} checked={form.paymentMethod === method} onChange={() => setForm(current => ({ ...current, paymentMethod: method }))} className="accent-amber-500" />
                  <div><p className="font-semibold text-stone-800 text-sm">{method}</p><p className="text-xs text-stone-400">{method === 'GCash' ? 'Send payment using GCash after order confirmation' : 'Pay the rider when your order arrives'}</p></div>
                </label>)}
              </div>
              <p className="text-xs text-stone-500 mt-4">This prototype records your selected payment method and keeps the payment pending for admin verification. It does not collect card details or automatically charge GCash.</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24">
              <h2 className="font-bold text-stone-900 font-display text-lg mb-4">3. Order Summary</h2>
              <div className="space-y-3 mb-4">
                {cart.map(item => <div key={`${item.product.id}-${item.variant.id}`} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-amber-50 flex-shrink-0">{item.product.image ? <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium text-stone-800 truncate">{item.product.name}</p><p className="text-xs text-stone-400">{item.variant.label} · Qty {item.quantity}</p></div>
                  <p className="text-sm font-bold text-amber-600">₱{(item.variant.price * item.quantity).toFixed(2)}</p>
                </div>)}
              </div>
              <div className="border-t border-stone-100 pt-3 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-stone-500">Subtotal</span><span>₱{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-stone-500">Shipping</span><span>{shipping === 0 ? 'FREE' : `₱${shipping.toFixed(2)}`}</span></div>
                <div className="flex justify-between font-bold border-t border-stone-200 pt-2"><span>Total</span><span className="text-amber-600">₱{total.toFixed(2)}</span></div>
              </div>
              <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700"><p className="font-semibold">Payment: {form.paymentMethod}</p><p className="mt-1">{form.paymentMethod === 'GCash' ? 'Admin will provide or confirm the GCash payment instructions.' : 'Please prepare the exact amount for the delivery rider.'}</p></div>
              <button type="submit" disabled={submitting} className="w-full mt-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold py-4 rounded-xl">{submitting ? 'Placing Order…' : `Place Order — ₱${total.toFixed(2)}`}</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
