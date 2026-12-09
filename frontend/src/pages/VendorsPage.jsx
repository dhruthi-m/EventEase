import React, { useState, useEffect } from 'react';
import {
  Users2,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  DollarSign,
  Tag,
  CheckCircle2,
  Trash2,
  Edit,
  CalendarCheck
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('All');

  // Vendor Add/Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Photography',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    service_description: '',
    pricing: 1500,
    availability_status: 'available'
  });

  // Assign to Event modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [assignData, setAssignData] = useState({
    event_id: '',
    service_notes: '',
    booking_cost: '',
    booking_status: 'Pending'
  });

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const res = await api.get('/vendors', {
        params: { search, category, availability }
      });
      if (res.data.success) {
        setVendors(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
    api.get('/events').then((res) => {
      if (res.data.success) setEvents(res.data.data || []);
    });
  }, [search, category, availability]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      name: '',
      category: 'Photography',
      contact_person: '',
      phone: '',
      email: '',
      address: '',
      service_description: '',
      pricing: 1500,
      availability_status: 'available'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (v) => {
    setIsEditing(true);
    setCurrentId(v.id);
    setFormData(v);
    setModalOpen(true);
  };

  const handleOpenAssign = (v) => {
    setSelectedVendor(v);
    setAssignData({
      event_id: events[0]?.id || '',
      service_notes: '',
      booking_cost: v.pricing || 0,
      booking_status: 'Pending'
    });
    setAssignModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.put(`/vendors/${currentId}`, formData);
      } else {
        await api.post('/vendors', formData);
      }
      setModalOpen(false);
      fetchVendors();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving vendor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.post('/vendors/assign', {
        ...assignData,
        vendor_id: selectedVendor.id,
        booking_cost: parseFloat(assignData.booking_cost) || 0
      });
      setAssignModalOpen(false);
      alert('Vendor assigned successfully!');
      fetchVendors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign vendor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!vendorToDelete) return;
    try {
      await api.delete(`/vendors/${vendorToDelete.id}`);
      setDeleteModalOpen(false);
      setVendorToDelete(null);
      fetchVendors();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete vendor');
    }
  };

  const categories = [
    'All',
    'Photography',
    'Decoration',
    'Sound and Lighting',
    'Entertainment',
    'Transportation',
    'Equipment Rental',
    'Other Services'
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Vendor Marketplace</h1>
          <p className="text-xs text-slate-500">
            Source top photographers, decorators, sound engineers, and musicians for your events.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add New Vendor</span>
          </button>
        )}
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendors by service name or person..."
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Services' : c}</option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            <option value="All">All Availabilities</option>
            <option value="available">Available</option>
            <option value="busy">Busy</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {/* Vendors Grid */}
      {loading ? (
        <LoadingSpinner text="Loading vendor directory..." />
      ) : vendors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-slate-500">
          No vendors found matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F7CAC]">
                      {vendor.category}
                    </span>
                    <h3 className="text-base font-bold text-[#1E293B] mt-0.5">{vendor.name}</h3>
                  </div>
                  <Badge variant={vendor.availability_status}>{vendor.availability_status}</Badge>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {vendor.service_description || 'Professional event vendor services.'}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0] text-xs text-slate-600">
                  <p><span className="font-semibold text-slate-700">Contact:</span> {vendor.contact_person}</p>
                  <p className="flex items-center"><Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> {vendor.phone}</p>
                  <p className="flex items-center"><Mail className="w-3.5 h-3.5 mr-1.5 text-slate-400" /> {vendor.email}</p>
                  <div className="flex justify-between items-center pt-1 font-bold text-[#1E293B]">
                    <span className="text-slate-400 font-normal">Base Rate:</span>
                    <span className="text-teal-600">${parseFloat(vendor.pricing).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                {(isOrganizer || isAdmin) && (
                  <button
                    onClick={() => handleOpenAssign(vendor)}
                    className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl transition-colors shadow-sm"
                  >
                    <CalendarCheck className="w-3.5 h-3.5 mr-1" />
                    Assign to Event
                  </button>
                )}

                {(isOrganizer || isAdmin) && (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(vendor)}
                      className="p-1.5 text-slate-500 hover:text-[#4F7CAC] rounded-lg hover:bg-slate-100"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setVendorToDelete(vendor);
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

      {/* Add / Edit Vendor Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Edit Vendor Details' : 'Add New Vendor'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Brand Name *</label>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Photography', 'Decoration', 'Sound and Lighting', 'Entertainment', 'Transportation', 'Equipment Rental', 'Other Services'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Person *</label>
              <input
                type="text"
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated Base Pricing ($)</label>
              <input
                type="number"
                value={formData.pricing}
                onChange={(e) => setFormData({ ...formData, pricing: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Availability Status</label>
              <select
                value={formData.availability_status}
                onChange={(e) => setFormData({ ...formData, availability_status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Description</label>
            <textarea
              value={formData.service_description}
              onChange={(e) => setFormData({ ...formData, service_description: e.target.value })}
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
              {submitting ? 'Saving...' : 'Save Vendor'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Vendor to Event Modal */}
      <Modal isOpen={assignModalOpen} onClose={() => setAssignModalOpen(false)} title={`Assign "${selectedVendor?.name}" to Event`}>
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Event *</label>
            <select
              value={assignData.event_id}
              onChange={(e) => setAssignData({ ...assignData, event_id: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            >
              <option value="">-- Choose an Event --</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.event_date})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agreed Service Cost ($)</label>
              <input
                type="number"
                value={assignData.booking_cost}
                onChange={(e) => setAssignData({ ...assignData, booking_cost: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Booking Status</label>
              <select
                value={assignData.booking_status}
                onChange={(e) => setAssignData({ ...assignData, booking_status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Notes & Scope</label>
            <textarea
              value={assignData.service_notes}
              onChange={(e) => setAssignData({ ...assignData, service_notes: e.target.value })}
              placeholder="e.g. 4K camera setup, stage lighting coverage, 6-hour attendance..."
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
              {submitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Vendor"
        message={`Are you sure you want to delete "${vendorToDelete?.name}"?`}
      />
    </div>
  );
};

