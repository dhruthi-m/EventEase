import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Search,
  Filter,
  DollarSign,
  Users,
  CheckCircle2,
  Trash2,
  Edit,
  Calculator,
  CalendarCheck
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const CateringPage = () => {
  const [packages, setPackages] = useState([]);
  const [eventBookings, setEventBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalEstimatedCost, setTotalEstimatedCost] = useState(0);

  // Active view tab: packages or active event catering
  const [activeTab, setActiveTab] = useState('packages');

  // Package Modal (Add / Edit)
  const [packageModalOpen, setPackageModalOpen] = useState(false);
  const [isEditingPkg, setIsEditingPkg] = useState(false);
  const [pkgId, setPkgId] = useState(null);
  const [pkgFormData, setPkgFormData] = useState({
    provider_name: '',
    package_name: '',
    menu_details: '',
    dietary_option: 'Mixed Menu',
    cost_per_person: 40,
    contact_info: ''
  });

  // Assign to Event Modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [assignData, setAssignData] = useState({
    event_id: '',
    catering_service_id: '',
    expected_guest_count: 100,
    special_requests: '',
    status: 'Pending'
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState('package'); // or 'booking'
  const [submitting, setSubmitting] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, bRes, eRes] = await Promise.all([
        api.get('/catering/packages'),
        api.get('/catering/events'),
        api.get('/events')
      ]);

      if (pRes.data.success) setPackages(pRes.data.data || []);
      if (bRes.data.success) {
        setEventBookings(bRes.data.data || []);
        setTotalEstimatedCost(bRes.data.totalEstimatedCost || 0);
      }
      if (eRes.data.success) setEvents(eRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAddPkg = () => {
    setIsEditingPkg(false);
    setPkgId(null);
    setPkgFormData({
      provider_name: '',
      package_name: '',
      menu_details: '',
      dietary_option: 'Mixed Menu',
      cost_per_person: 40,
      contact_info: ''
    });
    setPackageModalOpen(true);
  };

  const handleOpenEditPkg = (p) => {
    setIsEditingPkg(true);
    setPkgId(p.id);
    setPkgFormData(p);
    setPackageModalOpen(true);
  };

  const handleOpenAssign = (pkg) => {
    setSelectedPkg(pkg);
    setAssignData({
      event_id: events[0]?.id || '',
      catering_service_id: pkg.id,
      expected_guest_count: 100,
      special_requests: '',
      status: 'Pending'
    });
    setAssignModalOpen(true);
  };

  const handlePkgSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isEditingPkg) {
        await api.put(`/catering/packages/${pkgId}`, pkgFormData);
      } else {
        await api.post('/catering/packages', pkgFormData);
      }
      setPackageModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving package');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/catering/events', {
        ...assignData,
        catering_service_id: selectedPkg.id,
        expected_guest_count: parseInt(assignData.expected_guest_count, 10) || 0
      });
      setAssignModalOpen(false);
      alert('Catering service successfully assigned to event!');
      setActiveTab('bookings');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign catering');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteType === 'package') {
        await api.delete(`/catering/packages/${deleteTarget.id}`);
      } else {
        await api.delete(`/catering/events/${deleteTarget.id}`);
      }
      setDeleteModalOpen(false);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete record');
    }
  };

  const calculatedCost = selectedPkg
    ? (parseFloat(selectedPkg.cost_per_person) * (parseInt(assignData.expected_guest_count, 10) || 0)).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Catering Management</h1>
          <p className="text-xs text-slate-500">
            Curate menu packages, calculate per-person food budgets, and manage event dietary options.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAddPkg}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add Catering Package</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-[#E2E8F0]">
        <button
          onClick={() => setActiveTab('packages')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'packages'
              ? 'border-[#4F7CAC] text-[#4F7CAC]'
              : 'border-transparent text-slate-500 hover:text-[#1E293B]'
          }`}
        >
          Catering Packages ({packages.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`py-3 px-4 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'bookings'
              ? 'border-[#4F7CAC] text-[#4F7CAC]'
              : 'border-transparent text-slate-500 hover:text-[#1E293B]'
          }`}
        >
          Active Event Caterings ({eventBookings.length})
        </button>
      </div>

      {/* View 1: Packages */}
      {activeTab === 'packages' && (
        <>
          {loading ? (
            <LoadingSpinner text="Loading catering packages..." />
          ) : packages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-slate-500">
              No catering packages created yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F7CAC]">
                          {pkg.provider_name}
                        </span>
                        <h3 className="text-base font-bold text-[#1E293B] mt-0.5">{pkg.package_name}</h3>
                      </div>
                      <Badge variant={pkg.dietary_option}>{pkg.dietary_option}</Badge>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-[#E2E8F0] text-xs text-slate-600">
                      <p className="font-semibold text-slate-700 mb-1">Menu Items:</p>
                      <p className="line-clamp-3 leading-relaxed">{pkg.menu_details}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500">Cost per person:</span>
                      <span className="text-lg font-extrabold text-[#1E293B]">
                        ${parseFloat(pkg.cost_per_person).toFixed(2)}
                      </span>
                    </div>

                    {pkg.contact_info && (
                      <p className="text-[11px] text-slate-400 truncate">
                        Contact: {pkg.contact_info}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                    {(isOrganizer || isAdmin) && (
                      <button
                        onClick={() => handleOpenAssign(pkg)}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl transition-colors shadow-sm"
                      >
                        <CalendarCheck className="w-3.5 h-3.5 mr-1" />
                        Assign to Event
                      </button>
                    )}

                    {(isOrganizer || isAdmin) && (
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleOpenEditPkg(pkg)}
                          className="p-1.5 text-slate-500 hover:text-[#4F7CAC] rounded-lg hover:bg-slate-100"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setDeleteTarget(pkg);
                            setDeleteType('package');
                            setDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* View 2: Active Event Caterings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs text-slate-400">Total Estimated Catering Commitment</span>
              <p className="text-2xl font-extrabold text-[#1E293B]">${parseFloat(totalEstimatedCost).toLocaleString()}</p>
            </div>
            <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Auto-calculated with guest count
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-[#E2E8F0]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Event</th>
                    <th className="py-3 px-4 font-semibold">Provider & Package</th>
                    <th className="py-3 px-4 font-semibold">Dietary</th>
                    <th className="py-3 px-4 font-semibold">Guests</th>
                    <th className="py-3 px-4 font-semibold">Est. Total Cost</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    {(isOrganizer || isAdmin) && (
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {eventBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-4 font-bold text-[#1E293B]">{b.event_name}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-slate-800">{b.provider_name}</p>
                        <p className="text-[11px] text-slate-500">{b.package_name}</p>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={b.dietary_option}>{b.dietary_option}</Badge>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-700">{b.expected_guest_count} persons</td>
                      <td className="py-3 px-4 font-bold text-[#4F7CAC]">${parseFloat(b.total_estimated_cost).toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <Badge variant={b.status}>{b.status}</Badge>
                      </td>
                      {(isOrganizer || isAdmin) && (
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setDeleteTarget(b);
                              setDeleteType('booking');
                              setDeleteModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Package Modal */}
      <Modal isOpen={packageModalOpen} onClose={() => setPackageModalOpen(false)} title={isEditingPkg ? 'Edit Catering Package' : 'Create Catering Package'}>
        <form onSubmit={handlePkgSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Catering Provider Name *</label>
            <input
              type="text"
              value={pkgFormData.provider_name}
              onChange={(e) => setPkgFormData({ ...pkgFormData, provider_name: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Package Name *</label>
              <input
                type="text"
                value={pkgFormData.package_name}
                onChange={(e) => setPkgFormData({ ...pkgFormData, package_name: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dietary Option *</label>
              <select
                value={pkgFormData.dietary_option}
                onChange={(e) => setPkgFormData({ ...pkgFormData, dietary_option: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Mixed Menu'].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cost Per Person ($) *</label>
              <input
                type="number"
                value={pkgFormData.cost_per_person}
                onChange={(e) => setPkgFormData({ ...pkgFormData, cost_per_person: e.target.value })}
                step="0.01"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Details</label>
              <input
                type="text"
                value={pkgFormData.contact_info}
                onChange={(e) => setPkgFormData({ ...pkgFormData, contact_info: e.target.value })}
                placeholder="chef@email.com | phone"
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Menu Details & Dishes *</label>
            <textarea
              value={pkgFormData.menu_details}
              onChange={(e) => setPkgFormData({ ...pkgFormData, menu_details: e.target.value })}
              rows={3}
              placeholder="List appetizers, main courses, sides, desserts, beverages..."
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setPackageModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl"
            >
              {submitting ? 'Saving...' : 'Save Package'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign to Event Modal with Live Calculator */}
      <Modal isOpen={assignModalOpen} onClose={() => setAssignModalOpen(false)} title={`Assign ${selectedPkg?.package_name} to Event`}>
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Event *</label>
            <select
              value={assignData.event_id}
              onChange={(e) => setAssignData({ ...assignData, event_id: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            >
              <option value="">-- Choose Event --</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.name} ({ev.event_date})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Guests *</label>
              <input
                type="number"
                value={assignData.expected_guest_count}
                onChange={(e) => setAssignData({ ...assignData, expected_guest_count: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={assignData.status}
                onChange={(e) => setAssignData({ ...assignData, status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
              </select>
            </div>
          </div>

          {/* Automatic Calculation Preview */}
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs flex items-center justify-between">
            <span className="flex items-center text-[#4F7CAC] font-semibold">
              <Calculator className="w-4 h-4 mr-1.5" />
              Automated Cost Calculation
            </span>
            <span className="font-bold text-[#1E293B]">
              ${selectedPkg?.cost_per_person}/person × {assignData.expected_guest_count || 0} = <span className="text-teal-600 text-sm">${calculatedCost}</span>
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Special Dietary Requests</label>
            <textarea
              value={assignData.special_requests}
              onChange={(e) => setAssignData({ ...assignData, special_requests: e.target.value })}
              placeholder="e.g. 15 nut-free plates, champagne toast at 8 PM..."
              rows={2}
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#4F7CAC] rounded-xl"
            >
              {submitting ? 'Confirming...' : 'Confirm Catering'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title={`Delete ${deleteType === 'package' ? 'Catering Package' : 'Arrangement'}`}
        message={`Are you sure you want to delete this catering record?`}
      />
    </div>
  );
};

