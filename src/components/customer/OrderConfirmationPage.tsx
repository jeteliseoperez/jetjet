import type { View, Order } from '../../types';

interface OrderConfirmationPageProps {
  lastOrder: Order | null;
  onNavigate: (view: View) => void;
}

export default function OrderConfirmationPage({ lastOrder, onNavigate }: OrderConfirmationPageProps) {
  const order = lastOrder ?? {
    id: 'ORD-B0024',
    items: [],
    total: 0,
    date: '2026-09-28',
    status: 'Processing' as const,
    paymentMethod: 'GCash',
    deliveryAddress: '123 Rizal St., Brgy. Poblacion, Makati City',
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      {/* Success icon */}
      <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
        <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <h1 className="text-3xl font-bold text-stone-900 font-display mb-2">Order Placed!</h1>
      <p className="text-stone-500 mb-8">
        Thank you for your order. Your beverages are being prepared!
      </p>

      {/* Order details card */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 text-left mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-stone-400 font-mono">Order ID</p>
            <p className="font-bold text-amber-600 font-display text-lg">{order.id}</p>
          </div>
          <span className="bg-amber-100 text-amber-700 text-xs font-medium px-3 py-1.5 rounded-full font-display">
            {order.status}
          </span>
        </div>

        <div className="border-t border-stone-100 pt-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-stone-400 text-xs mb-1">Date</p>
              <p className="font-medium text-stone-800">{order.date}</p>
            </div>
            <div>
              <p className="text-stone-400 text-xs mb-1">Payment Method</p>
              <p className="font-medium text-stone-800">{order.paymentMethod}</p>
            </div>
            <div className="col-span-2">
              <p className="text-stone-400 text-xs mb-1">Delivery Address</p>
              <p className="font-medium text-stone-800">{order.deliveryAddress}</p>
            </div>
          </div>
        </div>

        {order.items.length > 0 && (
          <div className="border-t border-stone-100 pt-4 mt-4">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-3">Items Ordered</p>
            <div className="space-y-3">
              {order.items.map(item => (
                <div key={item.product.id} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-stone-800 font-display text-sm">{item.product.name}</p>
                    <p className="text-xs text-stone-400">Qty: {item.quantity} × ₱{item.product.price.toFixed(2)}</p>
                  </div>
                  <p className="font-bold text-amber-600 font-display">
                    ₱{(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="border-t border-stone-100 mt-4 pt-3 flex justify-between font-bold">
              <span className="font-display">Total Amount</span>
              <span className="text-amber-600 font-display text-lg">₱{order.total.toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      {/* What's next */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-left mb-8">
        <h3 className="font-bold text-amber-800 font-display mb-3">What happens next?</h3>
        <div className="space-y-2">
          {[
            { step: '1', text: 'Order is confirmed and being processed by our team.' },
            { step: '2', text: 'Your beverages will be prepared and packed securely for delivery.' },
            { step: '3', text: 'Delivery within 1-3 business days.' },
            { step: '4', text: 'Track your order in "My Orders" section.' },
          ].map(s => (
            <div key={s.step} className="flex items-start gap-3 text-sm text-amber-700">
              <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 font-bold flex items-center justify-center text-xs flex-shrink-0 font-display">
                {s.step}
              </span>
              {s.text}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          onClick={() => onNavigate('my-orders')}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3 rounded-xl transition-all font-display"
        >
          View My Orders
        </button>
        <button
          onClick={() => onNavigate('catalog')}
          className="border border-amber-500 text-amber-600 hover:bg-amber-50 font-bold px-8 py-3 rounded-xl transition-all font-display"
        >
          Continue Shopping
        </button>
      </div>

      <p className="text-xs text-stone-400 mt-6">
        Drymunch — Beverages Organization
      </p>
    </div>
  );
}
