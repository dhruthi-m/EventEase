import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, Phone, MapPin, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E2E8F0] pt-14 pb-8" id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#4F7CAC] to-[#A78BFA] flex items-center justify-center text-white">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-[#1E293B]">
                Event<span className="text-[#4F7CAC]">Ease</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Smart Event Management System empowering organizers, venues, and vendors to orchestrate unforgettable experiences effortlessly.
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/events" className="hover:text-[#4F7CAC] transition-colors">Explore Events</Link></li>
              <li><Link to="/venues" className="hover:text-[#4F7CAC] transition-colors">Venues Directory</Link></li>
              <li><Link to="/vendors" className="hover:text-[#4F7CAC] transition-colors">Vendor Network</Link></li>
              <li><Link to="/catering" className="hover:text-[#4F7CAC] transition-colors">Catering Services</Link></li>
            </ul>
          </div>

          {/* Col 3: Role Portals */}
          <div>
            <h4 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider mb-4">Portals</h4>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li><Link to="/dashboard" className="hover:text-[#4F7CAC] transition-colors">Organizer Hub</Link></li>
              <li><Link to="/vendor/dashboard" className="hover:text-[#4F7CAC] transition-colors">Vendor Portal</Link></li>
              <li><Link to="/guest/dashboard" className="hover:text-[#4F7CAC] transition-colors">Guest Portal</Link></li>
              <li><Link to="/admin" className="hover:text-[#4F7CAC] transition-colors">Administrator Console</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact info */}
          <div>
            <h4 className="text-sm font-bold text-[#1E293B] uppercase tracking-wider mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-[#4F7CAC]" />
                <span>support@eventease.com</span>
              </li>
              <li className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-[#4F7CAC]" />
                <span>+1 (800) 555-EASE</span>
              </li>
              <li className="flex items-start space-x-2.5">
                <MapPin className="w-4 h-4 text-[#4F7CAC] flex-shrink-0 mt-0.5" />
                <span>100 Innovation Plaza, Silicon Way, CA 94016</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} EventEase Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6 mt-4 sm:mt-0">
            <span className="flex items-center">
              Built with <Heart className="w-3.5 h-3.5 text-rose-500 mx-1 fill-rose-500" /> for seamless events
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

