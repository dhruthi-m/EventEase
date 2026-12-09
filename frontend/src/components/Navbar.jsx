import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Menu, X, ArrowRight, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (!user) return '/dashboard';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'vendor') return '/vendor/dashboard';
    if (user.role === 'guest') return '/guest/dashboard';
    return '/dashboard';
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#4F7CAC] to-[#A78BFA] flex items-center justify-center text-white shadow-sm">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#1E293B]">
              Event<span className="text-[#4F7CAC]">Ease</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-[#4F7CAC] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-[#4F7CAC] transition-colors">
              How It Works
            </a>
            <a href="#testimonials" className="text-sm font-medium text-slate-600 hover:text-[#4F7CAC] transition-colors">
              Testimonials
            </a>
            <a href="#contact" className="text-sm font-medium text-slate-600 hover:text-[#4F7CAC] transition-colors">
              Contact
            </a>
          </div>

          {/* Desktop CTA / Auth buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate(getDashboardPath())}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl shadow-sm transition-all duration-150"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </button>
                <button
                  onClick={logout}
                  title="Logout"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-[#4F7CAC] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl shadow-sm transition-all duration-150"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-[#1E293B] hover:bg-slate-100 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isOpen && (
        <div className="md:hidden border-b border-[#E2E8F0] bg-white px-4 pt-2 pb-6 space-y-3">
          <a
            href="#features"
            onClick={() => setIsOpen(false)}
            className="block text-sm font-medium text-slate-600 py-2 hover:text-[#4F7CAC]"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={() => setIsOpen(false)}
            className="block text-sm font-medium text-slate-600 py-2 hover:text-[#4F7CAC]"
          >
            How It Works
          </a>
          <a
            href="#testimonials"
            onClick={() => setIsOpen(false)}
            className="block text-sm font-medium text-slate-600 py-2 hover:text-[#4F7CAC]"
          >
            Testimonials
          </a>
          <a
            href="#contact"
            onClick={() => setIsOpen(false)}
            className="block text-sm font-medium text-slate-600 py-2 hover:text-[#4F7CAC]"
          >
            Contact
          </a>
          <div className="pt-3 border-t border-[#E2E8F0] flex flex-col space-y-2">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    navigate(getDashboardPath());
                  }}
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#4F7CAC] rounded-xl"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    logout();
                  }}
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-xl"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-[#4F7CAC] rounded-xl"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

