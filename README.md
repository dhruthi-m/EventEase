# EventEase – Smart Event Management System

**EventEase** is a modern, full-stack event management web application built for event organizers, venues, service vendors, and attendees. It features end-to-end event planning, conflict-free venue reservations, a vendor marketplace, real-time guest RSVP tracking, smart catering budget calculation, interactive scheduling calendars, task management, expense auditing, and an administrative control center.

---

## 1. Technology Stack

### Frontend
- **React.js (Vite)** – High performance frontend architecture
- **Tailwind CSS** – Custom light-themed styling matching brand specs
- **React Router (v6)** – Protected client-side routing & role guards
- **Lucide React** – Clean, modern UI iconography
- **Recharts** – Interactive analytics charts (monthly distribution, budget breakdown)
- **Axios** – HTTP client with JWT interceptors

### Backend
- **Node.js & Express.js** – RESTful API architecture
- **JWT (JSON Web Tokens)** – Secure session authorization & state persistence
- **bcryptjs** – Strong salted password hashing
- **CORS & Dotenv** – Cross-origin resource sharing & environment configuration

### Database
- **MySQL 8.0** – Relational schema with normalized tables, foreign key constraints (`ON DELETE CASCADE`), indexes, and transactional integrity
- Database Name: `eventease`
- Tables:
  1. `users` – Administrators, Organizers, Vendors, and Guests
  2. `venues` – Capacities, locations, rental costs, and availability
  3. `events` – Event details, dates, categories, budget, and statuses
  4. `vendors` – Service providers, pricing, and contact info
  5. `event_vendors` – Event vendor contracts and booking statuses
  6. `guests` – Attendee RSVPs, invitation statuses, and headcounts
  7. `catering_services` – Catering packages, dietary options, cost-per-person
  8. `event_catering` – Event catering bookings with automated cost calculations
  9. `schedules` – Timelines, stages, and collision prevention
  10. `tasks` – Action items, priority levels, deadlines, and completion tracking
  11. `expenses` – Budget vs actual expenditure across categories
  12. `notifications` – In-app alerts, reminders, and booking notifications

---

## 2. Default Demo Accounts

All accounts come pre-configured with sample records:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@eventease.com` | `admin123` | Full administrative console, user management, moderation |
| **Event Organizer** | `organizer@eventease.com` | `organizer123` | Full event creation, venue booking, catering, budgets, tasks |
| **Vendor Partner** | `vendor@eventease.com` | `vendor123` | Vendor dashboard, accept/decline booking requests |
| **Guest Attendee** | `guest@eventease.com` | `guest123` | Browse public events, RSVP tickets, cancel passes |

---

## 3. Quick Start Installation & Execution

### Step 1: Configure MySQL Database Credentials
Open `backend/.env` and specify your local MySQL root password:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=eventease_super_secret_jwt_key_2026_secured
JWT_EXPIRES_IN=7d

# MySQL Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=eventease
```

### Step 2: Initialize Database & Seed Sample Records
Run the automated schema and seed script:
```powershell
cd backend
npm run init-db
```
This automatically:
- Creates the `eventease` database
- Executes `backend/db/schema.sql` (12 relational tables)
- Executes `backend/db/seed.sql` (pre-seeded events, venues, vendors, guests, schedules, tasks, expenses)

### Step 3: Start the Backend API Server
```powershell
cd backend
npm start
```
The backend will launch at `http://localhost:5000`.

### Step 4: Start the Frontend Application
In a separate terminal window:
```powershell
cd frontend
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

---

## 4. Key Features & Highlights

- **Light Theme Visual Palette**: Pure white (`#FFFFFF`) with secondary slate (`#F8FAFC`), soft blue (`#4F7CAC`), lavender (`#A78BFA`), and teal (`#14B8A6`).
- **Conflict Prevention Engine**: Prevents double-booking venues or stage locations during overlapping event times.
- **Automated Catering Calculator**: Calculates total estimated catering costs automatically (`cost_per_person * expected_guests`) and auto-records line items into the event expense ledger.
- **Dynamic Live Dashboards**: All KPI numbers, Recharts monthly bar charts, category pie charts, and task progress bars are dynamically computed directly from the relational database.
- **Role-Based Routing**: Strict permission checks protect sensitive Organizer and Admin pages while providing streamlined experiences for Guests and Vendors.

