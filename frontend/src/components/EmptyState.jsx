import React from 'react';
import { CalendarX } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = CalendarX,
  title = 'No records found',
  description = 'Try adjusting your search or filters, or add a new record.',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-[#E2E8F0] shadow-sm my-4">
      <div className="w-14 h-14 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#4F7CAC] mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-[#1E293B] mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-xl shadow-sm transition-all duration-150"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

