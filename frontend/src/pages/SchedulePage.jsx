import React, { useState, useEffect } from 'react';
import {
  Clock,
  Plus,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Trash2,
  Edit,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const SchedulePage = () => {
  const [schedules, setSchedules] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState('All');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    event_id: '',
    activity_title: '',
    description: '',
    schedule_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '10:00',
    location_or_stage: 'Main Stage'
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState('');

  const { isOrganizer, isAdmin } = useAuth();

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await api.get('/schedules', {
        params: { event_id: selectedEventId }
      });
      if (res.data.success) {
        setSchedules(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
    api.get('/events').then((res) => {
      if (res.data.success) {
        setEvents(res.data.data || []);
        if (res.data.data.length > 0 && !formData.event_id) {
          setFormData((prev) => ({ ...prev, event_id: res.data.data[0].id }));
        }
      }
    });
  }, [selectedEventId]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentId(null);
    setConflictError('');
    setFormData({
      event_id: events[0]?.id || '',
      activity_title: '',
      description: '',
      schedule_date: selectedDate,
      start_time: '09:00',
      end_time: '10:00',
      location_or_stage: 'Main Stage'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setIsEditing(true);
    setCurrentId(item.id);
    setConflictError('');
    setFormData(item);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError('');
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.put(`/schedules/${currentId}`, formData);
      } else {
        await api.post('/schedules', formData);
      }
      setModalOpen(false);
      fetchSchedules();
    } catch (err) {
      setConflictError(err.response?.data?.message || 'Schedule conflict detected or failed to save.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/schedules/${itemToDelete.id}`);
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchSchedules();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete activity');
    }
  };

  // Filter schedules for the selected calendar date
  const filteredByDate = schedules.filter((s) => s.schedule_date === selectedDate);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Scheduling & Calendar</h1>
          <p className="text-xs text-slate-500">
            Design run-of-show agendas, coordinate stage stages, and prevent overlapping times.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add Activity</span>
          </button>
        )}
      </div>

      {/* Date Selector & Event Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <CalendarIcon className="w-5 h-5 text-[#4F7CAC]" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3.5 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs font-semibold text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          />
          <button
            onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Today
          </button>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <span className="text-xs text-slate-400 font-medium">Filter by:</span>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            <option value="All">All Events Schedules</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Timeline View */}
      {loading ? (
        <LoadingSpinner text="Loading schedules..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Timeline List for Selected Date */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-6">
              <h3 className="text-base font-bold text-[#1E293B]">
                Agenda for {new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#4F7CAC]">
                {filteredByDate.length} activities
              </span>
            </div>

            {filteredByDate.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                No activities scheduled for this date. Click "Add Activity" above to create one.
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E2E8F0]">
                {filteredByDate.map((item) => (
                  <div key={item.id} className="relative group">
                    {/* Timeline dot */}
                    <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-[#4F7CAC] ring-4 ring-blue-50" />

                    <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all duration-150">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="px-2.5 py-1 rounded-lg bg-blue-100/70 text-[#4F7CAC] font-bold text-xs">
                            {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-200/60 text-slate-700 text-xs font-medium">
                            {item.location_or_stage}
                          </span>
                        </div>

                        {(isOrganizer || isAdmin) && (
                          <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1 text-slate-400 hover:text-[#4F7CAC] rounded"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setItemToDelete(item);
                                setDeleteModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="mt-2">
                        <span className="text-[10px] font-bold uppercase text-[#4F7CAC] tracking-wider">
                          {item.event_name}
                        </span>
                        <h4 className="text-sm font-bold text-[#1E293B]">{item.activity_title}</h4>
                        {item.description && (
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Col: All Upcoming Scheduled Activities */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
            <h3 className="text-base font-bold text-[#1E293B] mb-4">All Upcoming Sessions</h3>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  onClick={() => setSelectedDate(s.schedule_date)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    s.schedule_date === selectedDate
                      ? 'border-[#4F7CAC] bg-blue-50/40'
                      : 'border-[#E2E8F0] bg-slate-50/50 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-[10px] font-bold text-slate-400">{s.schedule_date} • {s.start_time.slice(0, 5)}</p>
                  <p className="text-xs font-bold text-[#1E293B] truncate">{s.activity_title}</p>
                  <p className="text-[11px] text-[#4F7CAC] truncate">{s.event_name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Edit Activity' : 'Add Schedule Activity'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {conflictError && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{conflictError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Event *</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Activity Title *</label>
            <input
              type="text"
              value={formData.activity_title}
              onChange={(e) => setFormData({ ...formData, activity_title: e.target.value })}
              placeholder="e.g. Panel Discussion on AI"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                value={formData.schedule_date}
                onChange={(e) => setFormData({ ...formData, schedule_date: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Time *</label>
              <input
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Time *</label>
              <input
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location or Stage *</label>
            <input
              type="text"
              value={formData.location_or_stage}
              onChange={(e) => setFormData({ ...formData, location_or_stage: e.target.value })}
              placeholder="e.g. Main Auditorium Stage A"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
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
              {submitting ? 'Saving...' : 'Save Activity'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Schedule Activity"
        message={`Are you sure you want to remove "${itemToDelete?.activity_title}" from the agenda?`}
      />
    </div>
  );
};

