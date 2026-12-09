import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  Clock,
  User,
  AlertTriangle,
  Trash2,
  Edit,
  CheckCircle2,
  Circle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [overdueOnly, setOverdueOnly] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    event_id: '',
    title: '',
    description: '',
    assigned_person: '',
    due_date: new Date().toISOString().split('T')[0],
    priority: 'Medium',
    status: 'Pending'
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tasks', {
        params: {
          event_id: selectedEventId,
          priority: priorityFilter,
          status: statusFilter,
          overdueOnly: overdueOnly ? 'true' : 'false'
        }
      });
      if (res.data.success) {
        setTasks(res.data.data || []);
        setStats(res.data.stats || {});
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    api.get('/events').then((res) => {
      if (res.data.success) {
        setEvents(res.data.data || []);
        if (res.data.data.length > 0 && !formData.event_id) {
          setFormData((prev) => ({ ...prev, event_id: res.data.data[0].id }));
        }
      }
    });
  }, [selectedEventId, priorityFilter, statusFilter, overdueOnly]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      event_id: events[0]?.id || '',
      title: '',
      description: '',
      assigned_person: '',
      due_date: new Date().toISOString().split('T')[0],
      priority: 'Medium',
      status: 'Pending'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (t) => {
    setIsEditing(true);
    setCurrentId(t.id);
    setFormData(t);
    setModalOpen(true);
  };

  const handleStatusToggle = async (task) => {
    const nextStatus =
      task.status === 'Completed'
        ? 'Pending'
        : task.status === 'Pending'
        ? 'In Progress'
        : 'Completed';
    try {
      await api.patch(`/tasks/${task.id}/status`, { status: nextStatus });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.put(`/tasks/${currentId}`, formData);
      } else {
        await api.post('/tasks', formData);
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!taskToDelete) return;
    try {
      await api.delete(`/tasks/${taskToDelete.id}`);
      setDeleteModalOpen(false);
      setTaskToDelete(null);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const completionPct = stats.completionPercentage || 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Task Management</h1>
          <p className="text-xs text-slate-500">
            Delegate checklist items, monitor due dates, and track completion progress.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Create Task</span>
          </button>
        )}
      </div>

      {/* Progress Bar Card */}
      <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1E293B]">Overall Task Completion Progress</h3>
            <p className="text-xs text-slate-500">
              {stats.completed_tasks || 0} of {stats.total_tasks || 0} tasks resolved
            </p>
          </div>
          <span className="text-2xl font-extrabold text-[#4F7CAC]">{completionPct}%</span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#4F7CAC] to-[#14B8A6] rounded-full transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700"
          >
            <option value="All">All Events</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.name}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <label className="flex items-center space-x-2 text-slate-600 cursor-pointer self-start sm:self-auto">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => setOverdueOnly(e.target.checked)}
            className="rounded border-[#E2E8F0] text-rose-600 focus:ring-rose-500"
          />
          <span className="font-semibold text-rose-600 flex items-center">
            <AlertTriangle className="w-3.5 h-3.5 mr-1" />
            Show Overdue Only
          </span>
        </label>
      </div>

      {/* Task List */}
      {loading ? (
        <LoadingSpinner text="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-slate-500">
          No tasks found matching your filter criteria.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] shadow-sm overflow-hidden">
          {tasks.map((task) => {
            const isDone = task.status === 'Completed';
            const isOverdue = new Date(task.due_date) < new Date() && !isDone;

            return (
              <div
                key={task.id}
                className={`p-4 flex items-center justify-between transition-colors ${
                  isDone ? 'bg-slate-50/40 opacity-70' : 'hover:bg-slate-50/50'
                }`}
              >
                <div className="flex items-start space-x-3 min-w-0 flex-1">
                  <button
                    onClick={() => handleStatusToggle(task)}
                    className="mt-0.5 text-slate-400 hover:text-[#4F7CAC] transition-colors"
                    title={`Click to cycle status (Current: ${task.status})`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className={`text-sm font-bold ${isDone ? 'line-through text-slate-500' : 'text-[#1E293B]'}`}>
                        {task.title}
                      </span>
                      <Badge variant={task.priority}>{task.priority}</Badge>
                      <Badge variant={task.status}>{task.status}</Badge>
                    </div>

                    {task.description && (
                      <p className="text-xs text-slate-500 line-clamp-1">{task.description}</p>
                    )}

                    <div className="flex items-center space-x-4 text-[11px] text-slate-400 pt-0.5">
                      <span className="text-[#4F7CAC] font-semibold">{task.event_name}</span>
                      <span>Assigned to: {task.assigned_person || 'Unassigned'}</span>
                      <span className={isOverdue ? 'text-rose-600 font-bold flex items-center' : ''}>
                        {isOverdue && <AlertTriangle className="w-3 h-3 mr-0.5" />}
                        Due: {task.due_date}
                      </span>
                    </div>
                  </div>
                </div>

                {(isOrganizer || isAdmin) && (
                  <div className="flex items-center space-x-1 pl-4">
                    <button
                      onClick={() => handleOpenEdit(task)}
                      className="p-1.5 text-slate-400 hover:text-[#4F7CAC] rounded-lg hover:bg-slate-100"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setTaskToDelete(task);
                        setDeleteModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Edit Task' : 'Create Task'}>
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Person</label>
              <input
                type="text"
                value={formData.assigned_person}
                onChange={(e) => setFormData({ ...formData, assigned_person: e.target.value })}
                placeholder="e.g. Jordan Smith"
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date *</label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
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
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Pending', 'In Progress', 'Completed'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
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
              {submitting ? 'Saving...' : 'Save Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"?`}
      />
    </div>
  );
};

