import type { View, Order } from '../../types';

interface OrderConfirmationPageProps {
  lastOrder: Order | null;
  onNavigate: (view: View) => void;
}

export default function OrderConfirmationPage({ lastOrder, onNavigate }: OrderConfirmationPageProps) {
  if (!lastOrder) {
    return <div className="max-w-2xl mx-auto px-6 py-20 text-center"><h1 className="text-2xl font-bold text-stone-900">No recent order found</h1><p className="text-stone-500 mt-2">Your previous orders are available in My Orders.</p><button onClick={() => onNavigate('my-orders')} className="mt-5 bg-amber-500 text-white px-6 py-3 rounded-xl font-semibold">View My Orders</button></div>;
  }
  const order = lastOrder;

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center">
      <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6"><svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg></div>
      <h1 className="text-3xl font-bold text-stone-900 font-display mb-2">Order Placed!</h1>
      <p className="text-stone-500 mb-8">Your order has been saved. The admin will review and process it.</p>
      <div className="bg-white rounded-2xl border border-stone-200 p-6 text-left mb-6">
        <div className="flex items-center justify-between mb-4"><div><p className="text-xs text-stone-400 font-mono">Order ID</p><p className="font-bold text-amber-600 text-lg">{order.id}</p></div><span className="bg-sky-100 text-sky-700 text-xs font-medium px-3 py-1.5 rounded-full">{order.status}</span></div>
        <div className="border-t border-stone-100 pt-4 grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-stone-400 text-xs mb-1">Order Date</p><p className="font-medium text-stone-800">{order.date}</p></div>
          <div><p className="text-stone-400 text-xs mb-1">Payment Method</p><p className="font-medium text-stone-800">{order.paymentMethod}</p></div>
          <div className="col-span-2"><p className="text-stone-400 text-xs mb-1">Delivery Address</p><p className="font-medium text-stone-800">{order.deliveryAddress}</p></div>
        </div>
        <div className="border-t border-stone-100 pt-4 mt-4"><p className="text-xs font-semibold text-stone-500 uppercase mb-3">Items Ordered</p>
          <div className="space-y-3">{order.items.map((item,index) => <div key={`${item.product.id}-${index}`} className="flex items-center gap-3"><div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">{item.product.image ? <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" /> : <div className="h-full flex items-center justify-center">📦</div>}</div><div className="flex-1"><p className="font-semibold text-stone-800 text-sm">{item.product.name}</p><p className="text-xs text-stone-400">{item.variant.label} · Qty {item.quantity} × ₱{item.variant.price.toFixed(2)}</p></div><p className="font-bold text-amber-600">₱{(item.variant.price * item.quantity).toFixed(2)}</p></div>)}</div>
          <div className="border-t border-stone-100 mt-4 pt-3 flex justify-between font-bold"><span>Total Amount</span><span className="text-amber-600 text-lg">₱{order.total.toFixed(2)}</span></div>
        </div>
      </div>
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 text-left mb-8"><h3 className="font-bold text-amber-800 mb-2">Payment status</h3><p className="text-sm text-amber-700">{order.paymentMethod === 'GCash' ? 'Payment is pending. Please follow the GCash instructions confirmed by the admin.' : 'Cash on Delivery selected. Pay the rider when your order arrives.'}</p></div>
      <div className="flex flex-col sm:flex-row gap-3 justify-center"><button onClick={() => onNavigate('my-orders')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-8 py-3 rounded-xl">View My Orders</button><button onClick={() => onNavigate('catalog')} className="border border-amber-500 text-amber-600 hover:bg-amber-50 font-bold px-8 py-3 rounded-xl">Continue Shopping</button></div>
    </div>
  );
}
