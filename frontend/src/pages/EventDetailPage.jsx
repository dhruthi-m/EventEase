import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  Utensils,
  CheckSquare,
  Users2,
  Trash2,
  Edit,
  ArrowLeft,
  Plus,
  AlertCircle,
  CheckCircle2,
  Share2
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isOrganizer, isAdmin } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Edit event modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({});
  const [venues, setVenues] = useState([]);
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Tab sub-records
  const [schedules, setSchedules] = useState([]);
  const [guests, setGuests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Add sub-record modals
  const [addScheduleOpen, setAddScheduleOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    activity_title: '',
    description: '',
    schedule_date: '',
    start_time: '10:00',
    end_time: '11:00',
    location_or_stage: 'Main Stage'
  });

  const [addGuestOpen, setAddGuestOpen] = useState(false);
  const [newGuest, setNewGuest] = useState({
    name: '',
    email: '',
    phone: '',
    invitation_status: 'Invited',
    attendance_status: 'Invited'
  });

  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assigned_person: '',
    due_date: '',
    priority: 'Medium',
    status: 'Pending'
  });

  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    category: 'Venue',
    title: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/events/${id}`);
      if (res.data.success) {
        setEvent(res.data.data);
        setEditFormData(res.data.data);
        setNewSchedule((prev) => ({ ...prev, schedule_date: res.data.data.event_date }));
        setNewTask((prev) => ({ ...prev, due_date: res.data.data.event_date }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubRecords = async () => {
    try {
      const [sRes, gRes, tRes, eRes] = await Promise.all([
        api.get(`/schedules?event_id=${id}`),
        api.get(`/guests?event_id=${id}`),
        api.get(`/tasks?event_id=${id}`),
        api.get(`/expenses?event_id=${id}`)
      ]);
      if (sRes.data.success) setSchedules(sRes.data.data || []);
      if (gRes.data.success) setGuests(gRes.data.data || []);
      if (tRes.data.success) setTasks(tRes.data.data || []);
      if (eRes.data.success) setExpenses(eRes.data.data || []);
    } catch (err) {
      console.error('Error fetching sub records:', err);
    }
  };

  useEffect(() => {
    fetchEventDetails();
    fetchSubRecords();
    // Pre-fetch venues for edit modal
    api.get('/venues').then((res) => {
      if (res.data.success) setVenues(res.data.data || []);
    });
  }, [id]);

  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    setEditError('');
    try {
      setEditLoading(true);
      await api.put(`/events/${id}`, editFormData);
      setEditModalOpen(false);
      fetchEventDetails();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update event.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    try {
      setDeleteLoading(true);
      await api.delete(`/events/${id}`);
      navigate('/events');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Add Schedule
  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/schedules', { ...newSchedule, event_id: id });
      setAddScheduleOpen(false);
      fetchSubRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding schedule');
    }
  };

  // Add Guest
  const handleAddGuest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/guests', { ...newGuest, event_id: id });
      setAddGuestOpen(false);
      fetchSubRecords();
      fetchEventDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding guest');
    }
  };

  // Add Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { ...newTask, event_id: id });
      setAddTaskOpen(false);
      fetchSubRecords();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding task');
    }
  };

  // Add Expense
  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await api.post('/expenses', { ...newExpense, event_id: id });
      setAddExpenseOpen(false);
      fetchSubRecords();
      fetchEventDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Error recording expense');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading event workspace..." />;
  }

  if (!event) {
    return (
      <div className="text-center py-16">
        <h3 className="text-lg font-bold text-[#1E293B]">Event not found</h3>
        <Link to="/events" className="mt-4 inline-block text-sm text-[#4F7CAC] font-semibold">
          Return to Events Directory
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Calendar },
    { id: 'schedule', label: `Schedule (${schedules.length})`, icon: Clock },
    { id: 'guests', label: `Guests (${guests.length})`, icon: Users },
    { id: 'vendors', label: `Vendors (${event.vendors?.length || 0})`, icon: Users2 },
    { id: 'catering', label: `Catering (${event.catering?.length || 0})`, icon: Utensils },
    { id: 'tasks', label: `Tasks (${tasks.length})`, icon: CheckSquare },
    { id: 'budget', label: `Budget & Expenses`, icon: DollarSign },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Back and Actions bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/events')}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-[#4F7CAC] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Events
        </button>

        {(isOrganizer || isAdmin) && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-sm"
            >
              <Edit className="w-3.5 h-3.5 mr-1 text-[#4F7CAC]" />
              <span>Edit Event</span>
            </button>
            <button
              onClick={() => setDeleteModalOpen(true)}
              className="inline-flex items-center px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] overflow-hidden shadow-sm">
        <div className="relative h-56 sm:h-72 w-full bg-slate-100">
          <img
            src={event.image_url || 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80'}
            alt={event.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent" />

          {/* Floating Badges */}
          <div className="absolute top-4 right-4 flex items-center space-x-2">
            <Badge variant={event.status} className="bg-white/90 backdrop-blur-md">
              {event.status}
            </Badge>
          </div>

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="inline-block px-3 py-1 rounded-lg bg-white/20 backdrop-blur-md text-xs font-semibold">
              {event.category}
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight drop-shadow-sm">
              {event.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200">
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1 text-teal-400" />
                {new Date(event.event_date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • {event.start_time.slice(0, 5)} to {event.end_time.slice(0, 5)}
              </span>
              {event.venue_name && (
                <span className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1 text-teal-400" />
                  {event.venue_name} ({event.venue_location})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0] bg-slate-50/70 border-t border-[#E2E8F0] text-center p-4">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Expected Guests</p>
            <p className="text-lg font-bold text-[#1E293B] mt-0.5">{event.guestStats?.total_guests || 0} / {event.expected_guests}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Budget</p>
            <p className="text-lg font-bold text-[#1E293B] mt-0.5">${parseFloat(event.budget).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Spent</p>
            <p className="text-lg font-bold text-rose-600 mt-0.5">${parseFloat(event.totalSpent || 0).toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Remaining Budget</p>
            <p className="text-lg font-bold text-emerald-600 mt-0.5">${parseFloat(event.remainingBudget || 0).toLocaleString()}</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-t border-[#E2E8F0] px-4 flex space-x-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3.5 px-4 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-[#4F7CAC] text-[#4F7CAC]'
                    : 'border-transparent text-slate-500 hover:text-[#1E293B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-[#1E293B]">Event Overview & Details</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {event.description || 'No detailed description written yet.'}
              </p>
            </div>

            {/* Venue Details Card */}
            {event.venue_name && (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#1E293B]">Assigned Venue</h3>
                  <Link to="/venues" className="text-xs text-[#4F7CAC] font-semibold">
                    View in Directory
                  </Link>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-[#1E293B]">{event.venue_name}</h4>
                    <p className="text-xs text-slate-500">{event.venue_address || event.venue_location}</p>
                    <p className="text-xs text-slate-500 mt-1">Capacity: {event.venue_capacity} attendees</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Rental Cost</span>
                    <p className="text-base font-bold text-[#1E293B]">${parseFloat(event.venue_rental_cost || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Col: Organizer Info */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-[#1E293B]">Organizer Contact</h3>
              <div className="space-y-2 text-xs text-slate-600">
                <p><span className="font-semibold text-slate-700">Lead Planner:</span> {event.organizer_name}</p>
                <p><span className="font-semibold text-slate-700">Email:</span> {event.organizer_email}</p>
                {event.organizer_phone && (
                  <p><span className="font-semibold text-slate-700">Phone:</span> {event.organizer_phone}</p>
                )}
              </div>
            </div>

            {/* Attendance breakdown summary */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-[#1E293B]">RSVP Status</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-[#E2E8F0]">
                  <span className="text-emerald-700">Attending</span>
                  <span className="font-bold">{event.guestStats?.attending_count || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#E2E8F0]">
                  <span className="text-teal-700">Registered</span>
                  <span className="font-bold">{event.guestStats?.registered_count || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-[#E2E8F0]">
                  <span className="text-blue-700">Invited (Pending)</span>
                  <span className="font-bold">{event.guestStats?.invited_count || 0}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-rose-700">Not Attending</span>
                  <span className="font-bold">{event.guestStats?.not_attending_count || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Schedule */}
      {activeTab === 'schedule' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Event Schedule & Timeline</h3>
              <p className="text-xs text-slate-500">Coordinate sequential stages, keynotes and breaks</p>
            </div>
            {(isOrganizer || isAdmin) && (
              <button
                onClick={() => setAddScheduleOpen(true)}
                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Schedule Item
              </button>
            )}
          </div>

          {schedules.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No schedule items added yet.</p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {schedules.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#4F7CAC] font-bold text-xs">
                        {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {item.location_or_stage}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#1E293B]">{item.activity_title}</h4>
                    {item.description && (
                      <p className="text-xs text-slate-500">{item.description}</p>
                    )}
                  </div>
                  {(isOrganizer || isAdmin) && (
                    <button
                      onClick={async () => {
                        if (confirm(`Remove activity "${item.activity_title}"?`)) {
                          await api.delete(`/schedules/${item.id}`);
                          fetchSubRecords();
                        }
                      }}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 self-start sm:self-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Guests */}
      {activeTab === 'guests' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Guest List & Invitations</h3>
              <p className="text-xs text-slate-500">Track registrations and confirm attendances</p>
            </div>
            {(isOrganizer || isAdmin) && (
              <button
                onClick={() => setAddGuestOpen(true)}
                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Guest
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Name</th>
                  <th className="py-2.5 px-3 font-semibold">Email</th>
                  <th className="py-2.5 px-3 font-semibold">Phone</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {guests.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-bold text-[#1E293B]">{g.name}</td>
                    <td className="py-3 px-3 text-slate-600">{g.email}</td>
                    <td className="py-3 px-3 text-slate-500">{g.phone || '—'}</td>
                    <td className="py-3 px-3">
                      <Badge variant={g.attendance_status}>{g.attendance_status}</Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {(isOrganizer || isAdmin) && (
                        <button
                          onClick={async () => {
                            if (confirm(`Remove guest "${g.name}"?`)) {
                              await api.delete(`/guests/${g.id}`);
                              fetchSubRecords();
                              fetchEventDetails();
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Vendors */}
      {activeTab === 'vendors' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Assigned Vendors</h3>
              <p className="text-xs text-slate-500">Service providers contracted for this event</p>
            </div>
            <Link
              to="/vendors"
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Assign From Marketplace
            </Link>
          </div>

          {(!event.vendors || event.vendors.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No vendors assigned yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {event.vendors.map((v) => (
                <div key={v.id} className="p-4 rounded-xl border border-[#E2E8F0] bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1E293B]">{v.vendor_name}</span>
                    <Badge variant={v.booking_status}>{v.booking_status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500">{v.category} • Contact: {v.contact_person}</p>
                  <p className="text-xs text-slate-600 italic">"{v.service_notes || 'No custom notes'}"</p>
                  <div className="pt-2 border-t border-[#E2E8F0] flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Agreed Cost:</span>
                    <span className="text-[#1E293B]">${parseFloat(v.booking_cost).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Catering */}
      {activeTab === 'catering' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Catering Packages & Logistics</h3>
              <p className="text-xs text-slate-500">Food service, menu details and estimated budgets</p>
            </div>
            <Link
              to="/catering"
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Assign Catering
            </Link>
          </div>

          {(!event.catering || event.catering.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No catering arrangements assigned.</p>
          ) : (
            <div className="space-y-4">
              {event.catering.map((c) => (
                <div key={c.id} className="p-5 rounded-2xl border border-[#E2E8F0] bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#1E293B]">{c.provider_name}</h4>
                      <p className="text-xs text-[#4F7CAC] font-semibold">{c.package_name}</p>
                    </div>
                    <Badge variant={c.status}>{c.status}</Badge>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#E2E8F0] text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Menu Details:</span> {c.menu_details}
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs border-t border-[#E2E8F0] pt-2">
                    <div>
                      <span className="text-slate-400">Dietary Option</span>
                      <p className="font-semibold text-[#1E293B]">{c.dietary_option}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Guest Count</span>
                      <p className="font-semibold text-[#1E293B]">{c.expected_guest_count} persons</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Total Est. Cost</span>
                      <p className="font-bold text-[#4F7CAC]">${parseFloat(c.total_estimated_cost).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Tasks */}
      {activeTab === 'tasks' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Action Items & Tasks</h3>
              <p className="text-xs text-slate-500">Track deadlines, assignments and progress</p>
            </div>
            {(isOrganizer || isAdmin) && (
              <button
                onClick={() => setAddTaskOpen(true)}
                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Task
              </button>
            )}
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {tasks.map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Badge variant={t.priority}>{t.priority} Priority</Badge>
                    <Badge variant={t.status}>{t.status}</Badge>
                    <span className="text-xs text-slate-400">Due: {t.due_date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-[#1E293B]">{t.title}</h4>
                  <p className="text-xs text-slate-500">Assigned: {t.assigned_person || 'Unassigned'}</p>
                </div>
                {(isOrganizer || isAdmin) && (
                  <button
                    onClick={async () => {
                      if (confirm(`Remove task "${t.title}"?`)) {
                        await api.delete(`/tasks/${t.id}`);
                        fetchSubRecords();
                      }
                    }}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 7: Budget & Expenses */}
      {activeTab === 'budget' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">Budget & Actual Expenses</h3>
              <p className="text-xs text-slate-500">Monitor venue, catering, and vendor disbursements</p>
            </div>
            {(isOrganizer || isAdmin) && (
              <button
                onClick={() => setAddExpenseOpen(true)}
                className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Record Expense
              </button>
            )}
          </div>

          {/* Expenses Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Expense Item</th>
                  <th className="py-2.5 px-3 font-semibold">Category</th>
                  <th className="py-2.5 px-3 font-semibold">Date</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {expenses.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-bold text-[#1E293B]">{ex.title}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {ex.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">{ex.expense_date}</td>
                    <td className="py-3 px-3 text-right font-bold text-[#1E293B]">
                      ${parseFloat(ex.amount).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {(isOrganizer || isAdmin) && (
                        <button
                          onClick={async () => {
                            if (confirm(`Delete expense "${ex.title}"?`)) {
                              await api.delete(`/expenses/${ex.id}`);
                              fetchSubRecords();
                              fetchEventDetails();
                            }
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Event Details">
        <form onSubmit={handleUpdateEvent} className="space-y-4">
          {editError && (
            <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl">{editError}</div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title</label>
            <input
              type="text"
              value={editFormData.name || ''}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={editFormData.category || ''}
                onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['College Events', 'Birthday Parties', 'Weddings', 'Corporate Events', 'Conferences', 'Cultural Events', 'Other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={editFormData.status || ''}
                onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Planning', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={editFormData.event_date || ''}
                onChange={(e) => setEditFormData({ ...editFormData, event_date: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="time"
                value={editFormData.start_time || ''}
                onChange={(e) => setEditFormData({ ...editFormData, start_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="time"
                value={editFormData.end_time || ''}
                onChange={(e) => setEditFormData({ ...editFormData, end_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Venue</label>
            <select
              value={editFormData.venue_id || ''}
              onChange={(e) => setEditFormData({ ...editFormData, venue_id: e.target.value ? parseInt(e.target.value, 10) : null })}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            >
              <option value="">No venue assigned</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>{v.name} ({v.location})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Budget ($)</label>
              <input
                type="number"
                value={editFormData.budget || 0}
                onChange={(e) => setEditFormData({ ...editFormData, budget: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Guests</label>
              <input
                type="number"
                value={editFormData.expected_guests || 0}
                onChange={(e) => setEditFormData({ ...editFormData, expected_guests: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editLoading}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl hover:bg-[#3E6591]"
            >
              {editLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Schedule Modal */}
      <Modal isOpen={addScheduleOpen} onClose={() => setAddScheduleOpen(false)} title="Add Schedule Activity">
        <form onSubmit={handleAddSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Activity Title *</label>
            <input
              type="text"
              value={newSchedule.activity_title}
              onChange={(e) => setNewSchedule({ ...newSchedule, activity_title: e.target.value })}
              placeholder="e.g. Keynote Address"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="time"
                value={newSchedule.start_time}
                onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="time"
                value={newSchedule.end_time}
                onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location or Stage</label>
            <input
              type="text"
              value={newSchedule.location_or_stage}
              onChange={(e) => setNewSchedule({ ...newSchedule, location_or_stage: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              value={newSchedule.description}
              onChange={(e) => setNewSchedule({ ...newSchedule, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setAddScheduleOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl">
              Add Activity
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Guest Modal */}
      <Modal isOpen={addGuestOpen} onClose={() => setAddGuestOpen(false)} title="Add Guest to Event">
        <form onSubmit={handleAddGuest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Guest Name *</label>
            <input
              type="text"
              value={newGuest.name}
              onChange={(e) => setNewGuest({ ...newGuest, name: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
            <input
              type="email"
              value={newGuest.email}
              onChange={(e) => setNewGuest({ ...newGuest, email: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={newGuest.phone}
              onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invitation Status</label>
              <select
                value={newGuest.invitation_status}
                onChange={(e) => setNewGuest({ ...newGuest, invitation_status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Invited', 'Registered', 'Attending', 'Not Attending'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Attendance Status</label>
              <select
                value={newGuest.attendance_status}
                onChange={(e) => setNewGuest({ ...newGuest, attendance_status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Invited', 'Registered', 'Attending', 'Not Attending'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setAddGuestOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl">
              Add Guest
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal isOpen={addTaskOpen} onClose={() => setAddTaskOpen(false)} title="Create Task for Event">
        <form onSubmit={handleAddTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
            <input
              type="text"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Person</label>
              <input
                type="text"
                value={newTask.assigned_person}
                onChange={(e) => setNewTask({ ...newTask, assigned_person: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={newTask.due_date}
                onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Low', 'Medium', 'High'].map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={newTask.status}
                onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Pending', 'In Progress', 'Completed'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setAddTaskOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl">
              Save Task
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Expense Modal */}
      <Modal isOpen={addExpenseOpen} onClose={() => setAddExpenseOpen(false)} title="Record Expense">
        <form onSubmit={handleAddExpense} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Expense Description *</label>
            <input
              type="text"
              value={newExpense.title}
              onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
              placeholder="e.g. Deposit for lighting equipment"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={newExpense.category}
                onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Venue', 'Catering', 'Vendor', 'Decoration', 'Marketing', 'Logistics', 'Other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($) *</label>
              <input
                type="number"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                step="0.01"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
            <input
              type="date"
              value={newExpense.expense_date}
              onChange={(e) => setNewExpense({ ...newExpense, expense_date: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setAddExpenseOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl">
              Record Expense
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteEvent}
        title="Delete Event"
        message={`Are you sure you want to delete "${event.name}"? This action cannot be undone.`}
        confirmText="Yes, Delete Event"
        isLoading={deleteLoading}
      />
    </div>
  );
};

