import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck,
  CalendarClock,
  Users,
  CheckSquare,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  Sparkles,
  ChevronRight,
  Activity,
  Bell
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const OrganizerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const res = await api.get('/events/dashboard-stats');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading your dashboard analytics..." />;
  }

  const {
    totalEvents = 0,
    upcomingEvents = 0,
    completedEvents = 0,
    totalGuests = 0,
    pendingTasks = 0,
    upcomingCards = [],
    monthlyEvents = [],
    recentActivity = []
  } = stats || {};

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Welcome Banner & Quick Action Buttons */}
      <div className="rounded-3xl bg-gradient-to-r from-[#4F7CAC] via-[#3E6591] to-[#1E293B] p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Organizer Command Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name || 'Organizer'}!
          </h1>
          <p className="text-blue-100 text-sm max-w-xl">
            Here's what's happening with your upcoming schedules, venue reservations, and guest RSVPs today.
          </p>
        </div>

        {/* Quick Action CTA */}
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/events/create"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white text-[#1E293B] font-semibold text-xs sm:text-sm shadow-sm hover:bg-slate-100 transition-colors"
          >
            <PlusCircle className="w-4 h-4 mr-1.5 text-[#4F7CAC]" />
            <span>Create Event</span>
          </Link>
          <Link
            to="/schedule"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-md transition-colors"
          >
            <Clock className="w-4 h-4 mr-1.5" />
            <span>View Schedule</span>
          </Link>
        </div>
      </div>

      {/* 2. Key Dynamic Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Events"
          value={totalEvents}
          icon={Calendar}
          color="#4F7CAC"
          change="All time"
        />
        <StatCard
          title="Upcoming"
          value={upcomingEvents}
          icon={CalendarClock}
          color="#14B8A6"
          trend="up"
          change="Scheduled"
        />
        <StatCard
          title="Completed"
          value={completedEvents}
          icon={CalendarCheck}
          color="#A78BFA"
          change="Archived"
        />
        <StatCard
          title="Registered Guests"
          value={totalGuests}
          icon={Users}
          color="#4F7CAC"
          trend="up"
          change="Confirmed"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          icon={CheckSquare}
          color="#F59E0B"
          change="To resolve"
        />
      </div>

      {/* 3. Quick Action Bar */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 px-1">
          Quick Workspaces
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Create Event', path: '/events/create', color: 'hover:border-[#4F7CAC]' },
            { label: 'Manage Events', path: '/events', color: 'hover:border-[#4F7CAC]' },
            { label: 'Manage Guests', path: '/guests', color: 'hover:border-[#14B8A6]' },
            { label: 'Manage Vendors', path: '/vendors', color: 'hover:border-[#A78BFA]' },
            { label: 'View Schedule', path: '/schedule', color: 'hover:border-[#4F7CAC]' },
          ].map((action, i) => (
            <Link
              key={i}
              to={action.path}
              className={`p-3 rounded-xl border border-[#E2E8F0] ${action.color} bg-slate-50/50 hover:bg-white text-xs font-semibold text-[#1E293B] flex items-center justify-between transition-all group`}
            >
              <span>{action.label}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#4F7CAC] group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </div>

      {/* 4. Main Grid: Monthly Chart & Event Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Monthly Events Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Monthly Event Activity</h3>
              <p className="text-xs text-slate-500">Distribution of planned vs completed events</p>
            </div>
            <div className="flex items-center space-x-3 text-xs">
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4F7CAC] mr-1.5" /> Total
              </span>
              <span className="flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#14B8A6] mr-1.5" /> Completed
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyEvents} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="events_count" name="Total Events" fill="#4F7CAC" radius={[6, 6, 0, 0]} barSize={24} />
                <Bar dataKey="completed_count" name="Completed" fill="#14B8A6" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Recent Activity Log */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1E293B] flex items-center">
                <Activity className="w-4 h-4 text-[#4F7CAC] mr-2" />
                Recent System Activity
              </h3>
              <span className="text-xs text-slate-400">Real-time</span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {recentActivity.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No recent activities recorded.
                </div>
              ) : (
                recentActivity.map((act) => (
                  <div key={act.id} className="py-3 flex items-start space-x-3">
                    <div className="w-2 h-2 rounded-full bg-[#4F7CAC] mt-1.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1E293B] truncate">{act.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{act.message}</p>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            to="/events"
            className="pt-4 border-t border-[#E2E8F0] text-xs font-bold text-[#4F7CAC] hover:text-[#3E6591] flex items-center justify-center space-x-1"
          >
            <span>View All Events Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 5. Upcoming Events Showcase Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#1E293B]">Upcoming Events</h3>
            <p className="text-xs text-slate-500">Scheduled milestones requiring attention</p>
          </div>
          <Link
            to="/events"
            className="text-xs font-bold text-[#4F7CAC] hover:text-[#3E6591] flex items-center space-x-1"
          >
            <span>See all</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {upcomingCards.map((event) => (
            <div
              key={event.id}
              onClick={() => navigate(`/events/${event.id}`)}
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-slate-100">
                  <img
                    src={event.image_url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80'}
                    alt={event.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge variant={event.status}>{event.status}</Badge>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-semibold text-white">
                      {event.category}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h4 className="text-sm font-bold text-[#1E293B] group-hover:text-[#4F7CAC] transition-colors line-clamp-1">
                    {event.name}
                  </h4>

                  <div className="space-y-1 text-xs text-slate-500">
                    <div className="flex items-center space-x-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(event.event_date).toLocaleDateString()} • {event.start_time.slice(0, 5)}</span>
                    </div>
                    {event.venue_name && (
                      <div className="flex items-center space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="truncate">{event.venue_name}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 bg-slate-50/70 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-slate-600">
                <span className="flex items-center">
                  <Users className="w-3.5 h-3.5 text-slate-400 mr-1" />
                  {event.guest_count} guests
                </span>
                <span className="text-[#4F7CAC] font-semibold flex items-center group-hover:translate-x-0.5 transition-transform">
                  Details <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

