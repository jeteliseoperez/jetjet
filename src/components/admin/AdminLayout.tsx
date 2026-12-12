import type { View } from '../../types';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
  onShowLogout: () => void;
  profileName?: string;
  profileRole?: string;
}

const NAV_ITEMS: { label: string; view: View; icon: React.ReactNode; section?: string }[] = [
  {
    label: 'Dashboard', view: 'admin-dashboard', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    )
  },
  {
    label: 'Products', view: 'admin-products', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
      </svg>
    )
  },
  {
    label: 'Customers', view: 'admin-customers', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )
  },
  {
    label: 'Transactions', view: 'admin-transactions', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    )
  },
  {
    label: 'Inventory', view: 'admin-inventory', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
      </svg>
    )
  },
  {
    label: 'Reports', view: 'admin-reports', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )
  },
  {
    label: 'Customer Reviews', view: 'admin-reviews', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.127a.563.563 0 00.475.345l5.54.444a.563.563 0 01.32.988l-4.22 3.62a.563.563 0 00-.182.557l1.29 5.4a.563.563 0 01-.84.61l-4.75-2.88a.563.563 0 00-.584 0l-4.75 2.88a.563.563 0 01-.84-.61l1.29-5.4a.563.563 0 00-.182-.557l-4.22-3.62a.563.563 0 01.32-.988l5.54-.444a.563.563 0 00.475-.345l2.125-5.127z" />
      </svg>
    )
  },
  {
    label: 'Staff', view: 'admin-staff', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    )
  },
];

const BOTTOM_NAV: { label: string; view: View; icon: React.ReactNode }[] = [
  {
    label: 'Profile', view: 'admin-profile', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    )
  },
];

export default function AdminLayout({ children, currentView, onNavigate, onShowLogout, profileName = '', profileRole = 'admin' }: AdminLayoutProps) {
  const visibleNavItems = NAV_ITEMS.filter(item => {
    if (profileRole === 'admin') return true;
    if (profileRole === 'sales_manager') return ['admin-customers', 'admin-transactions', 'admin-reports'].includes(item.view);
    if (profileRole === 'inventory_manager') return ['admin-products', 'admin-inventory'].includes(item.view);
    return false;
  });
  const visibleBottomNav = BOTTOM_NAV.filter(item => item.view === 'admin-profile' || profileRole === 'admin');
  const roleDisplayName = profileRole === 'sales_manager' ? 'Sales Manager' : profileRole === 'inventory_manager' ? 'Inventory Manager' : profileRole === 'admin' ? 'Admin' : profileRole;
  const today = new Date().toLocaleDateString('en-PH', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Manila' });
  return (
    <div className="flex h-screen overflow-hidden bg-stone-50">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 flex flex-col" style={{ backgroundColor: '#28342D' }}>
        {/* Logo */}
        <div className="px-5 py-5 border-b border-stone-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center flex-shrink-0">
              <svg aria-hidden="true" viewBox="0 0 32 32" className="w-6 h-6 text-white" fill="none"><path d="M16 27C9.5 23.5 6 18.8 7.2 13.8c.8-3.4 3.8-5.3 7-4.4 1.2-2.7 4.2-4 7-2.8 4.4 1.8 5.6 7.5 2.6 12.4C21.9 21.8 19.1 24.4 16 27Z" stroke="currentColor" strokeWidth="1.8"/><path d="M15 10c.7-3.2 3.1-5.3 6.4-5.8M13 16c2.5 1.3 4.4 3.4 5.4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </div>
            <div className="leading-none">
              <p className="font-bold text-white font-display text-sm">Drymunch</p>
              <p className="text-amber-400 text-xs font-display mt-0.5">Beverages</p>
            </div>
          </div>
          <div className="mt-3 bg-amber-900/30 border border-amber-800/40 rounded-lg px-3 py-1.5">
            <p className="text-amber-300 text-xs font-display font-medium">Admin Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-hide">
          <p className="px-3 text-xs font-semibold text-stone-500 uppercase tracking-widest mb-2 font-display">
            Management
          </p>
          {visibleNavItems.map(item => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${
                currentView === item.view
                  ? 'bg-amber-500 text-white font-semibold'
                  : 'text-stone-400 hover:bg-stone-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-display font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="px-3 py-3 border-t border-stone-700 space-y-0.5">
          {visibleBottomNav.map(item => (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-left ${
                currentView === item.view
                  ? 'bg-amber-500 text-white font-semibold'
                  : 'text-stone-400 hover:bg-stone-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="font-display font-medium">{item.label}</span>
            </button>
          ))}
          <button
            onClick={onShowLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-all text-left"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="font-display font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-stone-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="text-sm font-bold text-stone-900 font-display">Beverages — Admin Portal</h1>
            <p className="text-xs text-stone-400">Drymunch Multi-Organization System</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-400">{today}</span>
            <div className="w-px h-4 bg-stone-200" />
            <button
              onClick={() => onNavigate('admin-profile')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold font-display">{profileName.trim().charAt(0).toUpperCase() || "A"}</span>
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-stone-800 font-display">{profileName || "Administrator"}</p>
                <p className="text-xs text-stone-400">{roleDisplayName}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
