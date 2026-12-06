import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { PRODUCTS, CUSTOMERS, TRANSACTIONS, SALES_DATA, TOP_PRODUCTS_DATA, PIE_COLORS } from '../../data';

const REPORT_TYPES = ['Sales Report', 'Inventory Report', 'Customer Report', 'Product Performance'];
const DATE_FILTERS = ['Today', 'This Week', 'This Month', 'Custom Date'];

export default function ReportsPage() {
  const [reportType, setReportType] = useState('Sales Report');
  const [dateFilter, setDateFilter] = useState('This Month');
  const [customFrom, setCustomFrom] = useState('2026-09-01');
  const [customTo, setCustomTo] = useState('2026-09-28');

  const totalSales = TRANSACTIONS.filter(t => t.status === 'Completed').reduce((s, t) => s + t.totalAmount, 0);
  const totalOrders = TRANSACTIONS.length;
  const avgOrder = totalOrders > 0 ? totalSales / totalOrders : 0;

  const kpiData = (reportType === 'Sales Report' || reportType === 'Product Performance')
    ? [
        { label: 'Total Revenue', value: `₱${totalSales.toLocaleString()}`, sub: 'All completed orders' },
        { label: 'Total Orders', value: totalOrders, sub: 'Including all statuses' },
        { label: 'Avg Order Value', value: `₱${avgOrder.toFixed(2)}`, sub: 'Per transaction' },
        { label: 'Cancelled Orders', value: TRANSACTIONS.filter(t => t.status === 'Cancelled').length, sub: 'Needs attention' },
      ]
    : reportType === 'Inventory Report'
    ? [
        { label: 'Total Products', value: PRODUCTS.length, sub: 'In catalog' },
        { label: 'Total Units', value: PRODUCTS.reduce((s, p) => s + p.stock, 0), sub: 'In stock' },
        { label: 'Low Stock', value: PRODUCTS.filter(p => p.stock <= p.reorderLevel).length, sub: 'Need restocking' },
        { label: 'Inventory Value', value: `₱${PRODUCTS.reduce((s, p) => s + p.stock * p.price, 0).toLocaleString()}`, sub: 'Total worth' },
      ]
    : [
        { label: 'Total Customers', value: CUSTOMERS.length, sub: 'Registered' },
        { label: 'Active Customers', value: CUSTOMERS.filter(c => c.status === 'Active').length, sub: 'Currently active' },
        { label: 'Total Spending', value: `₱${CUSTOMERS.reduce((s, c) => s + c.totalSpending, 0).toLocaleString()}`, sub: 'All customers' },
        { label: 'Avg Spending', value: `₱${(CUSTOMERS.reduce((s, c) => s + c.totalSpending, 0) / CUSTOMERS.length).toFixed(2)}`, sub: 'Per customer' },
      ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Reports</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — Analytics & Business Intelligence</p>
        </div>
        <div className="flex gap-2">
          <button className="border border-stone-200 text-stone-600 hover:bg-stone-50 font-bold px-4 py-2.5 rounded-xl text-sm transition-all font-display flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print
          </button>
          <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-all font-display flex items-center gap-2 shadow-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-2">Report Type</label>
            <div className="flex flex-wrap gap-2">
              {REPORT_TYPES.map(r => (
                <button
                  key={r}
                  onClick={() => setReportType(r)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all font-display ${reportType === r ? 'bg-amber-500 text-white shadow-sm' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide font-display mb-2">Date Range</label>
            <div className="flex gap-2">
              {DATE_FILTERS.map(d => (
                <button
                  key={d}
                  onClick={() => setDateFilter(d)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all ${dateFilter === d ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                >
                  {d}
                </button>
              ))}
            </div>
            {dateFilter === 'Custom Date' && (
              <div className="flex items-center gap-2 mt-2">
                <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="border border-stone-200 rounded-lg px-3 py-1.5 text-xs text-stone-700 focus:border-amber-400" />
                <span className="text-stone-400 text-xs">to</span>
                <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="border border-stone-200 rounded-lg px-3 py-1.5 text-xs text-stone-700 focus:border-amber-400" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Report header */}
      <div className="bg-gradient-to-r from-amber-600 to-orange-500 rounded-2xl p-5 text-white">
        <p className="text-amber-200 text-xs font-display uppercase tracking-widest mb-1">Drymunch — Beverages</p>
        <h2 className="text-xl font-bold font-display">{reportType}</h2>
        <p className="text-amber-200 text-sm">Period: {dateFilter === 'Custom Date' ? `${customFrom} to ${customTo}` : dateFilter} • Generated: Sep 28, 2026</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map(kpi => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{kpi.label}</p>
            <p className="text-2xl font-bold text-amber-600 font-display mt-1">{kpi.value}</p>
            <p className="text-xs text-stone-400 mt-0.5">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h3 className="font-bold text-stone-800 font-display mb-4">
            {reportType === 'Inventory Report' ? 'Stock Levels by Product' : 'Monthly Sales Trend'}
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={reportType === 'Inventory Report' ? PRODUCTS.map(p => ({ name: p.name.replace(' Juice', ''), value: p.stock })) : SALES_DATA.map(d => ({ name: d.month, value: d.sales }))} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#78716C' }} />
              <YAxis tick={{ fontSize: 11, fill: '#78716C' }} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E4', fontSize: 12 }} />
              <Bar dataKey="value" fill="#F59E0B" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-5">
          <h3 className="font-bold text-stone-800 font-display mb-4">
            {reportType === 'Customer Report' ? 'Customer Spending Distribution' : 'Product Share'}
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={TOP_PRODUCTS_DATA} cx="50%" cy="50%" outerRadius={75} paddingAngle={3} dataKey="value">
                {TOP_PRODUCTS_DATA.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E7E5E4', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {TOP_PRODUCTS_DATA.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                <span className="text-stone-600 truncate">{item.name}</span>
                <span className="font-bold text-stone-700 ml-auto font-mono">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data table */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <h3 className="font-bold text-stone-800 font-display">Detailed Report Data</h3>
          <div className="flex items-center gap-2 text-xs text-stone-500 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-lg">
            <span className="font-display font-medium text-amber-700">Beverages</span>
            <span>→</span>
            <span className="font-display font-medium text-stone-600">Drymunch Super Admin</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {(reportType === 'Sales Report' || reportType === 'Product Performance'
                  ? ['Date', 'TXN ID', 'Customer', 'Product', 'Qty', 'Amount', 'Payment', 'Status']
                  : reportType === 'Inventory Report'
                  ? ['Product ID', 'Product', 'Category', 'Current Stock', 'Reorder Level', 'Status', 'Value']
                  : ['Customer ID', 'Customer', 'Email', 'Orders', 'Total Spending', 'Status', 'Join Date']
                ).map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {reportType === 'Inventory Report'
                ? PRODUCTS.map(p => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3 font-mono text-xs text-amber-600">{p.id}</td>
                    <td className="px-5 py-3 font-display font-medium text-stone-800">{p.name}</td>
                    <td className="px-5 py-3 text-stone-600">{p.category}</td>
                    <td className="px-5 py-3 font-mono font-bold text-stone-800">{p.stock}</td>
                    <td className="px-5 py-3 font-mono text-stone-600">{p.reorderLevel}</td>
                    <td className="px-5 py-3"><span className={`text-xs px-2 py-1 rounded-full font-display font-medium ${p.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{p.status}</span></td>
                    <td className="px-5 py-3 font-bold text-stone-700 font-display">₱{(p.stock * p.price).toLocaleString()}</td>
                  </tr>
                ))
                : reportType === 'Customer Report'
                ? CUSTOMERS.map(c => (
                  <tr key={c.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3 font-mono text-xs text-amber-600">{c.id}</td>
                    <td className="px-5 py-3 font-display font-medium text-stone-800">{c.name}</td>
                    <td className="px-5 py-3 text-stone-500 text-xs">{c.email}</td>
                    <td className="px-5 py-3 font-bold text-stone-800 font-display">{c.totalOrders}</td>
                    <td className="px-5 py-3 font-bold text-amber-600 font-display">₱{c.totalSpending.toLocaleString()}</td>
                    <td className="px-5 py-3"><span className={`text-xs px-2 py-1 rounded-full font-display ${c.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-600'}`}>{c.status}</span></td>
                    <td className="px-5 py-3 text-stone-400 text-xs">{c.joinDate}</td>
                  </tr>
                ))
                : TRANSACTIONS.map(t => (
                  <tr key={t.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3 text-stone-400 text-xs">{t.date}</td>
                    <td className="px-5 py-3 font-mono text-xs text-amber-600 font-bold">{t.id}</td>
                    <td className="px-5 py-3 font-display font-medium text-stone-800">{t.customerName}</td>
                    <td className="px-5 py-3 text-stone-600 text-xs">{t.productName}</td>
                    <td className="px-5 py-3 font-mono">{t.quantity}</td>
                    <td className="px-5 py-3 font-bold text-stone-800 font-display">₱{t.totalAmount.toFixed(2)}</td>
                    <td className="px-5 py-3 text-stone-500 text-xs">{t.paymentMethod}</td>
                    <td className="px-5 py-3"><span className={`text-xs px-2 py-1 rounded-full font-display ${t.status === 'Completed' ? 'bg-green-100 text-green-700' : t.status === 'Processing' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{t.status}</span></td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-400 flex justify-between">
          <span>Report generated: Sep 28, 2026 • Period: {dateFilter}</span>
          <span className="font-display">Beverages → Drymunch Super Admin</span>
        </div>
      </div>
    </div>
  );
}
