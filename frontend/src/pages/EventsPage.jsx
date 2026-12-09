import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  MapPin,
  Clock,
  Users,
  DollarSign,
  MoreVertical,
  Trash2,
  Edit,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ConfirmationModal } from '../components/ConfirmationModal';

export const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('event_date');
  const [order, setOrder] = useState('ASC');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();
  const navigate = useNavigate();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await api.get('/events', {
        params: { search, category, status, sortBy, order }
      });
      if (res.data.success) {
        setEvents(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [search, category, status, sortBy, order]);

  const handleDeleteClick = (event, e) => {
    e.stopPropagation();
    setEventToDelete(event);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    try {
      setDeleteLoading(true);
      await api.delete(`/events/${eventToDelete.id}`);
      setEvents((prev) => prev.filter((ev) => ev.id !== eventToDelete.id));
      setDeleteModalOpen(false);
      setEventToDelete(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  };

  const categories = [
    'All',
    'College Events',
    'Birthday Parties',
    'Weddings',
    'Corporate Events',
    'Conferences',
    'Cultural Events',
    'Other'
  ];

  const statuses = ['All', 'Planning', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Events Management</h1>
          <p className="text-xs text-slate-500">
            Browse, plan, schedule, and organize all events in the system.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <Link
            to="/events/create"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create New Event</span>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title or keywords..."
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          />
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
            ))}
          </select>

          {/* Sorting */}
          <select
            value={`${sortBy}-${order}`}
            onChange={(e) => {
              const [sb, ord] = e.target.value.split('-');
              setSortBy(sb);
              setOrder(ord);
            }}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            <option value="event_date-ASC">Date: Soonest first</option>
            <option value="event_date-DESC">Date: Latest first</option>
            <option value="budget-DESC">Budget: High to Low</option>
            <option value="name-ASC">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <LoadingSpinner text="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="We couldn't find any events matching your selected filters."
          actionLabel={(isOrganizer || isAdmin) ? 'Create Your First Event' : undefined}
          onAction={(isOrganizer || isAdmin) ? () => navigate('/events/create') : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              onClick={() => navigate(`/events/${event.id}`)}
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div>
                {/* Event Image Banner */}
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={event.image_url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80'}
                    alt={event.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3 flex items-center space-x-2">
                    <Badge variant={event.status}>{event.status}</Badge>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-semibold text-white">
                      {event.category}
                    </span>
                  </div>
                </div>

                {/* Event Info */}
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1E293B] group-hover:text-[#4F7CAC] transition-colors line-clamp-1">
                      {event.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {event.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0] text-xs text-slate-600">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(event.event_date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} • {event.start_time.slice(0, 5)} - {event.end_time.slice(0, 5)}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{event.venue_name || 'No venue assigned'}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="flex items-center text-slate-500">
                        <Users className="w-3.5 h-3.5 text-slate-400 mr-1" />
                        {event.guest_count} / {event.expected_guests} guests
                      </span>
                      <span className="flex items-center font-bold text-[#1E293B]">
                        <DollarSign className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                        ${parseFloat(event.budget).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3 bg-slate-50/70 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">
                  By {event.organizer_name}
                </span>

                <div className="flex items-center space-x-2">
                  {(isOrganizer || isAdmin) && (
                    <button
                      onClick={(e) => handleDeleteClick(event, e)}
                      title="Delete event"
                      className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-200/60 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="text-[#4F7CAC] font-semibold flex items-center group-hover:translate-x-0.5 transition-transform">
                    View <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Event"
        message={`Are you sure you want to delete "${eventToDelete?.name}"? All associated schedules, guests, and expenses will also be deleted.`}
        confirmText="Yes, Delete Event"
        isLoading={deleteLoading}
      />
    </div>
  );
};

