import React, { useState } from 'react';
import { motion } from 'motion/react';
import { authService } from '../services/firebase';
import { User } from '../types';
import { ShoppingBag, Lock, Mail, User as UserIcon, AlertCircle } from 'lucide-react';

interface AuthViewProps {
  onAuthSuccess: (user: User) => void;
}

export default function AuthView({ onAuthSuccess }: AuthViewProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'customer' | 'admin'>('customer');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const user = await authService.login(email, password);
        onAuthSuccess(user);
      } else {
        if (!displayName.trim()) {
          throw new Error("Name is required");
        }
        const user = await authService.register(email, password, displayName, role);
        onAuthSuccess(user);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (type: 'customer' | 'admin') => {
    setError(null);
    setLoading(true);
    const targetEmail = type === 'admin' ? 'admin@amazon.com' : 'user@gmail.com';
    const targetPass = '1234'; // Default seeded pass
    
    try {
      const user = await authService.login(targetEmail, targetPass);
      onAuthSuccess(user);
    } catch (err: any) {
      setError(err.message || "Quick login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#EAEDED] py-12 px-4 sm:px-6 lg:px-8">
      {/* Amazon Logo */}
      <div className="flex flex-col items-center justify-center">
        <div className="flex items-center gap-2 text-2xl font-black text-[#131921] tracking-tight">
          <ShoppingBag className="h-8 w-8 text-[#FF9900]" />
          <span>amazon<span className="text-[#FF9900]">.</span>in</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">AI Studio Sandbox Deployment</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white px-6 py-8 shadow-sm border border-gray-200 rounded-lg">
          <h2 className="text-2xl font-medium text-gray-900 mb-6">
            {isLogin ? 'Sign in' : 'Create account'}
          </h2>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 border border-red-200 flex gap-2 items-start text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-gray-700">Your name</label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="First and last name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-md border border-gray-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700">Email ID</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md border border-gray-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700">Password</label>
              <div className="relative mt-1">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border border-gray-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Account Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`border rounded-md py-1.5 text-xs font-semibold transition-all ${
                      role === 'customer'
                        ? 'bg-blue-50 text-blue-600 border-blue-400'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Customer Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`border rounded-md py-1.5 text-xs font-semibold transition-all ${
                      role === 'admin'
                        ? 'bg-amber-50 text-amber-700 border-[#FF9900]'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Administrator
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-[#F0C14B] hover:bg-[#E2B23B] border border-[#A88734] py-1.5 text-sm font-medium text-[#111111] transition-colors shadow-xs active:bg-[#D5A32E]"
            >
              {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Create your Amazon Account'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2 text-gray-500">New to Amazon?</span>
            </div>
          </div>

          <button
            onClick={() => setIsLogin(!isLogin)}
            className="w-full rounded-md border border-gray-300 hover:bg-gray-50 bg-white py-1.5 text-xs font-medium text-gray-700 transition-colors shadow-xs"
          >
            {isLogin ? 'Create your Amazon Account' : 'Sign in to existing account'}
          </button>

          {/* Quick Login Test shortcuts */}
          <div className="mt-8 border-t border-gray-100 pt-4">
            <p className="text-[10px] text-gray-500 text-center font-bold uppercase tracking-wider mb-2">Test Accounts Sandbox</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleQuickLogin('customer')}
                className="rounded border border-dashed border-blue-300 hover:bg-blue-50 p-2 text-left transition-colors"
              >
                <p className="text-xs font-bold text-blue-700">Quick Customer</p>
                <p className="text-[10px] text-gray-400">user@gmail.com / 1234</p>
              </button>
              <button
                onClick={() => handleQuickLogin('admin')}
                className="rounded border border-dashed border-amber-300 hover:bg-amber-50 p-2 text-left transition-colors"
              >
                <p className="text-xs font-bold text-amber-700">Quick Administrator</p>
                <p className="text-[10px] text-gray-400">admin@amazon.com / 1234</p>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-gray-500 space-y-1">
          <p>By continuing, you agree to Amazon's Conditions of Use and Privacy Notice.</p>
          <p className="text-[10px] text-gray-400">© 1996-2026, Amazon.com, Inc. or its affiliates</p>
        </div>
      </div>
    </div>
  );
}
