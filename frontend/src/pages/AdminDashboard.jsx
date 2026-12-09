import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  Calendar,
  DollarSign,
  Search,
  Filter,
  UserCheck,
  UserX,
  Trash2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { StatCard } from '../components/StatCard';
import { Badge } from '../components/Badge';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [sRes, uRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', {
          params: { search, role: roleFilter, status: statusFilter }
        })
      ]);
      if (sRes.data.success) setStats(sRes.data.data);
      if (uRes.data.success) setUsers(uRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [search, roleFilter, statusFilter]);

  const handleToggleStatus = async (user) => {
    try {
      await api.patch(`/admin/users/${user.id}/toggle-status`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating status');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error updating role');
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await api.delete(`/admin/users/${userToDelete.id}`);
      setDeleteModalOpen(false);
      setUserToDelete(null);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading && !stats) {
    return <LoadingSpinner text="Loading admin analytics..." />;
  }

  const { users: userMetrics, events: eventMetrics, venuesCount, vendorsCount, attendeesCount } = stats || {};

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-slate-900 p-6 sm:p-8 text-white shadow-xl flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold">
            <Shield className="w-3.5 h-3.5 text-purple-300" />
            <span>Master System Administration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Platform Command Center</h1>
          <p className="text-purple-200 text-xs sm:text-sm max-w-xl">
            Oversee all registered accounts, moderate events, inspect venues, and audit user permissions.
          </p>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Total Accounts" value={userMetrics?.total_users || 0} icon={Users} color="#7C3AED" />
        <StatCard title="Organizers" value={userMetrics?.total_organizers || 0} icon={UserCheck} color="#4F7CAC" />
        <StatCard title="Vendors" value={userMetrics?.total_vendors || 0} icon={Users} color="#F59E0B" />
        <StatCard title="Guests" value={userMetrics?.total_guests || 0} icon={Users} color="#14B8A6" />
        <StatCard title="Total Events" value={eventMetrics?.total_events || 0} icon={Calendar} color="#4F7CAC" />
        <StatCard
          title="Budgets Managed"
          value={`$${parseFloat(eventMetrics?.total_budget_managed || 0).toLocaleString()}`}
          icon={DollarSign}
          color="#10B981"
        />
      </div>

      {/* User Management Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#1E293B]">User Accounts Management</h3>
            <p className="text-xs text-slate-500">Search, toggle account activation, and update role privileges.</p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3 text-xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, email, or phone..."
              className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-[#1E293B]"
            />
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700"
            >
              <option value="All">All Roles</option>
              <option value="organizer">Organizer</option>
              <option value="vendor">Vendor</option>
              <option value="guest">Guest</option>
              <option value="admin">Admin</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4 font-semibold">User</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Phone</th>
                  <th className="py-3 px-4 font-semibold">Events Created</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#1E293B]">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-2.5 py-1 bg-slate-100 border border-[#E2E8F0] rounded-lg text-xs font-semibold text-slate-700"
                      >
                        <option value="organizer">organizer</option>
                        <option value="vendor">vendor</option>
                        <option value="guest">guest</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{u.phone || '—'}</td>
                    <td className="py-3 px-4 font-semibold text-slate-700">{u.events_count || 0}</td>
                    <td className="py-3 px-4">
                      <Badge variant={u.status}>{u.status}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                            u.status === 'active'
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {u.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => {
                            setUserToDelete(u);
                            setDeleteModalOpen(true);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteUser}
        title="Delete User Account"
        message={`Are you sure you want to permanently delete "${userToDelete?.name}"?`}
      />
    </div>
  );
};

