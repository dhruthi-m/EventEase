import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Mail, Lock, AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email address and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login(email, password);
      // Redirect based on role
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'vendor') navigate('/vendor/dashboard');
      else if (user.role === 'guest') navigate('/guest/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoAccount = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center space-x-2.5 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#4F7CAC] to-[#A78BFA] flex items-center justify-center text-white shadow-sm">
            <Calendar className="w-5 h-5" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-[#1E293B]">
            Event<span className="text-[#4F7CAC]">Ease</span>
          </span>
        </Link>
        <h2 className="text-2xl font-extrabold text-[#1E293B]">Welcome back</h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to access your event workspace
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 sm:rounded-3xl sm:px-10 border border-[#E2E8F0]">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC] focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center space-x-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#4F7CAC] focus:ring-[#4F7CAC]"
                />
                <span>Remember me</span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => {
                  e.preventDefault();
                  alert('For demo purposes, you can use any of the preset role accounts below or create a new account.');
                }}
                className="font-medium text-[#4F7CAC] hover:text-[#3E6591]"
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] shadow-md shadow-[#4F7CAC]/25 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4F7CAC] transition-all disabled:opacity-60"
            >
              {loading ? (
                'Signing in...'
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </>
              )}
            </button>
          </form>

          {/* Preset Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 text-center">
              Quick One-Click Demo Logins
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDemoAccount('organizer@eventease.com', 'organizer123')}
                className="p-2 text-left bg-slate-50 hover:bg-blue-50/70 border border-[#E2E8F0] hover:border-blue-200 rounded-xl transition-all"
              >
                <div className="font-bold text-[#1E293B]">Organizer</div>
                <div className="text-[10px] text-slate-500">Full Dashboard</div>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('admin@eventease.com', 'admin123')}
                className="p-2 text-left bg-slate-50 hover:bg-purple-50/70 border border-[#E2E8F0] hover:border-purple-200 rounded-xl transition-all"
              >
                <div className="font-bold text-[#1E293B]">Admin</div>
                <div className="text-[10px] text-slate-500">System Control</div>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('vendor@eventease.com', 'vendor123')}
                className="p-2 text-left bg-slate-50 hover:bg-amber-50/70 border border-[#E2E8F0] hover:border-amber-200 rounded-xl transition-all"
              >
                <div className="font-bold text-[#1E293B]">Vendor</div>
                <div className="text-[10px] text-slate-500">Bookings & Services</div>
              </button>
              <button
                type="button"
                onClick={() => setDemoAccount('guest@eventease.com', 'guest123')}
                className="p-2 text-left bg-slate-50 hover:bg-teal-50/70 border border-[#E2E8F0] hover:border-teal-200 rounded-xl transition-all"
              >
                <div className="font-bold text-[#1E293B]">Guest</div>
                <div className="text-[10px] text-slate-500">RSVP & Tickets</div>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-600">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-[#4F7CAC] hover:text-[#3E6591]">
              Register now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

