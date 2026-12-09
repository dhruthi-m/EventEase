import React from 'react';

const statusColors = {
  // Event Status
  Planning: 'bg-blue-50 text-blue-700 border-blue-200',
  Upcoming: 'bg-teal-50 text-teal-700 border-teal-200',
  Ongoing: 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',

  // Task Priority
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border-slate-200',

  // Task / Booking Status
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Attendance
  Attending: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Registered: 'bg-teal-50 text-teal-700 border-teal-200',
  Invited: 'bg-blue-50 text-blue-700 border-blue-200',
  'Not Attending': 'bg-rose-50 text-rose-700 border-rose-200',

  // Availability
  available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  busy: 'bg-amber-50 text-amber-700 border-amber-200',
  unavailable: 'bg-rose-50 text-rose-700 border-rose-200',
  booked: 'bg-rose-50 text-rose-700 border-rose-200',
  maintenance: 'bg-slate-100 text-slate-700 border-slate-200',

  // User Status
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactive: 'bg-rose-50 text-rose-700 border-rose-200',

  // Roles
  admin: 'bg-purple-50 text-purple-700 border-purple-200',
  organizer: 'bg-blue-50 text-blue-700 border-blue-200',
  vendor: 'bg-amber-50 text-amber-700 border-amber-200',
  guest: 'bg-teal-50 text-teal-700 border-teal-200',
};

export const Badge = ({ children, variant, className = '' }) => {
  const key = variant || children;
  const colorClass = statusColors[key] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
};

