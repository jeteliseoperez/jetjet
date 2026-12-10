import { useMemo, useState } from 'react';
import type { AppProfile } from '../../lib/database';

interface StaffPageProps {
  staff: AppProfile[];
  onChangeAccess: (userId: string, role: string, isActive: boolean) => Promise<void>;
  onPromoteStaff: (email: string) => Promise<void>;
}

const roleLabels: Record<string,string> = { admin:'Admin', manager:'Manager', staff:'Staff' };
const roleColors: Record<string,string> = { admin:'bg-amber-100 text-amber-800', manager:'bg-sky-100 text-sky-700', staff:'bg-stone-100 text-stone-700' };

export default function StaffPage({ staff, onChangeAccess, onPromoteStaff }: StaffPageProps) {
  const [search,setSearch]=useState('');
  const [busyId,setBusyId]=useState<string|null>(null);
  const filtered=useMemo(()=>staff.filter(person=>[person.name,person.email,person.id].some(value=>value.toLowerCase().includes(search.toLowerCase()))),[staff,search]);

  async function addStaff() {
    const email=window.prompt('Enter the email of an existing customer account to give staff access:');
    if(!email?.trim()) return;
    try { await onPromoteStaff(email.trim()); window.alert('Staff access granted.'); }
    catch(error) { window.alert(error instanceof Error?error.message:'Unable to add staff.'); }
  }

  async function changeRole(person:AppProfile, role:string) {
    setBusyId(person.id);
    try { await onChangeAccess(person.id,role,person.isActive); }
    catch(error) { window.alert(error instanceof Error?error.message:'Unable to change staff role.'); }
    finally { setBusyId(null); }
  }

  async function toggleActive(person:AppProfile) {
    const action=person.isActive?'deactivate':'reactivate';
    if(!window.confirm(`Are you sure you want to ${action} ${person.name || person.email}?`)) return;
    setBusyId(person.id);
    try { await onChangeAccess(person.id,person.role,!person.isActive); }
    catch(error) { window.alert(error instanceof Error?error.message:'Unable to update account status.'); }
    finally { setBusyId(null); }
  }

  async function revokeStaff(person:AppProfile) {
    if(!window.confirm(`Remove staff access from ${person.name || person.email}? Their login account and past records will be preserved.`)) return;
    setBusyId(person.id);
    try { await onChangeAccess(person.id,'customer',true); }
    catch(error) { window.alert(error instanceof Error?error.message:'Unable to remove staff access.'); }
    finally { setBusyId(null); }
  }

  const activeCount=staff.filter(person=>person.isActive).length;
  const adminCount=staff.filter(person=>person.role==='admin').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-stone-900 font-display">Staff / User Management</h1><p className="text-sm text-stone-500 mt-0.5">Manage roles of registered accounts</p></div><button onClick={addStaff} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm">+ Add Existing Account as Staff</button></div>
      <div className="grid grid-cols-3 gap-4">{[{label:'Total Staff',value:staff.length,color:'text-amber-600'},{label:'Active',value:activeCount,color:'text-green-600'},{label:'Administrators',value:adminCount,color:'text-sky-600'}].map(stat=><div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4"><p className="text-xs text-stone-500 uppercase">{stat.label}</p><p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p></div>)}</div>
      <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 text-sm text-sky-800">To add a staff member, that person must first register a normal customer account. Enter their registered email above; this screen can then assign staff access without creating or deleting a login.</div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-5 border-b border-stone-100"><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search name, email or account ID..." className="w-full max-w-md border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" /></div>
        {filtered.length===0?<p className="py-14 text-center text-sm text-stone-400">No staff accounts found.</p>:<div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-stone-50"><tr>{['Staff Member','Email','Role','Status','Joined','Actions'].map(label=><th key={label} className="px-5 py-3 text-left text-xs text-stone-500 uppercase">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-stone-100">{filtered.map(person=><tr key={person.id}>
            <td className="px-5 py-4"><p className="font-semibold text-stone-800">{person.name || 'Unnamed user'}</p><p className="text-xs text-stone-400 font-mono">{person.id}</p></td>
            <td className="px-5 py-4 text-xs text-stone-600">{person.email || '—'}</td>
            <td className="px-5 py-4"><select value={person.role} disabled={busyId===person.id} onChange={event=>changeRole(person,event.target.value)} className={`border-0 rounded-lg px-2 py-1 text-xs font-semibold ${roleColors[person.role]||'bg-stone-100'}`}><option value="staff">Staff</option><option value="manager">Manager</option><option value="admin">Admin</option></select></td>
            <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${person.isActive?'bg-green-100 text-green-700':'bg-red-100 text-red-700'}`}>{person.isActive?'Active':'Inactive'}</span></td>
            <td className="px-5 py-4 text-xs text-stone-500">{new Date(person.createdAt).toLocaleDateString('en-PH',{year:'numeric',month:'short',day:'numeric',timeZone:'Asia/Manila'})}</td>
            <td className="px-5 py-4"><div className="flex gap-2 flex-wrap"><button disabled={busyId===person.id} onClick={()=>toggleActive(person)} className="px-3 py-1.5 text-xs border border-amber-300 text-amber-700 rounded-lg disabled:opacity-40">{person.isActive?'Deactivate':'Reactivate'}</button><button disabled={busyId===person.id} onClick={()=>revokeStaff(person)} className="px-3 py-1.5 text-xs border border-red-200 text-red-600 rounded-lg disabled:opacity-40">Revoke Staff</button></div></td>
          </tr>)}</tbody>
        </table></div>}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Role and account-status changes are saved to Supabase. Removing staff access does not delete the user account.</div>
      </div>
    </div>
  );
}
