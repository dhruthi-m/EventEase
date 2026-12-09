import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, User, Mail, Phone, Lock, AlertCircle, ArrowRight, ShieldCheck, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'organizer'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedPassword = (formData.password || '').trim();
    const trimmedConfirm = (formData.confirmPassword || '').trim();

    if (!formData.name || !formData.email || !trimmedPassword) {
      setError('Please fill in all required fields.');
      return;
    }

    if (trimmedPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (trimmedPassword !== trimmedConfirm) {
      setError('Passwords do not match. Please verify using the show password eye icon.');
      return;
    }

    try {
      setLoading(true);
      const user = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: trimmedPassword,
        role: formData.role
      });

      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'vendor') navigate('/vendor/dashboard');
      else if (user.role === 'guest') navigate('/guest/dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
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
        <h2 className="text-2xl font-extrabold text-[#1E293B]">Create your account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Join EventEase to organize, vend, or attend world-class events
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
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Eleanor Vance"
                  required
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="eleanor@novaevents.com"
                  required
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 019-2831"
                  className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Role selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Registering As
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'organizer', label: 'Organizer' },
                  { id: 'vendor', label: 'Vendor' },
                  { id: 'guest', label: 'Guest' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: r.id })}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all ${
                      formData.role === r.id
                        ? 'border-[#4F7CAC] bg-[#4F7CAC] text-white shadow-sm'
                        : 'border-[#E2E8F0] bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password *
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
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

            {/* Confirm Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Confirm Password *
                </label>
                {formData.confirmPassword && (
                  <span className={`text-[11px] font-semibold flex items-center ${
                    formData.password.trim() === formData.confirmPassword.trim()
                      ? 'text-emerald-600'
                      : 'text-rose-500'
                  }`}>
                    {formData.password.trim() === formData.confirmPassword.trim() ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                        Passwords match
                      </>
                    ) : (
                      'Passwords do not match'
                    )}
                  </span>
                )}
              </div>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  required
                  className={`block w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                    formData.confirmPassword && formData.password.trim() !== formData.confirmPassword.trim()
                      ? 'border-rose-300 focus:ring-rose-400'
                      : formData.confirmPassword && formData.password.trim() === formData.confirmPassword.trim()
                      ? 'border-emerald-300 focus:ring-emerald-400'
                      : 'border-[#E2E8F0] focus:ring-[#4F7CAC]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] shadow-md shadow-[#4F7CAC]/25 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4F7CAC] transition-all disabled:opacity-60"
            >
              {loading ? (
                'Creating account...'
              ) : (
                <>
                  <span>Complete Registration</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#4F7CAC] hover:text-[#3E6591]">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

