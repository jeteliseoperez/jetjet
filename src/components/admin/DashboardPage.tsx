import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import type { View, Product } from '../../types';
import { fetchHistoricalSampleOrders, type AdminOrder, type AdminCustomer, type SampleDashboardOrder } from '../../lib/database';

interface DashboardPageProps {
  products: Product[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
  onNavigate: (view: View) => void;
}

const statusColors: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700',
  Processing: 'bg-amber-100 text-amber-700',
  Pending: 'bg-sky-100 text-sky-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function DashboardPage({ products, orders, customers, onNavigate }: DashboardPageProps) {
  const [selectedYear, setSelectedYear] = useState('all');
  const [sampleOrders, setSampleOrders] = useState<SampleDashboardOrder[]>([]);
  const [sampleLoading, setSampleLoading] = useState(true);
  const [sampleError, setSampleError] = useState('');

  useEffect(() => {
    let active = true;
    fetchHistoricalSampleOrders()
      .then(rows => { if (active) setSampleOrders(rows); })
      .catch(error => { if (active) setSampleError(error instanceof Error ? error.message : 'Unable to load historical sample data.'); })
      .finally(() => { if (active) setSampleLoading(false); });
    return () => { active = false; };
  }, []);
  const totalSales = orders.filter(order => order.status === 'Completed' && order.paymentStatus === 'Paid').reduce((sum, order) => sum + order.total, 0);
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = products.filter(product => product.stock <= product.reorderLevel).length;
  const selectedSampleOrders = selectedYear === 'all'
    ? sampleOrders
    : sampleOrders.filter(order => new Date(order.createdAt).getUTCFullYear() === Number(selectedYear));
  const monthly = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(Date.UTC(2024, index, 1)).toLocaleString('en', { month: 'short', timeZone: 'UTC' }),
    sales: selectedSampleOrders
      .filter(order => new Date(order.createdAt).getUTCMonth() === index)
      .reduce((sum, order) => sum + order.total, 0),
  }));
  const productTotals = new Map<string, number>();
  selectedSampleOrders.forEach(order => order.items.forEach(item => {
    productTotals.set(item.productName, (productTotals.get(item.productName) || 0) + item.quantity);
  }));
  const topProducts = [...productTotals.entries()]
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);
  const stats = [
    { label: 'Products', value: products.length, sub: 'Live catalog products', icon: '📦', color: 'text-amber-600' },
    { label: 'Orders', value: orders.length, sub: 'Customer orders saved', icon: '🛒', color: 'text-sky-600' },
    { label: 'Sales', value: `₱${totalSales.toLocaleString('en-PH', { maximumFractionDigits: 2 })}`, sub: 'Non-cancelled order totals', icon: '💰', color: 'text-green-600' },
    { label: 'Units in Stock', value: totalUnits.toLocaleString(), sub: `${lowStock} products at/below reorder level`, icon: '🏪', color: 'text-purple-600' },
  ];
  const customerTotals = new Map<string, { totalSpent: number; orderCount: number }>();
  orders.filter(order => !order.isSample && order.status !== 'Cancelled').forEach(order => {
    const current = customerTotals.get(order.customerId) || { totalSpent: 0, orderCount: 0 };
    current.totalSpent += order.total;
    current.orderCount += 1;
    customerTotals.set(order.customerId, current);
  });
  const topCustomers = [...customerTotals.entries()]
    .map(([customerId, totals]) => ({
      customerId,
      name: customers.find(customer => customer.id === customerId)?.name || 'Customer',
      ...totals,
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);
  const recentOrders = orders.slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Dashboard</h1>
          <p className="text-sm text-stone-500 mt-0.5">Live Beverages sales, orders, and inventory</p>
        </div>
        <button onClick={() => onNavigate('admin-transactions')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm font-display">
          View All Orders
        </button>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-stone-500 uppercase tracking-wide">{stat.label}</p>
                <p className={`text-2xl font-bold font-display mt-1 ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-stone-400 mt-1">{stat.sub}</p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-stone-800 font-display">Historical Dashboard Charts</h2>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-stone-600">
          Year
          <select value={selectedYear} onChange={event => setSelectedYear(event.target.value)} className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-400">
            <option value="all">All Years</option>
            <option value="2023">2023</option>
            <option value="2024">2024</option>
            <option value="2025">2025</option>
            <option value="2026">2026</option>
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 className="font-bold text-stone-800 font-display">Sales by Month</h2>
          <p className="text-xs text-stone-400 mb-4">{selectedYear === 'all' ? 'Sample sales grouped by month across all years' : `Sample sales for ${selectedYear}`}</p>
          {sampleLoading ? <p className="text-sm text-stone-400 py-16 text-center">Loading historical sample data...</p> : sampleError ? <p className="text-sm text-red-500 py-16 text-center">{sampleError}</p> : <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthly} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs><linearGradient id="liveSalesGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} /><stop offset="95%" stopColor="#F59E0B" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} />
              <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
              <Tooltip formatter={(value: unknown) => [`₱${Number(value).toLocaleString()}`, 'Sales']} />
              <Area type="monotone" dataKey="sales" stroke="#F59E0B" strokeWidth={2.5} fill="url(#liveSalesGradient)" />
            </AreaChart>
          </ResponsiveContainer>}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 className="font-bold text-stone-800 font-display">Top Products</h2>
          <p className="text-xs text-stone-400 mb-4">Sample units ordered {selectedYear === 'all' ? 'across all years' : `in ${selectedYear}`}</p>
          {sampleLoading ? <p className="text-sm text-stone-400 py-16 text-center">Loading historical sample data...</p> : sampleError ? <p className="text-sm text-red-500 py-16 text-center">{sampleError}</p> : topProducts.length ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 10, left: 12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#78716C' }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10, fill: '#78716C' }} />
                <Tooltip />
                <Bar dataKey="quantity" fill="#F59E0B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-sm text-stone-400 py-16 text-center">No product orders yet.</p>}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-stone-800 font-display">Top Customers</h2>
            <p className="text-xs text-stone-400 mt-1">Top 5 customers ranked by spending on non-sample orders</p>
          </div>
          <button onClick={() => onNavigate('admin-customers')} className="text-sm text-amber-600 font-semibold">View customers</button>
        </div>
        {topCustomers.length === 0 ? (
          <div className="text-center py-10 text-sm text-stone-400">No customer purchases yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50"><tr>{['Rank', 'Customer', 'Orders', 'Total Spent'].map(label => <th key={label} className="px-5 py-3 text-left text-xs text-stone-500 uppercase">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-stone-100">
                {topCustomers.map((customer, index) => (
                  <tr key={customer.customerId}>
                    <td className="px-5 py-3 font-bold text-amber-600">#{index + 1}</td>
                    <td className="px-5 py-3 font-medium text-stone-800">{customer.name}</td>
                    <td className="px-5 py-3 text-stone-600">{customer.orderCount}</td>
                    <td className="px-5 py-3 font-semibold text-stone-800">₱{customer.totalSpent.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <div><h2 className="font-bold text-stone-800 font-display">Recent Orders</h2></div>
          <button onClick={() => onNavigate('admin-transactions')} className="text-sm text-amber-600 font-semibold">See all</button>
        </div>
        {recentOrders.length === 0 ? (
          <div className="text-center py-12 text-sm text-stone-400">No orders yet. Customer purchases will appear here.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50"><tr>{['Order ID', 'Customer', 'Items', 'Total', 'Date', 'Status'].map(label => <th key={label} className="px-5 py-3 text-left text-xs text-stone-500 uppercase">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.map(order => (
                  <tr key={order.databaseId}>
                    <td className="px-5 py-3 font-mono text-xs text-amber-600 font-bold">{order.id}</td>
                    <td className="px-5 py-3 font-medium text-stone-800">{order.customerName}</td>
                    <td className="px-5 py-3 text-stone-600">{order.items.reduce((sum, item) => sum + item.quantity, 0)} unit(s)</td>
                    <td className="px-5 py-3 font-semibold text-stone-800">₱{order.total.toFixed(2)}</td>
                    <td className="px-5 py-3 text-stone-500 text-xs">{order.date}</td>
                    <td className="px-5 py-3"><span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status]}`}>{order.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <div><h2 className="font-bold text-stone-800 font-display">Inventory Snapshot</h2></div>
          <button onClick={() => onNavigate('admin-inventory')} className="text-sm text-amber-600 font-semibold">Manage inventory</button>
        </div>
        <div className="space-y-3">
          {products.map(product => (
            <div key={product.id}>
              <div className="flex justify-between text-xs mb-1"><span className="text-stone-700 font-medium">{product.name}</span><span className={product.stock <= product.reorderLevel ? 'text-red-600 font-bold' : 'text-stone-500'}>{product.stock} units</span></div>
              <div className="h-2 bg-stone-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${product.stock <= product.reorderLevel ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(product.stock / Math.max(product.stock, product.reorderLevel * 2, 1) * 100, 100)}%` }} /></div>
            </div>
          ))}
          {products.length === 0 && <p className="text-sm text-stone-400">No products found.</p>}
        </div>
      </div>
    </div>
  );
}
