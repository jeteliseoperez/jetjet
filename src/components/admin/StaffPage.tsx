import { useMemo, useState } from 'react';
import type { AppProfile } from '../../lib/database';

interface StaffPageProps {
  staff: AppProfile[];
  onChangeAccess: (userId: string, role: string, isActive: boolean) => Promise<void>;
  onCreateStaff: (details: { fullName: string; email: string; password: string; role: 'sales_manager' | 'inventory_manager' }) => Promise<void>;
}

const roleColors: Record<string, string> = {
  admin: 'bg-amber-100 text-amber-800',
  sales_manager: 'bg-sky-100 text-sky-700',
  inventory_manager: 'bg-emerald-100 text-emerald-700',
};

export default function StaffPage({ staff, onChangeAccess, onCreateStaff }: StaffPageProps) {
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [role, setRole] = useState<'sales_manager' | 'inventory_manager'>('sales_manager');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const filtered = useMemo(
    () => staff.filter(person => [person.name, person.email, person.id].some(value => value.toLowerCase().includes(search.toLowerCase()))),
    [staff, search],
  );

  function resetCreateForm() {
    setFullName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setRole('sales_manager');
    setCreateError('');
  }

  async function createStaff(event: React.FormEvent) {
    event.preventDefault();
    setCreateError('');
    if (password !== confirmPassword) {
      setCreateError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setCreateError('Password must be at least 8 characters long.');
      return;
    }
    setCreating(true);
    try {
      await onCreateStaff({ fullName, email, password, role });
      resetCreateForm();
      setShowCreate(false);
      window.alert('Staff account created successfully. The account can now sign in.');
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Unable to create the staff account.');
    } finally {
      setCreating(false);
    }
  }

  async function changeRole(person: AppProfile, nextRole: string) {
    setBusyId(person.id);
    try {
      await onChangeAccess(person.id, nextRole, person.isActive);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to change staff role.');
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(person: AppProfile) {
    const action = person.isActive ? 'deactivate' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${action} ${person.name || person.email}?`)) return;
    setBusyId(person.id);
    try {
      await onChangeAccess(person.id, person.role, !person.isActive);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to update account status.');
    } finally {
      setBusyId(null);
    }
  }

  async function revokeStaff(person: AppProfile) {
    if (!window.confirm(`Remove staff access from ${person.name || person.email}? Their login account and past records will be preserved.`)) return;
    setBusyId(person.id);
    try {
      await onChangeAccess(person.id, 'customer', true);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Unable to remove staff access.');
    } finally {
      setBusyId(null);
    }
  }

  const activeCount = staff.filter(person => person.isActive).length;
  const adminCount = staff.filter(person => person.role === 'admin').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Staff / User Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Create staff accounts and assign role-based access</p>
        </div>
        <button onClick={() => { resetCreateForm(); setShowCreate(true); }} className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm">
          + Add Account as Staff
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[{ label: 'Total Staff', value: staff.length, color: 'text-amber-600' }, { label: 'Active', value: activeCount, color: 'text-green-600' }, { label: 'Administrators', value: adminCount, color: 'text-sky-600' }].map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500 uppercase">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 text-sm text-sky-800">
        Create the staff member's login here. Their account is confirmed automatically and assigned the selected role.
        Sales Managers handle customers, transactions, and reports. Inventory Managers handle products and inventory.
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-5 border-b border-stone-100">
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, email or account ID..." className="w-full max-w-md border border-stone-200 rounded-xl px-4 py-2 text-sm bg-stone-50" />
        </div>
        {filtered.length === 0 ? <p className="py-14 text-center text-sm text-stone-400">No staff accounts found.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50"><tr>{['Staff Member', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(label => <th key={label} className="px-5 py-3 text-left text-xs text-stone-500 uppercase">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map(person => (
                  <tr key={person.id}>
                    <td className="px-5 py-4"><p className="font-semibold text-stone-800">{person.name || 'Unnamed user'}</p><p className="text-xs text-stone-400 font-mono">{person.id}</p></td>
                    <td className="px-5 py-4 text-xs text-stone-600">{person.email || '—'}</td>
                    <td className="px-5 py-4">
                      <select value={person.role} disabled={busyId === person.id} onChange={event => changeRole(person, event.target.value)} className={`border-0 rounded-lg px-2 py-1 text-xs font-semibold ${roleColors[person.role] || 'bg-stone-100'}`}>
                        <option value="sales_manager">Sales Manager</option>
                        <option value="inventory_manager">Inventory Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4"><span className={`text-xs px-2 py-1 rounded-full ${person.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{person.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-5 py-4 text-xs text-stone-500">{new Date(person.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Manila' })}</td>
                    <td className="px-5 py-4">{person.role === 'admin' && person.name === 'Jet Eliseo Perez' ? <span className="text-xs text-stone-400">—</span> : <div className="flex gap-2 flex-wrap"><button disabled={busyId === person.id} onClick={() => toggleActive(person)} className="px-3 py-1.5 text-xs border border-amber-300 text-amber-700 rounded-lg disabled:opacity-40">{person.isActive ? 'Deactivate' : 'Reactivate'}</button><button disabled={busyId === person.id || person.role === 'admin'} onClick={() => revokeStaff(person)} className="px-3 py-1.5 text-xs border border-red-200 text-red-600 rounded-lg disabled:opacity-40">Revoke Staff</button></div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500">Role and account-status changes are saved to Supabase. Removing staff access does not delete the user account.</div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-stone-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-stone-100 flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-stone-900">Create Staff Account</h2><p className="text-sm text-stone-500 mt-1">The account will be ready to sign in immediately.</p></div>
              <button type="button" onClick={() => setShowCreate(false)} className="text-stone-400 hover:text-stone-700 text-2xl" aria-label="Close">×</button>
            </div>
            <form onSubmit={createStaff} className="p-6 space-y-4">
              {createError && <div role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">{createError}</div>}
              <div><label className="block text-xs font-semibold text-stone-600 mb-1.5">Full Name</label><input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Enter staff member's full name" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm" /></div>
              <div><label className="block text-xs font-semibold text-stone-600 mb-1.5">Email Address</label><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="staff@example.com" className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm" /></div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">Password</label>
                <div className="relative">
                  <input required type={showPassword ? 'text' : 'password'} minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" className="w-full border border-stone-200 rounded-xl pl-4 pr-12 py-3 text-sm" />
                  <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded p-1">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {showPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 004.1-.8" /></> : <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-stone-400 mt-1">Share the login details securely with the staff member.</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <input required type={showConfirmPassword ? 'text' : 'password'} minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password" className="w-full border border-stone-200 rounded-xl pl-4 pr-12 py-3 text-sm" />
                  <button type="button" onClick={() => setShowConfirmPassword(value => !value)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} aria-pressed={showConfirmPassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded p-1">
                    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {showConfirmPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 004.1-.8" /></> : <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
                    </svg>
                  </button>
                </div>
              </div>
              <div><label className="block text-xs font-semibold text-stone-600 mb-1.5">Assign Role</label><select value={role} onChange={e => setRole(e.target.value as 'sales_manager' | 'inventory_manager')} className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm bg-white"><option value="sales_manager">Sales Manager</option><option value="inventory_manager">Inventory Manager</option></select></div>
              <div className="flex justify-end gap-3 pt-2"><button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-sm font-semibold">Cancel</button><button type="submit" disabled={creating} className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-bold">{creating ? 'Creating...' : 'Create Staff Account'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
