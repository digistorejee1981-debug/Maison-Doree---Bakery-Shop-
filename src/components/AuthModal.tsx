import React, { useState } from 'react';
import { LogOut, PackageSearch, ShieldCheck, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Order, UserAccount } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: UserAccount | null;
  orders: Order[];
  onAuthSuccess: (token: string, user: UserAccount) => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
  onTrackOrder: (orderId: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  user,
  orders,
  onAuthSuccess,
  onLogout,
  onOpenAdmin,
  onTrackOrder,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password } : { name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        onAuthSuccess(data.token, data.user);
        onClose();
      }
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'customer' | 'admin') => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok) {
        onAuthSuccess(data.token, data.user);
        onClose();
      } else {
        setError(data.error || 'Demo sign-in failed.');
      }
    } catch {
      setError('Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#2A180D]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFFBF5] rounded-2xl border border-[#E6D7C7] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6D7C7] bg-white">
              <h2 className="font-display text-xl font-bold text-[#2A180D]">
                {user ? 'Your Maison Dorée Account' : mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[#7A5C48] hover:bg-[#F7EFE5]"
                aria-label="Close Account Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {user ? (
              <div className="p-6 space-y-5">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-[#E6D7C7]">
                  <div className="w-11 h-11 rounded-full bg-[#2A180D] text-[#F2B84B] flex items-center justify-center font-display font-bold">
                    {user.name[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#2A180D] truncate">{user.name}</p>
                    <p className="text-xs text-[#7A5C48] truncate">{user.email} · {user.role === 'admin' ? 'Bakery Admin' : 'Member'}</p>
                  </div>
                </div>

                {user.role === 'admin' && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#D49B2A] to-[#F2B84B] text-[#2A180D] text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Bakery Admin Dashboard</span>
                  </button>
                )}

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#7A5C48] mb-2">
                    Recent Orders ({orders.length})
                  </h3>
                  {orders.length === 0 ? (
                    <p className="text-xs text-[#8C705D]">No orders placed under this account yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3 rounded-xl bg-white border border-[#E6D7C7] flex items-center justify-between text-xs"
                        >
                          <div>
                            <p className="font-mono font-semibold text-[#2A180D]">{ord.id}</p>
                            <p className="text-[#7A5C48]">{ord.status} · ${ord.total.toFixed(2)}</p>
                          </div>
                          <button
                            onClick={() => {
                              onClose();
                              onTrackOrder(ord.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E6D7C7] hover:border-[#D49B2A] font-medium"
                          >
                            <PackageSearch className="w-3.5 h-3.5 text-[#D49B2A]" />
                            <span>Track</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl border border-[#E6D7C7] text-xs font-semibold text-[#6B4E3B] hover:bg-[#F7EFE5] flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F7EFE5] border border-[#E6D7C7]">
                  <button
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold ${
                      mode === 'login' ? 'bg-white text-[#2A180D] shadow-xs' : 'text-[#7A5C48]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`py-2 rounded-lg text-xs font-semibold ${
                      mode === 'register' ? 'bg-white text-[#2A180D] shadow-xs' : 'text-[#7A5C48]'
                    }`}
                  >
                    Register
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                  {mode === 'register' && (
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                    />
                  )}
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 characters)"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E6D7C7] bg-white focus:outline-none focus:border-[#D49B2A]"
                  />

                  {error && (
                    <p className="text-xs text-[#B3261E] bg-[#FDF2F2] px-3 py-2 rounded-lg">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-[#2A180D] text-[#FFFBF5] text-sm font-semibold hover:bg-[#3B2314] disabled:opacity-50"
                  >
                    {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Bakery Account'}
                  </button>
                </form>

                {/* Instant Demo Access */}
                <div className="pt-4 border-t border-[#E6D7C7] space-y-2">
                  <p className="text-[11px] text-[#7A5C48] text-center">Quick Tasting Access</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('customer')}
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] bg-white text-xs font-medium text-[#3B2314] hover:border-[#D49B2A] flex items-center justify-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-[#D49B2A]" />
                      <span>Customer Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDemoLogin('admin')}
                      className="px-3 py-2 rounded-lg border border-[#E6D7C7] bg-white text-xs font-medium text-[#3B2314] hover:border-[#D49B2A] flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D49B2A]" />
                      <span>Admin Demo</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
