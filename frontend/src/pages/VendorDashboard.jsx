import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  MapPin,
  DollarSign,
  User,
  Phone,
  Mail
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VendorDashboard = () => {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVendorBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/vendors/my-bookings');
      if (res.data.success) {
        setVendor(res.data.vendor);
        setBookings(res.data.bookings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorBookings();
  }, []);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await api.put(`/vendors/booking/${bookingId}`, { booking_status: newStatus });
      fetchVendorBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading vendor dashboard..." />;
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-600 via-amber-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Vendor Partner Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {vendor?.name || user?.name}!
          </h1>
          <p className="text-amber-100 text-xs sm:text-sm max-w-xl">
            Review event assignments, accept or decline service inquiries, and track booked agreements.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/20 text-center">
          <span className="text-[11px] font-medium text-amber-200">Active Bookings</span>
          <p className="text-2xl font-extrabold">{bookings.length}</p>
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-bold text-[#1E293B]">Assigned Event Bookings</h3>
          <p className="text-xs text-slate-500">Respond to organizer booking requests and manage fulfillment.</p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-slate-500">
            No booking requests assigned to your vendor profile at this time.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F7CAC]">
                        {booking.category}
                      </span>
                      <h4 className="text-base font-bold text-[#1E293B] mt-0.5">{booking.event_name}</h4>
                    </div>
                    <Badge variant={booking.booking_status}>{booking.booking_status}</Badge>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                    <p className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-2 text-slate-400" />
                      {new Date(booking.event_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} • {booking.start_time.slice(0, 5)} - {booking.end_time.slice(0, 5)}
                    </p>
                    {booking.venue_name && (
                      <p className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400" />
                        {booking.venue_name} ({booking.venue_location})
                      </p>
                    )}
                    <p className="flex items-center">
                      <User className="w-3.5 h-3.5 mr-2 text-slate-400" />
                      Organizer: {booking.organizer_name} ({booking.organizer_email})
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-[#E2E8F0] text-xs">
                    <span className="font-semibold text-slate-700">Requested Service Scope:</span>
                    <p className="text-slate-600 mt-0.5 leading-relaxed italic">
                      "{booking.service_notes || 'Standard service requested.'}"
                    </p>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="text-slate-400">Agreed Compensation:</span>
                    <span className="text-base font-bold text-teal-600">
                      ${parseFloat(booking.booking_cost).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Update Status:</span>
                  <div className="flex items-center space-x-2">
                    {booking.booking_status === 'Pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'Confirmed')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-colors flex items-center"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                          Accept Request
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(booking.id, 'Cancelled')}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition-colors flex items-center"
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Decline
                        </button>
                      </>
                    )}

                    {booking.booking_status === 'Confirmed' && (
                      <button
                        onClick={() => handleUpdateStatus(booking.id, 'Completed')}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
                      >
                        Mark as Completed
                      </button>
                    )}

                    {booking.booking_status === 'Completed' && (
                      <span className="text-xs font-semibold text-emerald-600 flex items-center">
                        <CheckCircle2 className="w-4 h-4 mr-1" /> Booking Fulfilled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

