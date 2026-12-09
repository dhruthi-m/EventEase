import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  Calendar,
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  MapPin,
  Users2,
  UserCheck,
  UtensilsCrossed,
  Clock,
  CheckSquare,
  DollarSign,
  Shield,
  Briefcase,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationBell } from '../components/NotificationBell';
import { Badge } from '../components/Badge';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const { user, logout, isAdmin, isOrganizer, isVendor, isGuest } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Navigation items based on role
  const getNavItems = () => {
    if (isGuest) {
      return [
        { label: 'Guest Hub', path: '/guest/dashboard', icon: LayoutDashboard },
        { label: 'Browse Events', path: '/events', icon: CalendarDays },
      ];
    }

    if (isVendor) {
      return [
        { label: 'Vendor Portal', path: '/vendor/dashboard', icon: Briefcase },
        { label: 'Venues Directory', path: '/venues', icon: MapPin },
      ];
    }

    // Organizer or Admin
    const items = [
      { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Manage Events', path: '/events', icon: CalendarDays },
      { label: 'Create Event', path: '/events/create', icon: PlusCircle },
      { label: 'Venues', path: '/venues', icon: MapPin },
      { label: 'Vendors', path: '/vendors', icon: Users2 },
      { label: 'Guests', path: '/guests', icon: UserCheck },
      { label: 'Catering', path: '/catering', icon: UtensilsCrossed },
      { label: 'Schedule', path: '/schedule', icon: Clock },
      { label: 'Tasks', path: '/tasks', icon: CheckSquare },
      { label: 'Budget', path: '/budget', icon: DollarSign },
    ];

    if (isAdmin) {
      items.push({ label: 'Admin Console', path: '/admin', icon: Shield });
    }

    return items;
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-[#E2E8F0] transform transition-transform duration-200 ease-in-out md:static md:translate-x-0 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-[#E2E8F0]">
          <Link to="/" className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4F7CAC] to-[#A78BFA] flex items-center justify-center text-white shadow-sm">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#1E293B]">
              Event<span className="text-[#4F7CAC]">Ease</span>
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {user?.role ? `${user.role} workspace` : 'Workspace'}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[#4F7CAC] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#1E293B] hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* User Mini Profile in sidebar footer */}
        <div className="p-4 border-t border-[#E2E8F0] bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#4F7CAC]/15 text-[#4F7CAC] font-bold flex items-center justify-center text-sm flex-shrink-0">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1E293B] truncate">{user?.name || 'User'}</p>
                <Badge variant={user?.role} className="mt-0.5 text-[10px] px-1.5 py-0">
                  {user?.role}
                </Badge>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-200/60 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:text-[#1E293B] rounded-xl hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center space-x-2 text-xs text-slate-400">
              <Link to="/" className="hover:text-slate-600">Home</Link>
              <span>/</span>
              <span className="text-slate-700 font-medium capitalize">
                {location.pathname.split('/')[1] || 'Dashboard'}
              </span>
            </div>
          </div>

          {/* Right Header items */}
          <div className="flex items-center space-x-4">
            {/* Quick Create Event shortcut for organizers */}
            {(isOrganizer || isAdmin) && location.pathname !== '/events/create' && (
              <Link
                to="/events/create"
                className="hidden sm:inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl shadow-sm transition-colors"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                New Event
              </Link>
            )}

            {/* Notification Bell */}
            <NotificationBell />

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#4F7CAC] to-[#A78BFA] text-white flex items-center justify-center text-xs font-bold shadow-sm">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-[#1E293B]">
                  {user?.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white shadow-xl border border-[#E2E8F0] py-1.5 z-50 text-xs"
                  onClick={() => setProfileDropdownOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-[#E2E8F0]">
                    <p className="font-bold text-[#1E293B] truncate">{user?.name}</p>
                    <p className="text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 px-4 py-2 text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    <span>My Profile</span>
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-rose-600 hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

