import { useState } from 'react';
import { STAFF } from '../../data';

export default function StaffPage() {
  const [search, setSearch] = useState('');

  const filtered = STAFF.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.id.toLowerCase().includes(search.toLowerCase())
  );

  const roleColors: Record<string, string> = {
    Admin: 'bg-amber-100 text-amber-800',
    Manager: 'bg-sky-100 text-sky-700',
    Staff: 'bg-stone-100 text-stone-700',
    'Super Admin': 'bg-purple-100 text-purple-700',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-display">Staff / User Management</h1>
          <p className="text-sm text-stone-500 mt-0.5">Beverages — {STAFF.length} staff members</p>
        </div>
        <button className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 font-display shadow-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Staff
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Staff', value: STAFF.length, color: 'text-amber-600' },
          { label: 'Active', value: STAFF.filter(s => s.status === 'Active').length, color: 'text-green-600' },
          { label: 'Admins', value: STAFF.filter(s => s.role === 'Admin' || s.role === 'Super Admin').length, color: 'text-sky-600' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500 font-display uppercase tracking-wide">{s.label}</p>
            <p className={`text-2xl font-bold font-display mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-100">
          <div className="relative max-w-sm">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search staff..." className="w-full pl-9 pr-4 py-2 border border-stone-200 rounded-xl text-sm focus:border-amber-400 focus:ring-2 focus:ring-amber-100 bg-stone-50" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                {['Staff ID', 'Name', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-500 uppercase tracking-wide font-display">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map(staff => (
                <tr key={staff.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-4"><span className="font-mono text-xs text-amber-600 font-bold">{staff.id}</span></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-bold font-display">{staff.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</span>
                      </div>
                      <div>
                        <p className="font-display font-semibold text-stone-800">{staff.name}</p>
                        {staff.id === 'STF-B001' && (
                          <p className="text-xs text-amber-600 font-display">In-charge</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-stone-500 text-xs">{staff.email}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full font-display ${roleColors[staff.role]}`}>{staff.role}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${staff.status === 'Active' ? 'bg-green-500' : 'bg-stone-400'}`} />
                      <span className={`text-xs font-medium font-display ${staff.status === 'Active' ? 'text-green-700' : 'text-stone-500'}`}>{staff.status}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-stone-400 text-xs">{staff.lastLogin}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="px-3 py-1.5 text-xs font-medium text-amber-600 border border-amber-300 rounded-lg hover:bg-amber-50 transition-colors font-display">Edit</button>
                      <button className="px-3 py-1.5 text-xs font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors font-display">Remove</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-stone-100 text-xs text-stone-500 flex justify-between">
          <span>Showing {filtered.length} of {STAFF.length} staff</span>
          <span className="font-display">Beverages — Staff Management</span>
        </div>
      </div>
    </div>
  );
}
