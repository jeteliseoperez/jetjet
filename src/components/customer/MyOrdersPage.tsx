import { useState } from 'react';
import type { View, Order } from '../../types';
import { SAMPLE_ORDERS } from '../../data';

interface MyOrdersPageProps {
  onNavigate: (view: View) => void;
  orders: Order[];
}

export default function MyOrdersPage({ onNavigate, orders: userOrders }: MyOrdersPageProps) {
  const [filterStatus, setFilterStatus] = useState('All');
  const allOrders = [...userOrders, ...SAMPLE_ORDERS];

  const statuses = ['All', 'Processing', 'Completed', 'Cancelled'];

  const filtered = filterStatus === 'All'
    ? allOrders
    : allOrders.filter(o => o.status === filterStatus);

  const statusColors = {
    Completed: 'bg-green-100 text-green-700',
    Processing: 'bg-amber-100 text-amber-700',
    Pending: 'bg-sky-100 text-sky-700',
    Cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 text-xs text-stone-400 mb-6">
        <button onClick={() => onNavigate('home')} className="hover:text-amber-600">Home</button>
        <span>/</span>
        <span className="text-amber-600 font-medium">My Orders</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-stone-900 font-display">My Orders</h1>
        <button
          onClick={() => onNavigate('catalog')}
          className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2 rounded-xl text-sm transition-all font-display"
        >
          Shop More
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Orders', value: allOrders.length, icon: '📦' },
          { label: 'Completed', value: allOrders.filter(o => o.status === 'Completed').length, icon: '✅' },
          { label: 'Total Spent', value: `₱${allOrders.reduce((s, o) => s + o.total, 0).toLocaleString()}`, icon: '💰' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-xl font-bold text-amber-600 font-display">{s.value}</p>
            <p className="text-xs text-stone-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filterStatus === s
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-amber-300'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <p className="text-4xl mb-3">📭</p>
            <p className="font-display text-lg font-semibold text-stone-600">No orders found</p>
            <p className="text-sm">You don't have any {filterStatus.toLowerCase()} orders yet.</p>
          </div>
        ) : (
          filtered.map(order => (
            <div key={order.id} className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-sm transition-shadow">
              {/* Order header */}
              <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-xs text-stone-400 font-mono">Order ID</p>
                    <p className="font-bold text-amber-600 font-display">{order.id}</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs text-stone-400">Date</p>
                    <p className="text-sm font-medium text-stone-700">{order.date}</p>
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs text-stone-400">Payment</p>
                    <p className="text-sm font-medium text-stone-700">{order.paymentMethod}</p>
                  </div>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full font-display ${statusColors[order.status]}`}>
                  {order.status}
                </span>
              </div>

              {/* Order items */}
              <div className="px-5 py-4">
                {order.items.map(item => (
                  <div key={item.product.id} className="flex items-center gap-3 py-2">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-50 flex-shrink-0">
                      <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-800 font-display text-sm">{item.product.name}</p>
                      <p className="text-xs text-stone-400">Qty: {item.quantity} × ₱{item.product.price.toFixed(2)}</p>
                    </div>
                    <p className="font-bold text-amber-600 font-display text-sm">
                      ₱{(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}

                <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-2">
                  <p className="text-sm text-stone-500 line-clamp-1 flex-1 mr-4">📍 {order.deliveryAddress}</p>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-stone-400">Order Total</p>
                    <p className="font-bold text-amber-600 font-display">₱{order.total.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
