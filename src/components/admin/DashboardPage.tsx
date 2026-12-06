import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TRANSACTIONS, PRODUCTS, CUSTOMERS, SALES_DATA, DAILY_SALES, TOP_PRODUCTS_DATA, PIE_COLORS } from '../../data';

const STATS = [
  { label: 'Total Products', value: '8', sub: 'Catalog products', icon: '📦', color: 'bg-amber-50 border-amber-200', textColor: 'text-amber-600' },
  { label: 'Total Customers', value: '6', sub: '+2 this month', icon: '👥', color: 'bg-orange-50 border-orange-200', textColor: 'text-orange-600' },
  { label: 'Total Orders', value: '251', sub: '+27 this week', icon: '🛒', color: 'bg-sky-50 border-sky-200', textColor: 'text-sky-600' },
  { label: 'Total Sales', value: '₱82,600', sub: '+18% this month', icon: '💰', color: 'bg-green-50 border-green-200', textColor: 'text-green-600' },
  { label: 'Available Inventory', value: '1,243', sub: 'Total units in stock', icon: '🏪', color: 'bg-purple-50 border-purple-200', textColor: 'text-purple-600' },
  { label: 'Low Stock Products', value: '1', sub: 'Needs restocking', icon: '⚠️', color: 'bg-red-50 border-red-200', textColor: 'text-red-600' },
];

const statusColors: Record<string, string> = {
  Completed: 'bg-green-100 text-green-700',
  Processing: 'bg-amber-100 text-amber-700',
  Pending: 'bg-sky-100 text-sky-700',
  Cancelled: 'bg-red-100 text-red-700',
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Dashboard</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Overview & Analytics</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full font-display font-medium">
            Organization: Beverages
          </span>
          <span className="text-xs bg-stone-100 text-stone-600 px-3 py-1.5 rounded-full font-display">
            Connected to Super Admin
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {STATS.map(stat => (
          <div key={stat.label} className={`bg-white rounded-2xl border p-5 ${stat.color}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{stat.label}</p>
                <p className={`text-3xl font-bold font-display mt-1 ${stat.textColor}`}>{stat.value}</p>
                <p className="text-xs text-stone-400 mt-0.5">{stat.sub}</p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly sales */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-stone-800 font-display">Monthly Sales</h2>
              <p className="text-xs text-stone-400">Apr – Sep 2026</p>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-display font-medium">+18% vs last month</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={SALES_DATA} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716C' }} />
              <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E4', fontSize: 12 }}
                formatter={(value: unknown) => [`₱${Number(value).toLocaleString()}`, 'Sales']}
              />
              <Area type="monotone" dataKey="sales" stroke="#F59E0B" strokeWidth={2.5} fill="url(#salesGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top products pie */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 className="font-bold text-stone-800 font-display mb-1">Top-Selling Products</h2>
          <p className="text-xs text-stone-400 mb-4">By sales volume (%)</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={TOP_PRODUCTS_DATA} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {TOP_PRODUCTS_DATA.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E4', fontSize: 12 }} formatter={(v: unknown) => [`${Number(v)}%`, 'Share']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {TOP_PRODUCTS_DATA.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                <span className="text-stone-600 truncate">{item.name}</span>
                <span className="ml-auto font-bold text-stone-700 font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily sales */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-stone-800 font-display">Daily Sales This Week</h2>
              <p className="text-xs text-stone-400">Sep 22–28, 2026</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={DAILY_SALES} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#78716C' }} />
              <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E4', fontSize: 12 }}
                formatter={(v: unknown) => [`₱${Number(v).toLocaleString()}`, 'Sales']}
              />
              <Bar dataKey="sales" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Inventory status */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h2 className="font-bold text-stone-800 font-display mb-1">Inventory Status</h2>
          <p className="text-xs text-stone-400 mb-4">Current stock levels</p>
          <div className="space-y-3">
            {PRODUCTS.map(p => {
              const pct = Math.round((p.stock / 200) * 100);
              return (
                <div key={p.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-stone-700 font-display font-medium">{p.name}</span>
                    <span className={`font-mono font-bold ${p.stock <= p.reorderLevel ? 'text-red-600' : 'text-stone-600'}`}>
                      {p.stock} units
                    </span>
                  </div>
                  <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        p.stock <= p.reorderLevel ? 'bg-red-500' : p.stock < 100 ? 'bg-amber-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-bold text-stone-800 font-display">Recent Transactions</h2>
          <span className="text-xs text-stone-400">{TRANSACTIONS.length} latest records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                {['TXN ID', 'Customer', 'Product', 'Qty', 'Amount', 'Payment', 'Date', 'Status'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {TRANSACTIONS.slice(0, 6).map(txn => (
                <tr key={txn.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-amber-600 font-bold">{txn.id}</td>
                  <td className="px-5 py-3 font-display font-medium text-stone-800">{txn.customerName}</td>
                  <td className="px-5 py-3 text-stone-600">{txn.productName}</td>
                  <td className="px-5 py-3 text-stone-600 font-mono">{txn.quantity}</td>
                  <td className="px-5 py-3 font-bold text-stone-800 font-display">₱{txn.totalAmount.toFixed(2)}</td>
                  <td className="px-5 py-3 text-stone-500 text-xs">{txn.paymentMethod}</td>
                  <td className="px-5 py-3 text-stone-500 text-xs">{txn.date}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${statusColors[txn.status]}`}>
                      {txn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
