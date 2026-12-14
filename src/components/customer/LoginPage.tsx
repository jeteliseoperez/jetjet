import { useState } from 'react';
import type { View } from '../../types';
import { signIn, signUpCustomer } from '../../lib/database';

interface LoginPageProps {
  onNavigate: (view: View) => void;
  onLogin: (isAdmin: boolean) => void;
}

export default function LoginPage({ onNavigate, onLogin }: LoginPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function changeMode(signUp: boolean) {
    setIsSignUp(signUp);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    if (isSignUp) {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 8) {
        setError('Your password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Your passwords do not match.');
        return;
      }

      setIsSubmitting(true);
      try {
        const result = await signUpCustomer({ fullName, phone, email, password });
        if (result.session) {
          // Public sign-ups receive the customer role from the database trigger.
          onLogin(false);
          onNavigate('home');
          return;
        }

        setIsSignUp(false);
        setPassword('');
        setConfirmPassword('');
        setNotice('Your account was created. You can now sign in with your email and password.');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create your account. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn(email, password);
      onLogin(result.isAdmin);
      onNavigate(result.isAdmin ? 'admin-dashboard' : 'home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please check your details.');
    } finally {
      setIsSubmitting(false);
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
          <div className="mt-10 max-w-xs mx-auto bg-white/10 border border-white/10 rounded-xl p-4">
            <p className="text-white text-sm font-semibold font-display">Shop online with your account</p>
            <p className="text-amber-200 text-xs mt-1">Choose available products, select a pack size, and track your order.</p>
          </div>
        </div>
        <div className="absolute bottom-6 left-0 right-0 text-center">
          <p className="text-amber-400/60 text-xs">Part of Drymunch Multi-Organization System</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-xs mb-6">
          <button type="button" onClick={() => onNavigate('home')} className="text-sm font-semibold text-amber-700 hover:text-amber-800">
            ← Back to Store
          </button>
        </div>
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 mb-4">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-amber-700 text-xs font-medium font-display">Beverages Organization</span>
          </div>
          <h2 className="text-3xl font-bold text-stone-900 font-display">
            {isSignUp ? 'Create Your Account' : 'Welcome Back'}
          </h2>
          <p className="text-stone-500 text-sm mt-1">
            {isSignUp ? 'Sign up as a Drymunch customer' : 'Customers, staff, and admins can sign in here'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
          {notice && (
            <div role="status" className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">
              {notice}
            </div>
          )}
          {error && (
            <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2 rounded-lg">
              {error}
            </div>
          )}

          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
                  Phone Number <span className="normal-case font-normal text-stone-400">(optional)</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Enter your phone number"
                  autoComplete="tel"
                  className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email address"
              autoComplete="email"
              required
              className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder={isSignUp ? 'At least 8 characters' : 'Enter your password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                minLength={isSignUp ? 8 : undefined}
                required
                className="w-full border border-stone-200 rounded-xl pl-4 pr-12 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
              />
              <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded p-1">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {showPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 004.1-.8" /></> : <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
                </svg>
              </button>
            </div>
          </div>

          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5 font-display uppercase tracking-wide">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  className="w-full border border-stone-200 rounded-xl pl-4 pr-12 py-3 text-sm text-stone-800 bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all placeholder-stone-300"
                />
                <button type="button" onClick={() => setShowConfirmPassword(value => !value)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} aria-pressed={showConfirmPassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 rounded p-1">
                  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {showConfirmPassword ? <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.8 10.8 0 004.1-.8" /></> : <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
                  </svg>
                </button>
              </div>
            </div>
          )}

          {!isSignUp && (
            <div className="flex items-center">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="accent-amber-500" />
                <span className="text-xs text-stone-500">Remember me</span>
              </label>
            </div>
          )}

          {isSignUp && (
            <p className="text-xs text-stone-400 leading-relaxed">
              Customer accounts only. Staff and admin accounts must be created by an administrator.
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-sm hover:shadow-md font-display text-sm"
          >
            {isSubmitting ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>

          <div className="text-center">
            {isSignUp ? (
              <p className="text-xs text-stone-500">
                Already have an account?{' '}
                <button type="button" onClick={() => changeMode(false)} className="text-amber-600 hover:text-amber-700 font-semibold">
                  Sign In
                </button>
              </p>
            ) : (
              <>
                <p className="text-xs text-stone-500">
                  Don&apos;t have an account?{' '}
                  <button type="button" onClick={() => changeMode(true)} className="text-amber-600 hover:text-amber-700 font-semibold">
                    Create Account
                  </button>
                </p>
              </>
            )}
          </div>
        </form>

      </div>
    </div>
  );
}
