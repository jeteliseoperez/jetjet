import { useState } from 'react';
import type { View } from '../../types';
import { signIn } from '../../lib/database';

interface LoginPageProps {
  onNavigate: (view: View) => void;
  onLogin: (isAdmin: boolean) => void;
}

export default function LoginPage({ onNavigate, onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'customer' | 'admin'>('customer');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    try {
      const result = await signIn(email, password, mode === 'admin');
      onLogin(result.isAdmin);
      onNavigate(result.isAdmin ? 'admin-dashboard' : 'home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please check your details.');
    }
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#FFFCF5' }}>
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 bg-amber-800 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1622597467821-df79dcb4f94d?w=800&h=900&fit=crop&auto=format"
            alt="Fresh tropical fruit juices"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-amber-900/80 to-amber-700/60" />
        </div>
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 rounded-2xl bg-amber-500 mx-auto mb-6 flex items-center justify-center shadow-2xl">
            <span className="text-white text-2xl font-bold font-display">DM</span>
          </div>
          <h1 className="text-4xl font-bold text-white font-display mb-3">Drymunch</h1>
          <p className="text-amber-200 text-lg font-display font-medium mb-2">Beverages</p>
          <p className="text-amber-300 text-sm max-w-xs leading-relaxed">
            Refreshment for every moment—from tropical juices to everyday beverage essentials.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4 text-center">
            {[
              { label: 'Products', value: '8' },
              { label: 'Customers', value: '200+' },
              { label: 'Orders', value: '1,200+' },
              { label: 'Satisfaction', value: '98%' },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-xl p-3">
                <p className="text-white text-2xl font-bold font-display">{s.value}</p>
                <p className="text-amber-300 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute bottom-6 left-0 right-0 text-center">
          <p className="text-amber-400/60 text-xs">Part of Drymunch Multi-Organization System</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Org banner */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 mb-4">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-amber-700 text-xs font-medium font-display">Beverages Organization</span>
          </div>
          <h2 className="text-3xl font-bold text-stone-900 font-display">Welcome Back</h2>
          <p className="text-stone-500 text-sm mt-1">Sign in to your Drymunch account</p>
        </div>

        {/* Toggle */}
        <div className="flex bg-stone-100 rounded-xl p-1 mb-6 w-full max-w-xs">
          <button
            onClick={() => setMode('customer')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'customer' ? 'bg-white text-amber-700 shadow-sm font-semibold' : 'text-stone-500'
            }`}
          >
            Customer
          </button>
          <button
            onClick={() => setMode('admin')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              mode === 'admin' ? 'bg-white text-amber-700 shadow-sm font-semibold' : 'text-stone-500'
            }`}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={mode === 'admin' ? 'jet.perez@drymunch.com' : 'maria.santos@gmail.com'}
              className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="accent-amber-500" />
              <span className="text-xs text-stone-500">Remember me</span>
            </label>
            <button type="button" className="text-xs text-amber-600 hover:text-amber-700 font-medium">
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all shadow-sm hover:shadow-md font-display text-sm"
          >
            {mode === 'admin' ? 'Sign In as Admin' : 'Sign In'}
          </button>

          <div className="text-center">
            <p className="text-xs text-stone-400 mt-2">
              Sign in with an account registered in Supabase
            </p>
          </div>
        </form>

        <p className="mt-8 text-xs text-stone-400 text-center max-w-xs">
          BS Information Systems — Data Warehousing & Business Intelligence Project
          <br />
          <span className="text-amber-600 font-medium">In-charge: Perez, Jet Eliseo</span>
        </p>
      </div>
    </div>
  );
}
