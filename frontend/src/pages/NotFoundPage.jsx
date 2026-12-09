import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarX } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-3xl bg-blue-50 text-[#4F7CAC] flex items-center justify-center mb-4">
        <CalendarX className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-[#1E293B]">404</h1>
      <h2 className="text-lg font-bold text-[#1E293B] mt-1 mb-2">Page Not Found</h2>
      <p className="text-sm text-slate-500 max-w-sm mb-6">
        The page you are looking for does not exist or has been moved to a new URL.
      </p>
      <Link
        to="/"
        className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#4F7CAC] text-white text-xs font-semibold shadow-sm hover:bg-[#3E6591] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1.5" />
        Return to Home
      </Link>
    </div>
  );
};

