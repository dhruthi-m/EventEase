import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Layouts
import { MainLayout } from './layouts/MainLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { OrganizerDashboard } from './pages/OrganizerDashboard';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { CreateEventPage } from './pages/CreateEventPage';
import { VenuesPage } from './pages/VenuesPage';
import { VendorsPage } from './pages/VendorsPage';
import { GuestsPage } from './pages/GuestsPage';
import { CateringPage } from './pages/CateringPage';
import { SchedulePage } from './pages/SchedulePage';
import { TasksPage } from './pages/TasksPage';
import { BudgetPage } from './pages/BudgetPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { VendorDashboard } from './pages/VendorDashboard';
import { GuestDashboard } from './pages/GuestDashboard';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing Pages with MainLayout */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          {/* Authentication Pages */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes inside DashboardLayout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Profile accessible to all authenticated users */}
              <Route path="/profile" element={<ProfilePage />} />

              {/* Events & Venues accessible to all authenticated users */}
              <Route path="/events" element={<EventsPage />} />
              <Route path="/events/:id" element={<EventDetailPage />} />
              <Route path="/venues" element={<VenuesPage />} />

              {/* Organizer and Admin Only Routes */}
              <Route element={<ProtectedRoute allowedRoles={['organizer', 'admin']} />}>
                <Route path="/dashboard" element={<OrganizerDashboard />} />
                <Route path="/events/create" element={<CreateEventPage />} />
                <Route path="/vendors" element={<VendorsPage />} />
                <Route path="/guests" element={<GuestsPage />} />
                <Route path="/catering" element={<CateringPage />} />
                <Route path="/schedule" element={<SchedulePage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/budget" element={<BudgetPage />} />
              </Route>

              {/* Vendor Portal */}
              <Route element={<ProtectedRoute allowedRoles={['vendor', 'admin']} />}>
                <Route path="/vendor/dashboard" element={<VendorDashboard />} />
              </Route>

              {/* Guest Portal */}
              <Route element={<ProtectedRoute allowedRoles={['guest', 'admin']} />}>
                <Route path="/guest/dashboard" element={<GuestDashboard />} />
              </Route>

              {/* Admin Console */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Route>
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

