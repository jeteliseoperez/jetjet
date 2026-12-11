import { useMemo, useState } from 'react';
import type { Order } from '../../types';
import type { AdminOrder } from '../../lib/database';

interface TransactionsPageProps {
  orders: AdminOrder[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  onUpdatePaymentStatus: (orderId: string, status: AdminOrder['paymentStatus']) => Promise<void>;
}

const STATUS_COLORS: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700',
  Processing: 'bg-amber-100 text-amber-700',
  Pending: 'bg-sky-100 text-sky-700',
  Cancelled: 'bg-red-100 text-red-700',
};
const PAYMENT_COLORS: Record<string, string> = {
  Paid: 'bg-green-100 text-green-700',
  Pending: 'bg-amber-100 text-amber-700',
  Failed: 'bg-red-100 text-red-700',
  Refunded: 'bg-purple-100 text-purple-700',
  Sample: 'bg-violet-100 text-violet-700',
};

export default function TransactionsPage({ orders, onUpdateOrderStatus, onUpdatePaymentStatus }: TransactionsPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const filtered = useMemo(() => orders.filter(order => {
    const itemNames = order.items.map(item => `${item.product.name} ${item.variant.label}`).join(' ');
    const matchSearch = [order.id, order.customerName, itemNames].some(value => value.toLowerCase().includes(search.toLowerCase()));
    return matchSearch &&
      (statusFilter === 'All' || order.status === statusFilter) &&
      (paymentFilter === 'All' || order.paymentMethod === paymentFilter) &&
      (paymentStatusFilter === 'All' || order.paymentStatus === paymentStatusFilter);
  }), [orders, search, statusFilter, paymentFilter, paymentStatusFilter]);

  const nonCancelledValue = orders.filter(order => order.status !== 'Cancelled').reduce((sum, order) => sum + order.total, 0);

  function exportCsv() {
    const columns = ['Record Type', 'Order ID', 'Customer', 'Contact', 'Products', 'Quantity', 'Subtotal', 'Shipping', 'Total', 'Payment Method', 'Payment Status', 'Order Status', 'Date', 'Address'];
    const rows = filtered.map(order => [
      order.isSample ? 'Sample' : 'Actual', order.id, order.customerName, order.contactNumber,
      order.items.map(item => `${item.product.name} — ${item.variant.label}`).join('; '),
      order.items.reduce((sum, item) => sum + item.quantity, 0),
      order.subtotal, order.shippingFee, order.total, order.paymentMethod, order.paymentStatus,
      order.status, order.date, order.deliveryAddress,
    ]);
    const csv = [columns, ...rows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'drymunch-orders.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  async function changeOrderStatus(order: AdminOrder, status: Order['status']) {
    setUpdatingId(order.databaseId);
    try {
      await onUpdateOrderStatus(order.databaseId, status);
      setSelectedOrder(current => current ? { ...current, status } : null);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to update order status.');
    } finally {
      setUpdatingId(null);
    }
  }

  async function changePaymentStatus(order: AdminOrder, status: AdminOrder['paymentStatus']) {
    setUpdatingId(order.databaseId);
    try {
      await onUpdatePaymentStatus(order.databaseId, status);
      setSelectedOrder(current => current ? { ...current, paymentStatus: status } : null);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to update payment status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold text-stone-900 font-display">Transaction Management</h1><p className="text-sm text-stone-500 mt-0.5">Customer orders and payment verification</p></div>
        <button onClick={exportCsv} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm font-display">Export CSV</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: orders.length, color: 'text-amber-600' },
          { label: 'Paid', value: orders.filter(order => order.paymentStatus === 'Paid').length, color: 'text-green-600' },
          { label: 'Pending Payment', value: orders.filter(order => order.paymentStatus === 'Pending').length, color: 'text-sky-600' },
          { label: 'Non-cancelled Order Value', value: `₱${nonCancelledValue.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`, color: 'text-purple-600' },
        ].map(stat => <div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{stat.label}</p><p className={`text-2xl font-bold font-display mt-1 ${stat.color}`}>{stat.value}</p></div>)}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-wrap gap-3">
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search order, customer, or product..." className="flex-1 min-w-56 border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" />
          <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} className="border border-stone-200 rounded-xl px-3 py-2 text-sm bg-stone-50">
            {['All', 'Pending', 'Processing', 'Completed', 'Cancelled'].map(status => <option key={status}>{status}</option>)}
          </select>
          <select value={paymentFilter} onChange={event => setPaymentFilter(event.target.value)} className="border border-stone-200 rounded-xl px-3 py-2 text-sm bg-stone-50">
            <option value="All">All Payments</option>
            {['GCash', 'Cash on Delivery', 'Sample only'].map(method => <option key={method}>{method}</option>)}
          </select>
          <select value={paymentStatusFilter} onChange={event => setPaymentStatusFilter(event.target.value)} className="border border-stone-200 rounded-xl px-3 py-2 text-sm bg-stone-50">
            {['All', 'Pending', 'Paid', 'Failed', 'Refunded', 'Sample'].map(status => <option key={status}>{status}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-400"><p className="text-4xl mb-3">📭</p><p className="font-semibold text-stone-600">No orders found</p><p className="text-sm">Customer purchases will appear here after checkout.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-200"><tr>{['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Payment Status', 'Date', 'Order Status', 'Actions'].map(label => <th key={label} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map(order => (
                  <tr key={order.databaseId} className="hover:bg-stone-50">
                    <td className="px-5 py-4 font-mono text-xs text-amber-600 font-bold">{order.id}{order.isSample&&<span className="block mt-1 w-fit rounded-full bg-violet-100 text-violet-700 px-2 py-0.5 text-[10px] font-bold uppercase">Sample</span>}</td>
                    <td className="px-5 py-4"><p className="font-medium text-stone-800">{order.customerName}</p><p className="text-xs text-stone-400">{order.contactNumber}</p></td>
                    <td className="px-5 py-4 text-stone-600">{order.items.reduce((sum, item) => sum + item.quantity, 0)} unit(s)</td>
                    <td className="px-5 py-4 font-bold text-stone-800">₱{order.total.toFixed(2)}</td>
                    <td className="px-5 py-4 text-xs text-stone-500">{order.paymentMethod}</td>
                    <td className="px-5 py-4"><span className={`text-xs font-medium px-2 py-1 rounded-full ${PAYMENT_COLORS[order.paymentStatus]}`}>{order.paymentStatus}</span></td>
                    <td className="px-5 py-4 text-xs text-stone-500">{order.date}</td>
                    <td className="px-5 py-4"><span className={`text-xs font-medium px-2 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>{order.status}</span></td>
                    <td className="px-5 py-4"><button onClick={() => setSelectedOrder(order)} className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50">{order.isSample?'View Sample':'View / Update'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Showing {filtered.length} of {orders.length} saved orders</div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/40 p-4 flex items-center justify-center" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6" onClick={event => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 mb-4"><div><p className="text-xs text-stone-400">{selectedOrder.isSample?'Sample order · Read only':'Order details'}</p><h2 className="text-xl font-bold text-amber-600">{selectedOrder.id}</h2></div><button onClick={() => setSelectedOrder(null)} className="text-stone-400 hover:text-stone-700 text-xl" aria-label="Close">×</button></div>
            <div className="grid grid-cols-2 gap-3 text-sm mb-4">
              <div><p className="text-xs text-stone-400">Customer</p><p className="font-medium">{selectedOrder.customerName}</p></div>
              <div><p className="text-xs text-stone-400">Contact</p><p className="font-medium">{selectedOrder.contactNumber || '—'}</p></div>
              <div><p className="text-xs text-stone-400">Payment method</p><p className="font-medium">{selectedOrder.paymentMethod}</p></div>
              <div><p className="text-xs text-stone-400">Order date</p><p className="font-medium">{selectedOrder.date}</p></div>
            </div>
            <div className="border-y border-stone-100 py-3 space-y-2">
              {selectedOrder.items.map((item, index) => <div key={`${item.product.id}-${index}`} className="flex justify-between text-sm gap-3"><span>{item.product.name} · {item.variant.label} × {item.quantity}</span><span className="font-semibold">₱{(item.variant.price * item.quantity).toFixed(2)}</span></div>)}
              <div className="flex justify-between text-sm pt-2"><span>Subtotal</span><span>₱{selectedOrder.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span>Shipping</span><span>₱{selectedOrder.shippingFee.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-amber-600"><span>Total</span><span>₱{selectedOrder.total.toFixed(2)}</span></div>
            </div>
            <div className="py-3"><p className="text-xs text-stone-400">Delivery address</p><p className="text-sm">{selectedOrder.deliveryAddress}</p></div>
            <div className="py-3 border-t border-stone-100">
              {selectedOrder.isSample ? <p className="rounded-xl bg-violet-50 text-violet-800 p-3 text-sm">Sample transaction for reporting only. Payment and order status cannot be changed.</p> : <>
              <label className="block text-xs font-semibold text-stone-500 uppercase mb-2">Update payment status</label>
              <select value={selectedOrder.paymentStatus} disabled={updatingId === selectedOrder.databaseId} onChange={event => changePaymentStatus(selectedOrder, event.target.value as AdminOrder['paymentStatus'])} className="w-full border border-stone-200 rounded-xl p-3 text-sm">
                {['Pending', 'Paid', 'Failed', 'Refunded'].map(status => <option key={status}>{status}</option>)}
              </select>
              <p className="text-xs text-stone-400 mt-1">For Cash on Delivery, mark as paid after collection.</p>
            <div className="pt-3">
              <label className="block text-xs font-semibold text-stone-500 uppercase mb-2">Update order status</label>
              {selectedOrder.status === 'Cancelled' ? <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm font-semibold text-red-700">Cancelled</div> : <select value={selectedOrder.status} disabled={updatingId === selectedOrder.databaseId} onChange={event => changeOrderStatus(selectedOrder, event.target.value as Order['status'])} className="w-full border border-stone-200 rounded-xl p-3 text-sm">
                {['Pending', 'Processing', 'Completed'].map(status => <option key={status}>{status}</option>)}
              </select>}
              {selectedOrder.cancellationReason && <div className="mt-3 rounded-xl bg-red-50 p-3"><p className="text-xs font-semibold uppercase text-red-600">Customer cancellation reason</p><p className="text-sm text-red-800 mt-1">{selectedOrder.cancellationReason}</p></div>}
              {updatingId === selectedOrder.databaseId && <p className="text-xs text-stone-400 mt-2">Saving status…</p>}
            </div>
              </>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
