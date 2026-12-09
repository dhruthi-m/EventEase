import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Plus,
  Search,
  Filter,
  Mail,
  Phone,
  Trash2,
  Edit,
  CheckCircle2,
  Users,
  Calendar
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const GuestsPage = () => {
  const [guests, setGuests] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('All');
  const [attendanceStatus, setAttendanceStatus] = useState('All');

  // Add / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    event_id: '',
    name: '',
    email: '',
    phone: '',
    invitation_status: 'Invited',
    attendance_status: 'Invited'
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [guestToDelete, setGuestToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/guests', {
        params: {
          search,
          event_id: selectedEvent,
          attendance_status: attendanceStatus
        }
      });
      if (res.data.success) {
        setGuests(res.data.data || []);
        setStats(res.data.stats || {});
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuests();
    api.get('/events').then((res) => {
      if (res.data.success) {
        setEvents(res.data.data || []);
        if (res.data.data.length > 0 && !formData.event_id) {
          setFormData((prev) => ({ ...prev, event_id: res.data.data[0].id }));
        }
      }
    });
  }, [search, selectedEvent, attendanceStatus]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      event_id: events[0]?.id || '',
      name: '',
      email: '',
      phone: '',
      invitation_status: 'Invited',
      attendance_status: 'Invited'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (g) => {
    setIsEditing(true);
    setCurrentId(g.id);
    setFormData(g);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.put(`/guests/${currentId}`, formData);
      } else {
        await api.post('/guests', formData);
      }
      setModalOpen(false);
      fetchGuests();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving guest');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!guestToDelete) return;
    try {
      await api.delete(`/guests/${guestToDelete.id}`);
      setDeleteModalOpen(false);
      setGuestToDelete(null);
      fetchGuests();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove guest');
    }
  };

  const statuses = ['All', 'Invited', 'Registered', 'Attending', 'Not Attending'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Guest & RSVP Hub</h1>
          <p className="text-xs text-slate-500">
            Manage invitations, attendee registrations, and headcounts across your events.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add Guest</span>
          </button>
        )}
      </div>

      {/* Guest Summary Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Guests</p>
          <p className="text-2xl font-extrabold text-[#1E293B] mt-1">{stats.total || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <p className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Attending</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.attending || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <p className="text-[11px] font-bold text-teal-600 uppercase tracking-wider">Registered</p>
          <p className="text-2xl font-extrabold text-teal-600 mt-1">{stats.registered || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Invited / Pending</p>
          <p className="text-2xl font-extrabold text-slate-600 mt-1">{stats.invited || 0}</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by guest name, email, or phone..."
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            <option value="All">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>

          <select
            value={attendanceStatus}
            onChange={(e) => setAttendanceStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Attendance' : s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Guests Table */}
      {loading ? (
        <LoadingSpinner text="Loading guests..." />
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Guest</th>
                  <th className="py-3 px-4 font-semibold">Associated Event</th>
                  <th className="py-3 px-4 font-semibold">Phone</th>
                  <th className="py-3 px-4 font-semibold">Invitation</th>
                  <th className="py-3 px-4 font-semibold">Attendance</th>
                  {(isOrganizer || isAdmin) && (
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {guests.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400">
                      No guests registered under this view.
                    </td>
                  </tr>
                ) : (
                  guests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#1E293B]">{guest.name}</p>
                        <p className="text-[11px] text-slate-500">{guest.email}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {guest.event_name}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {guest.phone || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={guest.invitation_status}>{guest.invitation_status}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={guest.attendance_status}>{guest.attendance_status}</Badge>
                      </td>
                      {(isOrganizer || isAdmin) && (
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={() => handleOpenEdit(guest)}
                              className="p-1.5 text-slate-500 hover:text-[#4F7CAC] rounded-lg hover:bg-slate-100"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setGuestToDelete(guest);
                                setDeleteModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Edit Guest' : 'Add Guest Manually'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Event *</label>
            <select
              value={formData.event_id}
              onChange={(e) => setFormData({ ...formData, event_id: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.name} ({ev.event_date})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Guest Full Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Invitation Status</label>
              <select
                value={formData.invitation_status}
                onChange={(e) => setFormData({ ...formData, invitation_status: e.target.value })}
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
                value={formData.attendance_status}
                onChange={(e) => setFormData({ ...formData, attendance_status: e.target.value })}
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
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl"
            >
              {submitting ? 'Saving...' : 'Save Guest'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Remove Guest"
        message={`Are you sure you want to remove ${guestToDelete?.name} from this event?`}
      />
    </div>
  );
};

