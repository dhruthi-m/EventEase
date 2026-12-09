import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Ticket,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const GuestDashboard = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [publicEvents, setPublicEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchGuestData = async () => {
    try {
      setLoading(true);
      const [rRes, eRes] = await Promise.all([
        api.get('/guests/my-registrations'),
        api.get('/events?status=Upcoming')
      ]);
      if (rRes.data.success) setRegistrations(rRes.data.data || []);
      if (eRes.data.success) setPublicEvents(rRes.data.data ? eRes.data.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuestData();
  }, []);

  const handleRegisterEvent = async (eventId) => {
    try {
      await api.post('/guests/register-self', { event_id: eventId });
      alert('Registration successful! You are added to the attendee list.');
      fetchGuestData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register for event');
    }
  };

  const handleCancelRegistration = async (registrationId) => {
    if (!confirm('Are you sure you want to cancel your event registration?')) return;
    try {
      await api.delete(`/guests/registration/${registrationId}`);
      fetchGuestData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel registration');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading your guest passes..." />;
  }

  // Filter out events the guest is already registered for
  const registeredEventIds = registrations.map((r) => r.event_id);
  const discoverEvents = publicEvents.filter((ev) => !registeredEventIds.includes(ev.id));

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-teal-600 via-teal-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
            <Ticket className="w-3.5 h-3.5 text-teal-200" />
            <span>Guest Attendee Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Hello, {user?.name}!
          </h1>
          <p className="text-teal-100 text-xs sm:text-sm max-w-xl">
            Access your event tickets, view scheduled venues, and RSVP for upcoming gatherings.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 text-center">
          <span className="text-[11px] font-medium text-teal-200">Registered Passes</span>
          <p className="text-2xl font-extrabold">{registrations.length}</p>
        </div>
      </div>

      {/* 1. My Registered Events */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#1E293B]">My Confirmed Passes & RSVPs</h3>
          <p className="text-xs text-slate-500">Events you are registered to attend.</p>
        </div>

        {registrations.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center text-slate-500 text-xs">
            You haven't registered for any events yet. Check out available events below to RSVP!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {registrations.map((reg) => (
              <div
                key={reg.registration_id}
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
                    <img
                      src={reg.image_url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80'}
                      alt={reg.event_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge variant={reg.attendance_status}>{reg.attendance_status}</Badge>
                    </div>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F7CAC]">
                      {reg.category}
                    </span>
                    <h4 className="text-base font-bold text-[#1E293B] line-clamp-1">{reg.event_name}</h4>

                    <div className="space-y-1 text-xs text-slate-500 pt-1">
                      <p className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                        {new Date(reg.event_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} • {reg.start_time.slice(0, 5)}
                      </p>
                      {reg.venue_name && (
                        <p className="flex items-center">
                          <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                          {reg.venue_name} ({reg.venue_location})
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    RSVP Confirmed
                  </span>
                  <button
                    onClick={() => handleCancelRegistration(reg.registration_id)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Cancel Registration
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Browse & Register for More Events */}
      <div className="space-y-4 pt-6">
        <div>
          <h3 className="text-lg font-bold text-[#1E293B]">Discover Upcoming Events</h3>
          <p className="text-xs text-slate-500">Browse sessions and reserve your guest seat in one click.</p>
        </div>

        {discoverEvents.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center text-slate-400 text-xs">
            No additional upcoming events available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {discoverEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F7CAC]">
                    {event.category}
                  </span>
                  <h4 className="text-base font-bold text-[#1E293B]">{event.name}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{event.description}</p>
                  <p className="text-xs text-slate-600 pt-1 flex items-center">
                    <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {event.event_date} • {event.start_time.slice(0, 5)}
                  </p>
                  {event.venue_name && (
                    <p className="text-xs text-slate-500 flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {event.venue_name}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => handleRegisterEvent(event.id)}
                  className="w-full py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center space-x-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Register Free Attendee Pass</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

