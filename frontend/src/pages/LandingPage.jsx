import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Users,
  MapPin,
  Utensils,
  DollarSign,
  Clock,
  Star,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import { Badge } from '../components/Badge';

export const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/events?limit=3');
        if (res.data.success) {
          setFeaturedEvents(res.data.data.slice(0, 3));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="space-y-24 pb-20">
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 overflow-hidden bg-gradient-to-b from-slate-50/80 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200/60 text-[#4F7CAC] text-xs font-semibold shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Event Management Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1E293B] tracking-tight leading-[1.15]">
                Plan Better. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4F7CAC] via-[#A78BFA] to-[#14B8A6]">
                  Celebrate Bigger.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                EventEase delivers an all-in-one smart system for organizers, venues, and vendors.
                From seamless guest RSVPs to intelligent catering calculations, schedule timelines, and budget tracking—coordinate every milestone with absolute ease.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-white bg-[#4F7CAC] hover:bg-[#3E6591] rounded-2xl shadow-lg shadow-[#4F7CAC]/25 transition-all duration-200"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold text-[#1E293B] bg-slate-100 hover:bg-slate-200/80 rounded-2xl transition-all duration-200"
                >
                  <span>Live Demo Login</span>
                </Link>
              </div>

              {/* Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] text-center lg:text-left">
                <div>
                  <h4 className="text-2xl font-bold text-[#1E293B]">100%</h4>
                  <p className="text-xs text-slate-500 font-medium">Relational Data</p>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-[#1E293B]">12+</h4>
                  <p className="text-xs text-slate-500 font-medium">Core Modules</p>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-[#1E293B]">Zero</h4>
                  <p className="text-xs text-slate-500 font-medium">Booking Clashes</p>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Glow backdrop */}
                <div className="absolute -inset-4 bg-gradient-to-r from-[#4F7CAC]/20 to-[#A78BFA]/20 rounded-3xl blur-2xl opacity-70" />

                {/* Main showcase container */}
                <div className="relative rounded-3xl bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden p-3 sm:p-5">
                  <img
                    src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80"
                    alt="Event Showcase"
                    className="w-full h-64 sm:h-72 object-cover rounded-2xl"
                  />

                  {/* Floating feature pills */}
                  <div className="absolute top-8 left-8 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-lg border border-[#E2E8F0] flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#14B8A6] flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#1E293B]">Live RSVP Sync</p>
                      <p className="text-[10px] text-slate-500">Instant confirmation</p>
                    </div>
                  </div>

                  <div className="absolute bottom-8 right-8 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-[#E2E8F0] flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-xl bg-[#4F7CAC]/10 text-[#4F7CAC] flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1E293B]">Conflict-Free Venues</p>
                      <p className="text-[10px] text-slate-500">Automated scheduling checks</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4F7CAC] bg-blue-50 px-3 py-1 rounded-full border border-blue-200/50">
            Comprehensive Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B]">
            Engineered for Flawless Events
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Everything your organization needs in one integrated ecosystem. No more scattered spreadsheets or missed vendor deadlines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: 'Event Creation & Lifecycle',
              desc: 'From initial planning to post-event wrapup, categorize events, assign budgets, track status tags, and maintain timeline control.',
              icon: Calendar,
              color: '#4F7CAC'
            },
            {
              title: 'Conflict-Free Venues',
              desc: 'Manage halls, auditoriums and lawns with capacity safeguards. Automatic overlap checks prevent costly double bookings.',
              icon: MapPin,
              color: '#14B8A6'
            },
            {
              title: 'Vendor Marketplace & Booking',
              desc: 'Coordinate photographers, decorators, sound engineers, and entertainment teams with confirmed contract tracking.',
              icon: Users,
              color: '#A78BFA'
            },
            {
              title: 'Smart Catering Management',
              desc: 'Select packages, record custom dietary requirements, and automatically calculate total costs based on guest headcounts.',
              icon: Utensils,
              color: '#4F7CAC'
            },
            {
              title: 'Timeline & Calendar',
              desc: 'View daily, weekly, and monthly schedules. Stage management prevents acoustic and stage conflicts across keynotes.',
              icon: Clock,
              color: '#14B8A6'
            },
            {
              title: 'Precision Budget Tracking',
              desc: 'Allocate total budgets and categorize real expenses across venues, catering, vendors, and logistics with live visual charts.',
              icon: DollarSign,
              color: '#A78BFA'
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-7 shadow-sm hover:shadow-md transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: `${feat.color}15`, color: feat.color }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1E293B] mb-2">{feat.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. How It Works Section */}
      <section id="how-it-works" className="bg-[#F8FAFC] py-20 border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#14B8A6] bg-teal-50 px-3 py-1 rounded-full border border-teal-200/50">
              Simple 4-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B]">How EventEase Works</h2>
            <p className="text-slate-600 text-sm sm:text-base">
              A streamlined workflow designed to take the stress out of event organization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Create Your Event',
                desc: 'Define date, times, category, expected headcount, and set your target budget.'
              },
              {
                step: '02',
                title: 'Reserve Venue & Vendors',
                desc: 'Select suitable verified venues and assign service providers with automatic conflict detection.'
              },
              {
                step: '03',
                title: 'Manage Guests & Catering',
                desc: 'Send invitations, receive real-time RSVPs, and lock in precise dietary food packages.'
              },
              {
                step: '04',
                title: 'Execute Seamlessly',
                desc: 'Track tasks, monitor stage timelines, and keep expenses balanced with instant notifications.'
              }
            ].map((step, idx) => (
              <div key={idx} className="relative bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-sm">
                <span className="text-3xl font-extrabold text-[#4F7CAC]/25">{step.step}</span>
                <h3 className="text-base font-bold text-[#1E293B] mt-2 mb-1.5">{step.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Testimonials Section */}
      <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#A78BFA] bg-purple-50 px-3 py-1 rounded-full border border-purple-200/50">
            Trusted by Leaders
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B]">Loved by Organizers</h2>
          <p className="text-slate-600 text-sm sm:text-base">
            See how coordinators deliver world-class corporate summits, weddings, and festivals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              name: 'Eleanor Vance',
              role: 'Senior Event Producer, Nova Events',
              quote: 'EventEase transformed how our agency handles multi-day conferences. Venue conflict checks alone saved us dozens of coordination headaches.',
              stars: 5
            },
            {
              name: 'Marcus Sterling',
              role: 'Director, Prism Lens Photography',
              quote: 'As a vendor, having a dedicated portal where I can accept booking requests and view event stage timing keeps our technical crew in sync.',
              stars: 5
            },
            {
              name: 'Dr. Aris Thorne',
              role: 'Conference Chair, Tech Innovators',
              quote: 'The catering calculator and live budget breakdown made financial reporting completely transparent to our executive committee.',
              stars: 5
            }
          ].map((t, idx) => (
            <div key={idx} className="bg-white p-7 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-1 text-amber-400 mb-4">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 italic leading-relaxed mb-6">"{t.quote}"</p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-sm font-bold text-[#1E293B]">{t.name}</h4>
                <p className="text-xs text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#4F7CAC] via-[#3E6591] to-[#1E293B] p-8 sm:p-14 text-white shadow-xl text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to create your next memorable event?
            </h2>
            <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
              Join thousands of planners who coordinate high-impact corporate summits, weddings, and college galas effortlessly.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center px-7 py-3.5 text-base font-bold text-[#1E293B] bg-white hover:bg-slate-100 rounded-2xl shadow-md transition-all flex-shrink-0"
          >
            <span>Create Your Free Account</span>
            <ChevronRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

