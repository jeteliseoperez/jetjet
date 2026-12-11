import { useMemo, useState } from 'react';
import type { AdminCustomer } from '../../lib/database';

interface CustomersPageProps {
  customers: AdminCustomer[];
  onSave: (details: { id: string; name: string; phone: string; address: string }) => Promise<void>;
  onChangeAccess: (userId: string, role: string, isActive: boolean) => Promise<void>;
  onDeleteCustomer: (userId: string) => Promise<void>;
  canDelete?: boolean;
}

export default function CustomersPage({ customers, onSave, onChangeAccess, onDeleteCustomer, canDelete = false }: CustomersPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCustomer | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const filtered = useMemo(() => customers.filter(customer => {
    const query = search.toLowerCase();
    const matches = [customer.name, customer.id, customer.email, customer.phone].some(value => value.toLowerCase().includes(query));
    return matches && (statusFilter === 'All' || (statusFilter === 'Active' ? customer.isActive : !customer.isActive));
  }), [customers, search, statusFilter]);

  function openCustomer(customer: AdminCustomer) {
    setSelected(customer);
  }

  async function toggleAccess(customer: AdminCustomer) {
    const action = customer.isActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} ${customer.name}'s account?`)) return;
    setBusy(true);
    try { await onChangeAccess(customer.id, 'customer', !customer.isActive); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to change account status.'); }
    finally { setBusy(false); }
  }

  async function confirmDeleteCustomer() {
    if (!deleteTarget) return;
    setBusy(true);
    setDeleteError('');
    try {
      await onDeleteCustomer(deleteTarget.id);
      setSelected(current => current?.id === deleteTarget.id ? null : current);
      setDeleteTarget(null);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Unable to permanently delete this account.');
    } finally {
      setBusy(false);
    }
  }

  function exportCsv() {
    const columns = ['Record Type','Account ID','Name','Email','Phone','Address','Orders','Total Spending','Status','Created'];
    const csvRows = customers.map(customer => [customer.isSample?'Sample':'Actual',customer.id,customer.name,customer.email,customer.phone,customer.address,customer.totalOrders,customer.totalSpending,customer.isActive?'Active':'Inactive',customer.createdAt]);
    const csv = [columns,...csvRows].map(row => row.map(value => `"${String(value ?? '').replace(/"/g,'""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
    const link = document.createElement('a'); link.href=url; link.download='drymunch-customers.csv'; link.click(); URL.revokeObjectURL(url);
  }

  const totalSpending = customers.reduce((sum, customer) => sum + customer.totalSpending, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-stone-900 font-display">Customer Management</h1><p className="text-sm text-stone-500 mt-0.5">Registered customer accounts from Supabase</p></div><button onClick={exportCsv} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm">Export Customers CSV</button></div>
      <div className="grid grid-cols-3 gap-4">
        {[{label:'Total Customers',value:customers.length,color:'text-amber-600'},{label:'Active',value:customers.filter(customer=>customer.isActive).length,color:'text-green-600'},{label:'Total Spending',value:`₱${totalSpending.toLocaleString('en-PH',{maximumFractionDigits:2})}`,color:'text-sky-600'}].map(stat=><div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{stat.label}</p><p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p></div>)}
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100 flex flex-col sm:flex-row gap-3"><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search by name, email, phone..." className="flex-1 border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" /><div className="flex gap-2">{['All','Active','Inactive'].map(status=><button key={status} onClick={()=>setStatusFilter(status)} className={`px-3 py-2 rounded-xl text-xs font-medium ${statusFilter===status?'bg-amber-500 text-white':'bg-stone-100 text-stone-600'}`}>{status}</button>)}</div></div>
        {filtered.length===0 ? <div className="py-14 text-center text-sm text-stone-400">No registered customers found.</div> : <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50"><tr>{['Customer','Contact','Email','Orders','Total Spending','Status','Actions'].map(label=><th key={label} className="px-5 py-3 text-left text-xs text-stone-500 uppercase">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-stone-100">{filtered.map(customer=><tr key={customer.id}>
            <td className="px-5 py-4"><p className="font-semibold text-stone-800">{customer.name || 'Unnamed customer'}</p><p className="text-xs text-stone-400 font-mono">{customer.id}</p>{customer.isSample&&<span className="inline-flex mt-1 text-[10px] font-bold uppercase tracking-wide rounded-full bg-violet-100 text-violet-700 px-2 py-0.5">Sample</span>}</td>
            <td className="px-5 py-4 text-xs text-stone-600">{customer.phone || '—'}</td><td className="px-5 py-4 text-xs text-stone-600">{customer.email || '—'}</td>
            <td className="px-5 py-4 font-semibold">{customer.totalOrders}</td><td className="px-5 py-4 font-semibold text-amber-600">₱{customer.totalSpending.toFixed(2)}</td>
            <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${customer.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{customer.isActive?'Active':'Inactive'}</span></td>
            <td className="px-5 py-4"><div className="flex flex-wrap gap-2"><button onClick={()=>openCustomer(customer)} className="px-3 py-1.5 text-xs border border-amber-300 text-amber-700 rounded-lg">View</button>{!customer.isSample&&<button disabled={busy} onClick={()=>toggleAccess(customer)} className="px-3 py-1.5 text-xs border border-red-200 text-red-600 rounded-lg disabled:opacity-40">{customer.isActive?'Deactivate':'Reactivate'}</button>}{canDelete&&!customer.isSample&&<button disabled={busy} onClick={()=>{setDeleteError('');setDeleteTarget(customer);}} className="px-3 py-1.5 text-xs border border-red-500 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-40">Delete</button>}</div></td>
          </tr>)}</tbody>
        </table></div>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Showing {filtered.length} of {customers.length} registered customers.</div>
      </div>

      {deleteTarget && <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={()=>{if(!busy){setDeleteTarget(null);setDeleteError('');}}}>
        <div role="dialog" aria-modal="true" aria-labelledby="delete-customer-title" className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl" onClick={event=>event.stopPropagation()}>
          <div className="w-11 h-11 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 7h12m-10 0 .7 13h6.6L16 7m-6 0V4h4v3m-3 4v5m2-5v5" /></svg>
          </div>
          <h2 id="delete-customer-title" className="text-xl font-bold text-stone-900">Permanently delete this customer?</h2>
          <p className="text-sm text-stone-600 mt-2">You are about to permanently delete <strong>{deleteTarget.name || deleteTarget.email || 'this customer'}</strong>.</p>
          <div className="bg-red-50 border border-red-100 rounded-xl p-3 mt-4">
            <p className="text-xs font-semibold text-red-800 mb-2">The following data will be permanently removed:</p>
            <ul className="list-disc pl-5 space-y-1 text-xs text-red-700">
              <li>Supabase login and customer profile</li>
              <li>All orders and order items belonging to this customer</li>
              <li>All payment records linked to those orders</li>
            </ul>
          </div>
          <p className="text-xs text-stone-500 mt-3">This action cannot be undone. The customer will disappear from the website and Supabase.</p>
          {deleteError && <p role="alert" className="mt-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs p-3">{deleteError}</p>}
          <div className="flex justify-end gap-2 mt-6">
            <button type="button" disabled={busy} onClick={()=>{setDeleteTarget(null);setDeleteError('');}} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 disabled:opacity-50">Cancel</button>
            <button type="button" disabled={busy} onClick={confirmDeleteCustomer} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50">{busy?'Deleting...':'Yes, Delete Permanently'}</button>
          </div>
        </div>
      </div>}

      {selected && <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={()=>setSelected(null)}><div className="bg-white w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto" onClick={event=>event.stopPropagation()}>
        <div className="flex justify-between items-start mb-5"><div><p className="text-xs text-stone-400">{selected.isSample?'Sample customer account':'Customer account'}</p><h2 className="text-xl font-bold text-stone-900">{selected.name || 'Customer'}</h2></div><button onClick={()=>setSelected(null)} className="text-stone-400 text-xl">×</button></div>
        <div className="space-y-3">
          <div><label className="text-xs text-stone-500">Email</label><p className="text-sm font-medium">{selected.email}</p></div>
          <div><label className="text-xs text-stone-500">Phone</label><p className="text-sm">{selected.phone || '—'}</p></div><div><label className="text-xs text-stone-500">Address</label><p className="text-sm">{selected.address || '—'}</p></div><div><label className="text-xs text-stone-500">Orders / Total Spending</label><p className="text-sm">{selected.totalOrders} / ₱{selected.totalSpending.toFixed(2)}</p></div>{selected.isSample&&<p className="text-xs text-violet-700 bg-violet-50 rounded-xl p-3">Sample customer profile — editing, access changes, and deletion are disabled.</p>}
        </div>
      </div></div>}
    </div>
  );
}
