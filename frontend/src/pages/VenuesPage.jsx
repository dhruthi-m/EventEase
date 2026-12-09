import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Filter,
  Users,
  DollarSign,
  Phone,
  Trash2,
  Edit,
  Building,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VenuesPage = () => {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [venueType, setVenueType] = useState('All');
  const [availability, setAvailability] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    address: '',
    capacity: 250,
    venue_type: 'Banquet Hall',
    rental_cost: 2500,
    contact_info: '',
    availability_status: 'available',
    image_url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'
  });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [venueToDelete, setVenueToDelete] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { isOrganizer, isAdmin } = useAuth();

  const fetchVenues = async () => {
    try {
      setLoading(true);
      const res = await api.get('/venues', {
        params: { search, venue_type: venueType, availability }
      });
      if (res.data.success) {
        setVenues(res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, [search, venueType, availability]);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      name: '',
      location: '',
      address: '',
      capacity: 250,
      venue_type: 'Banquet Hall',
      rental_cost: 2500,
      contact_info: '',
      availability_status: 'available',
      image_url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (v, e) => {
    e.stopPropagation();
    setIsEditing(true);
    setCurrentId(v.id);
    setFormData(v);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.put(`/venues/${currentId}`, formData);
      } else {
        await api.post('/venues', formData);
      }
      setModalOpen(false);
      fetchVenues();
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving venue');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!venueToDelete) return;
    try {
      await api.delete(`/venues/${venueToDelete.id}`);
      setDeleteModalOpen(false);
      setVenueToDelete(null);
      fetchVenues();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete venue');
    }
  };

  const types = ['All', 'Hotel Ballroom', 'Conference Center', 'Outdoor Lawn', 'Banquet Hall', 'Auditorium'];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1E293B]">Venue Directory</h1>
          <p className="text-xs text-slate-500">
            Browse verified conference centers, banquet halls, and open lawns with guaranteed availability.
          </p>
        </div>

        {(isOrganizer || isAdmin) && (
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] hover:bg-[#3E6591] text-white text-sm font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add Venue</span>
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search venues by name, city or address..."
            className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          />
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={venueType}
            onChange={(e) => setVenueType(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            {types.map((t) => (
              <option key={t} value={t}>{t === 'All' ? 'All Venue Types' : t}</option>
            ))}
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-[#E2E8F0] rounded-xl text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F7CAC]"
          >
            <option value="All">All Availabilities</option>
            <option value="available">Available</option>
            <option value="booked">Booked</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingSpinner text="Loading venues..." />
      ) : venues.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-12 text-center text-slate-500">
          No venues found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venues.map((venue) => (
            <div
              key={venue.id}
              className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                  <img
                    src={venue.image_url || 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80'}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge variant={venue.availability_status}>{venue.availability_status}</Badge>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-[10px] font-semibold text-white">
                      {venue.venue_type}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="text-base font-bold text-[#1E293B]">{venue.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center mt-1">
                      <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {venue.address || venue.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-[#E2E8F0] text-xs">
                    <div>
                      <span className="text-slate-400 text-[11px]">Capacity</span>
                      <p className="font-bold text-[#1E293B] flex items-center mt-0.5">
                        <Users className="w-3.5 h-3.5 mr-1 text-[#4F7CAC]" />
                        {venue.capacity} guests
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[11px]">Rental Cost</span>
                      <p className="font-bold text-[#1E293B] flex items-center mt-0.5">
                        <DollarSign className="w-3.5 h-3.5 mr-1 text-teal-600" />
                        ${parseFloat(venue.rental_cost).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  {venue.contact_info && (
                    <p className="text-[11px] text-slate-500 truncate">
                      <span className="font-semibold text-slate-700">Contact:</span> {venue.contact_info}
                    </p>
                  )}
                </div>
              </div>

              {(isOrganizer || isAdmin) && (
                <div className="px-5 py-3 bg-slate-50/70 border-t border-[#E2E8F0] flex items-center justify-end space-x-2">
                  <button
                    onClick={(e) => handleOpenEdit(venue, e)}
                    className="p-1.5 text-slate-500 hover:text-[#4F7CAC] rounded-lg hover:bg-slate-200/60"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setVenueToDelete(venue);
                      setDeleteModalOpen(true);
                    }}
                    className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-200/60"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={isEditing ? 'Edit Venue' : 'Add New Venue'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Venue Name *</label>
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location / City *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Venue Type *</label>
              <select
                value={formData.venue_type}
                onChange={(e) => setFormData({ ...formData, venue_type: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                {['Hotel Ballroom', 'Conference Center', 'Outdoor Lawn', 'Banquet Hall', 'Auditorium'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity (Guests) *</label>
              <input
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rental Cost ($) *</label>
              <input
                type="number"
                value={formData.rental_cost}
                onChange={(e) => setFormData({ ...formData, rental_cost: e.target.value })}
                step="0.01"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Availability Status</label>
              <select
                value={formData.availability_status}
                onChange={(e) => setFormData({ ...formData, availability_status: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              >
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Info</label>
              <input
                type="text"
                value={formData.contact_info}
                onChange={(e) => setFormData({ ...formData, contact_info: e.target.value })}
                placeholder="email | phone"
                className="w-full px-3 py-2 bg-slate-50 border border-[#E2E8F0] rounded-xl text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Image URL</label>
            <input
              type="url"
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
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
              {submitting ? 'Saving...' : 'Save Venue'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Venue"
        message={`Are you sure you want to delete "${venueToDelete?.name}"?`}
      />
    </div>
  );
};

