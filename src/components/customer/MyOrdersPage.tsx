import { useState } from 'react';
import type { View, Order, ProductReview } from '../../types';

interface MyOrdersPageProps {
  onNavigate: (view: View) => void;
  orders: Order[];
  onCancelOrder: (orderId: string, reason: string) => Promise<void>;
  reviews: ProductReview[];
  onSaveReview: (orderId: string, productId: string, rating: number | null, review: string | null) => Promise<void>;
}

export default function MyOrdersPage({ onNavigate, orders, onCancelOrder, reviews, onSaveReview }: MyOrdersPageProps) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [reviewForm, setReviewForm] = useState<{ orderId: string; productId: string; rating: number | null; review: string } | null>(null);
  const [savingReview, setSavingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const cancelReasons = ['Ordered by mistake', 'I want to change my items or quantities', 'Incorrect delivery address or contact number', 'I no longer need this order', 'Delivery is taking too long', 'Found another seller or better price', 'Other'];

  async function confirmCancellation() {
    if (!cancellingOrder?.databaseId || !cancelReason) {
      setCancelError('Please select a reason for cancelling.');
      return;
    }
    setIsCancelling(true);
    setCancelError('');
    try {
      await onCancelOrder(cancellingOrder.databaseId, cancelReason);
      setCancellingOrder(null);
      setCancelReason('');
    } catch (error) {
      setCancelError(error instanceof Error ? error.message : 'Unable to cancel this order.');
    } finally {
      setIsCancelling(false);
    }
  }
  const statuses = ['All', 'Pending', 'Processing', 'Completed', 'Cancelled'];
  const filtered = filterStatus === 'All' ? orders : orders.filter(order => order.status === filterStatus);
  const statusColors = {
    Completed: 'bg-green-100 text-green-700',
    Processing: 'bg-amber-100 text-amber-700',
    Pending: 'bg-sky-100 text-sky-700',
    Cancelled: 'bg-red-100 text-red-700',
  };
  const money = orders.filter(order => order.status !== 'Cancelled').reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6"><button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button><span>/</span><span className="text-amber-600">My Orders</span></div>
      <div className="flex items-center justify-between mb-6"><div><h1 className="text-3xl font-bold text-stone-900 font-display">My Orders</h1><p className="text-sm text-stone-500 mt-1">Your saved orders and delivery status</p></div><button onClick={() => onNavigate('catalog')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2 rounded-xl text-sm">Shop More</button></div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[{ label: 'Total Orders', value: orders.length }, { label: 'Completed', value: orders.filter(order => order.status === 'Completed').length }, { label: 'Total Spent', value: `₱${money.toLocaleString('en-PH',{maximumFractionDigits:2})}` }].map(stat => <div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4 text-center"><p className="text-xl font-bold text-amber-600 font-display">{stat.value}</p><p className="text-xs text-stone-500">{stat.label}</p></div>)}
      </div>
      <div className="flex gap-2 mb-6 flex-wrap">{statuses.map(status => <button key={status} onClick={() => setFilterStatus(status)} className={`px-4 py-2 rounded-xl text-sm font-medium ${filterStatus === status ? 'bg-amber-500 text-white' : 'bg-white border border-stone-200 text-stone-600'}`}>{status}</button>)}</div>
      <div className="space-y-4">
        {filtered.length === 0 ? <div className="text-center py-16 bg-white border border-stone-200 rounded-2xl"><p className="text-4xl mb-3">📭</p><p className="font-display text-lg font-semibold text-stone-600">No orders found</p><p className="text-sm text-stone-400">Orders you place will appear here.</p><button onClick={() => onNavigate('catalog')} className="mt-4 text-amber-600 font-semibold text-sm">Browse products</button></div> : filtered.map(order => (
          <div key={order.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-4 flex-wrap"><div><p className="text-xs text-stone-400 font-mono">Order ID</p><p className="font-bold text-amber-600">{order.id}</p></div><div><p className="text-xs text-stone-400">Date</p><p className="text-sm font-medium">{order.date}</p></div><div><p className="text-xs text-stone-400">Payment</p><p className="text-sm font-medium">{order.paymentMethod}</p></div></div>
              <span className={`text-xs font-medium px-3 py-1 rounded-full ${statusColors[order.status]}`}>{order.status}</span>
            </div>
            <div className="px-5 py-4">
              {order.items.map((item, index) => {
                const productId = item.product.databaseId;
                const savedReview = reviews.find(review => review.orderId === order.databaseId && review.productId === productId);
                const isEditing = Boolean(reviewForm && reviewForm.orderId === order.databaseId && reviewForm.productId === productId);
                return <div key={`${order.id}-${index}`} className="py-3 border-b border-stone-100 last:border-0">
                  <div className="flex items-center gap-3"><div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">{item.product.image ? <img src={item.product.image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center">📦</div>}</div><div className="flex-1"><p className="font-semibold text-stone-800 text-sm">{item.product.name}</p><p className="text-xs text-stone-400">{item.variant.label} · Qty {item.quantity} × ₱{item.variant.price.toFixed(2)}</p></div><p className="font-bold text-amber-600 text-sm">₱{(item.variant.price * item.quantity).toFixed(2)}</p></div>
                  {order.status === 'Completed' && productId && order.databaseId && <div className="mt-3 ml-0 sm:ml-15 rounded-xl bg-stone-50 p-3">
                    {savedReview && !isEditing ? <div>{savedReview.rating !== null && <p className="text-xs font-semibold text-stone-600">Your rating: <span className="text-amber-500">{'★'.repeat(savedReview.rating)}{'☆'.repeat(5-savedReview.rating)}</span></p>}{savedReview.review && <p className="text-sm text-stone-600 mt-1">{savedReview.review}</p>}<button onClick={() => { setReviewForm({ orderId: order.databaseId!, productId, rating: savedReview.rating, review: savedReview.review || '' }); setReviewError(''); }} className="text-xs text-amber-700 font-semibold mt-2">Edit review</button></div>
                    : !isEditing ? <button onClick={() => { setReviewForm({ orderId: order.databaseId!, productId, rating: null, review: '' }); setReviewError(''); }} className="text-sm text-amber-700 font-semibold">☆ Rate & Review this product</button>
                    : <div><p className="text-sm font-semibold text-stone-700 mb-2">{savedReview ? 'Update your review' : 'Rate this product'}</p><div className="flex gap-1 mb-3">{[1,2,3,4,5].map(star => <button type="button" key={star} onClick={() => setReviewForm(current => current ? { ...current, rating: star } : current)} className={`text-2xl ${reviewForm.rating !== null && star <= reviewForm.rating ? 'text-amber-500' : 'text-stone-300'}`} aria-label={`Rate ${star} stars`}>★</button>)}{reviewForm.rating !== null && <button type="button" onClick={() => setReviewForm(current => current ? { ...current, rating: null } : current)} className="ml-2 text-xs text-stone-500 underline">Clear rating</button>}</div><textarea value={reviewForm.review} onChange={event => setReviewForm(current => current ? { ...current, review: event.target.value } : current)} maxLength={2000} rows={3} placeholder="Share your experience with this product..." className="w-full border border-stone-200 rounded-xl p-3 text-sm bg-white" /><p className="text-xs text-stone-400 text-right">{reviewForm.review.length}/2000</p>{reviewError && <p className="text-xs text-red-600 mt-1">{reviewError}</p>}<div className="flex justify-end gap-2 mt-2"><button onClick={() => setReviewForm(null)} disabled={savingReview} className="px-3 py-2 text-xs rounded-lg border border-stone-200">Cancel</button><button disabled={savingReview || (reviewForm.rating === null && !reviewForm.review.trim())} onClick={async () => { setSavingReview(true); setReviewError(''); try { await onSaveReview(reviewForm.orderId, reviewForm.productId, reviewForm.rating, reviewForm.review); setReviewForm(null); } catch (error) { setReviewError(error instanceof Error ? error.message : 'Unable to save your review.'); } finally { setSavingReview(false); } }} className="px-3 py-2 text-xs rounded-lg bg-amber-500 text-white font-semibold disabled:opacity-50">{savingReview ? 'Saving…' : 'Submit'}</button></div></div>}
                  </div>}
                </div>;
              })}
              <div className="border-t border-stone-100 pt-3 mt-2 space-y-2"><p className="text-sm text-stone-500">📍 {order.deliveryAddress}</p>{order.cancellationReason && <p className="text-xs text-red-600">Cancellation reason: {order.cancellationReason}</p>}<div className="max-w-xs ml-auto space-y-1 text-sm"><div className="flex justify-between gap-6"><span className="text-stone-500">Subtotal</span><span>₱{order.subtotal.toFixed(2)}</span></div><div className="flex justify-between gap-6"><span className="text-stone-500">Shipping Fee</span><span>{order.shippingFee === 0 ? 'FREE' : `₱${order.shippingFee.toFixed(2)}`}</span></div><div className="flex justify-between gap-6 border-t border-stone-200 pt-2 font-bold"><span>Order Total</span><span className="text-amber-600">₱{order.total.toFixed(2)}</span></div></div></div>

              {order.status === 'Pending' && order.databaseId && <div className="mt-4 flex justify-end"><button onClick={() => { setCancellingOrder(order); setCancelReason(''); setCancelError(''); }} className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold">Cancel Order</button></div>}
            </div>
          </div>
        ))}
      </div>

      {cancellingOrder && <div className="fixed inset-0 z-50 bg-black/40 p-4 flex items-center justify-center" onClick={() => !isCancelling && setCancellingOrder(null)}>
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" onClick={event => event.stopPropagation()}>
          <h2 className="text-xl font-bold text-stone-900">Cancel Order</h2>
          <p className="text-sm text-stone-500 mt-1">Why would you like to cancel order <span className="font-semibold text-amber-600">{cancellingOrder.id}</span>?</p>
          <label className="block text-sm font-semibold text-stone-700 mt-5 mb-2">Reason for cancellation</label>
          <select value={cancelReason} onChange={event => setCancelReason(event.target.value)} className="w-full border border-stone-200 rounded-xl p-3 text-sm">
            <option value="">Select a reason</option>
            {cancelReasons.map(reason => <option key={reason} value={reason}>{reason}</option>)}
          </select>
          {cancelError && <p className="text-sm text-red-600 mt-3">{cancelError}</p>}
          <div className="flex justify-end gap-3 mt-6">
            <button disabled={isCancelling} onClick={() => setCancellingOrder(null)} className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-sm">Keep Order</button>
            <button disabled={isCancelling || !cancelReason} onClick={confirmCancellation} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50">{isCancelling ? 'Cancelling…' : 'Confirm Cancellation'}</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
