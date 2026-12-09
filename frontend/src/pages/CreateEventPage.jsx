import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Image,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import api from '../services/api';

export const CreateEventPage = () => {
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [loadingVenues, setLoadingVenues] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [conflictWarning, setConflictWarning] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Corporate Events',
    event_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '17:00',
    venue_id: '',
    expected_guests: 100,
    budget: 5000,
    image_url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    status: 'Planning'
  });

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        setLoadingVenues(true);
        const res = await api.get('/venues');
        if (res.data.success) {
          setVenues(res.data.data || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingVenues(false);
      }
    };
    fetchVenues();
  }, []);

  // Check venue conflict on change
  useEffect(() => {
    const checkVenueConflict = async () => {
      if (!formData.venue_id || !formData.event_date || !formData.start_time || !formData.end_time) {
        setConflictWarning('');
        return;
      }
      try {
        const res = await api.get('/venues/check-availability', {
          params: {
            venue_id: formData.venue_id,
            event_date: formData.event_date,
            start_time: formData.start_time,
            end_time: formData.end_time
          }
        });
        if (!res.data.available) {
          setConflictWarning(`Notice: Venue conflict detected! This venue is booked for another event at this time.`);
        } else {
          setConflictWarning('');
        }
      } catch (err) {
        console.error(err);
      }
    };

    checkVenueConflict();
  }, [formData.venue_id, formData.event_date, formData.start_time, formData.end_time]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.event_date || !formData.start_time || !formData.end_time) {
      setError('Please provide event title, date, start time, and end time.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.post('/events', {
        ...formData,
        expected_guests: parseInt(formData.expected_guests, 10) || 0,
        budget: parseFloat(formData.budget) || 0,
        venue_id: formData.venue_id ? parseInt(formData.venue_id, 10) : null
      });

      if (res.data.success) {
        navigate(`/events/${res.data.eventId}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = [
    'College Events',
    'Birthday Parties',
    'Weddings',
    'Corporate Events',
    'Conferences',
    'Cultural Events',
    'Other'
  ];

  const statuses = ['Planning', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Back button */}
      <button
        onClick={() => navigate('/events')}
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-[#4F7CAC] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Events Directory
      </button>

      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl shadow-slate-200/50 p-6 sm:p-10">
        <div className="flex items-center space-x-3 mb-6 pb-6 border-b border-[#E2E8F0]">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#4F7CAC] flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E293B]">Create New Event</h1>
            <p className="text-xs text-slate-500">
              Set up details, schedule date & time, allocate budget, and reserve your venue.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {conflictWarning && (
          <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{conflictWarning}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Row 1: Name and Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Title *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Annual Tech Innovators Summit 2026"
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Event Description & Purpose
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              placeholder="Provide a detailed overview of the program, expectations, and schedule highlights..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
            />
          </div>

          {/* Row 2: Date and Times */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Event Date *
              </label>
              <div className="relative">
                <input
                  type="date"
                  name="event_date"
                  value={formData.event_date}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Start Time *
              </label>
              <input
                type="time"
                name="start_time"
                value={formData.start_time}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                End Time *
              </label>
              <input
                type="time"
                name="end_time"
                value={formData.end_time}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              />
            </div>
          </div>

          {/* Row 3: Venue Selection with live capacity/cost */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Assigned Venue
            </label>
            <select
              name="venue_id"
              value={formData.venue_id}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
            >
              <option value="">-- No venue assigned yet (TBD) --</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.location}) — Capacity: {v.capacity} guests | ${parseFloat(v.rental_cost).toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          {/* Row 4: Guests & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Expected Headcount
              </label>
              <input
                type="number"
                name="expected_guests"
                value={formData.expected_guests}
                onChange={handleChange}
                min="0"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Allocated Budget ($ USD)
              </label>
              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Initial Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 5: Image URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Event Cover Image URL
            </label>
            <input
              type="url"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/events')}
              className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-md shadow-[#4F7CAC]/25 transition-all disabled:opacity-60"
            >
              {submitting ? 'Creating Event...' : 'Save & Publish Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

