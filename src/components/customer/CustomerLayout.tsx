import type { View, CartItem } from '../../types';

interface CustomerLayoutProps {
  children: React.ReactNode;
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
  cartItems: CartItem[];
  profileName?: string;
  isLoggedIn: boolean;
}

export default function CustomerLayout({ children, currentView, onNavigate, onLogout, cartItems, profileName = '', isLoggedIn }: CustomerLayoutProps) {
  const totalCartItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks: { label: string; view: View }[] = [
    { label: 'Home', view: 'home' },
    { label: 'Catalog', view: 'catalog' },
    ...(isLoggedIn ? [{ label: 'My Orders', view: 'my-orders' as View }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F7F3EA' }}>
      {/* Top org banner */}
      <div className="bg-amber-800 text-amber-100 text-center py-1.5 text-xs font-display tracking-widest uppercase">
        Drymunch — Beverages Organization
      </div>

      {/* Navbar */}
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center shadow-sm group-hover:bg-amber-600 transition-colors">
              <svg aria-hidden="true" viewBox="0 0 32 32" className="w-6 h-6 text-white" fill="none"><path d="M16 27C9.5 23.5 6 18.8 7.2 13.8c.8-3.4 3.8-5.3 7-4.4 1.2-2.7 4.2-4 7-2.8 4.4 1.8 5.6 7.5 2.6 12.4C21.9 21.8 19.1 24.4 16 27Z" stroke="currentColor" strokeWidth="1.8"/><path d="M15 10c.7-3.2 3.1-5.3 6.4-5.8M13 16c2.5 1.3 4.4 3.4 5.4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </div>
            <div className="leading-none">
              <p className="font-bold text-stone-900 font-display text-base">Drymunch</p>
              <p className="text-xs text-amber-600 font-display font-medium">Beverages</p>
            </div>
          </button>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <button
                key={link.view}
                onClick={() => onNavigate(link.view)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentView === link.view
                    ? 'bg-amber-50 text-amber-700 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('cart')}
              className="relative p-2 rounded-lg text-stone-600 hover:text-amber-600 hover:bg-amber-50 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {totalCartItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {totalCartItems}
                </span>
              )}
            </button>
            {isLoggedIn ? (
              <>
                <button
                  onClick={() => onNavigate('customer-profile')}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-stone-700 hover:bg-stone-50 transition-all border border-stone-200"
                >
                  <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{profileName ? profileName.trim().charAt(0).toUpperCase() : "U"}</span>
                  </div>
                  <span className="font-medium hidden md:inline">{profileName || "My Account"}</span>
                </button>
                <button
                  onClick={onLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="p-2 rounded-lg text-stone-500 hover:text-red-600 hover:bg-red-50 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm px-5 py-2 rounded-xl transition-colors"
              >
                Log In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-8 mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                <svg aria-hidden="true" viewBox="0 0 32 32" className="w-5 h-5 text-white" fill="none"><path d="M16 27C9.5 23.5 6 18.8 7.2 13.8c.8-3.4 3.8-5.3 7-4.4 1.2-2.7 4.2-4 7-2.8 4.4 1.8 5.6 7.5 2.6 12.4C21.9 21.8 19.1 24.4 16 27Z" stroke="currentColor" strokeWidth="1.8"/><path d="M15 10c.7-3.2 3.1-5.3 6.4-5.8M13 16c2.5 1.3 4.4 3.4 5.4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </div>
              <div>
                <p className="text-white font-semibold font-display text-sm">Drymunch — Beverages</p>
                <p className="text-stone-500 text-xs">Part of the Drymunch Organization</p>
              </div>
            </div>
            <p className="text-xs text-stone-600">
              © 2026 Drymunch. BS Information Systems — Data Warehousing & Business Intelligence Project
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
