USE eventease;

-- Clear existing data if necessary (in proper FK order)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE expenses;
TRUNCATE TABLE tasks;
TRUNCATE TABLE schedules;
TRUNCATE TABLE event_catering;
TRUNCATE TABLE catering_services;
TRUNCATE TABLE guests;
TRUNCATE TABLE event_vendors;
TRUNCATE TABLE vendors;
TRUNCATE TABLE events;
TRUNCATE TABLE venues;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users (passwords: admin123, organizer123, vendor123, guest123)
INSERT INTO users (id, name, email, phone, password, role, status) VALUES
(1, 'System Administrator', 'admin@eventease.com', '+1-555-0100', '$2a$10$5LEQHY8S1XWN.f5T7n/GBOMIW1HH5O7lQUDpKGPPJarVSPW0JxgL6', 'admin', 'active'),
(2, 'Eleanor Vance', 'organizer@eventease.com', '+1-555-0101', '$2a$10$0ImAKNZJTo.jKboopmfwDuK3GNgUxx7utGtvveQbSqpfPMZpzPHf6', 'organizer', 'active'),
(3, 'Marcus Sterling', 'vendor@eventease.com', '+1-555-0102', '$2a$10$oUozgg05qUs6CyUvxVHC7.D/dgS3NJ8IlPDz4sJk8XpiTxnV7.v/.', 'vendor', 'active'),
(4, 'Sophia Chen', 'guest@eventease.com', '+1-555-0103', '$2a$10$Em8tRe7NQMupIc5amLTlq.dbTUo7mM8jZKO1iJmfwDqIDEL478wOa', 'guest', 'active'),
(5, 'Liam Gallagher', 'liam@eventease.com', '+1-555-0104', '$2a$10$0ImAKNZJTo.jKboopmfwDuK3GNgUxx7utGtvveQbSqpfPMZpzPHf6', 'organizer', 'active');

-- 2. Venues
INSERT INTO venues (id, name, location, address, capacity, venue_type, rental_cost, contact_info, availability_status, image_url) VALUES
(1, 'Grand Horizon Ballroom', 'Downtown Metro', '100 Skyline Blvd, Suite 400', 600, 'Hotel Ballroom', 4500.00, 'events@grandhorizon.com | +1-555-2001', 'available', 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'),
(2, 'TechHub Conference Center', 'Silicon District', '42 Innovation Parkway', 1200, 'Conference Center', 8500.00, 'bookings@techhubcenter.org | +1-555-2002', 'available', 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80'),
(3, 'Serene Green Lawns', 'Westside Meadows', '88 Meadowland Way', 450, 'Outdoor Lawn', 3200.00, 'serene@greenlawns.com | +1-555-2003', 'available', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80'),
(4, 'Royal Crystal Banquet', 'Uptown Galleria', '12 Royal Crescent', 350, 'Banquet Hall', 2800.00, 'info@royalcrystal.com | +1-555-2004', 'available', 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=80'),
(5, 'Metro Civic Auditorium', 'City Center', '500 Civic Center Plaza', 2000, 'Auditorium', 12000.00, 'manager@metroauditorium.gov | +1-555-2005', 'available', 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80');

-- 3. Events
INSERT INTO events (id, organizer_id, venue_id, name, description, category, event_date, start_time, end_time, expected_guests, budget, image_url, status) VALUES
(1, 2, 2, 'Global Tech Innovators Summit 2026', 'Premier annual gathering of technology executives, founders, and engineers showcasing modern AI innovations.', 'Conferences', '2026-11-20', '09:00:00', '18:00:00', 800, 35000.00, 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80', 'Upcoming'),
(2, 2, 1, 'Samantha & Liam Royal Wedding', 'An elegant evening celebrating the matrimony of Samantha & Liam with dining, live orchestra and dancing.', 'Weddings', '2026-12-05', '16:00:00', '23:30:00', 350, 48000.00, 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80', 'Planning'),
(3, 2, 3, 'National Collegiate Cultural Fest', 'Inter-collegiate battle of bands, dance drama, fine arts exhibits and musical showcases.', 'Cultural Events', '2026-11-28', '10:00:00', '21:00:00', 500, 18000.00, 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80', 'Upcoming'),
(4, 2, 4, 'Vanguard Quarterly Leadership Gala', 'Executive networking, awards recognition and keynote presentations for corporate leadership.', 'Corporate Events', '2026-10-15', '18:30:00', '22:30:00', 200, 15000.00, 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80', 'Completed'),
(5, 5, 3, 'Oliver 30th Milestone Birthday', 'Intimate tropical-themed outdoor sunset celebration with close friends, cocktails and DJ.', 'Birthday Parties', '2026-12-18', '17:00:00', '23:00:00', 120, 8500.00, 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80', 'Planning');

-- 4. Vendors
INSERT INTO vendors (id, user_id, name, category, contact_person, phone, email, address, service_description, pricing, availability_status) VALUES
(1, 3, 'Prism Lens Photography & Cinema', 'Photography', 'Marcus Sterling', '+1-555-3001', 'vendor@eventease.com', '74 Studio Way, West Arts District', 'High-end event photography, 4K multi-camera video recording, drone coverage and photo booths.', 2500.00, 'available'),
(2, NULL, 'Bloom & Blossom Floral & Decor', 'Decoration', 'Elena Rostova', '+1-555-3002', 'decor@bloomblossom.com', '12 Floral Lane, Garden Plaza', 'Luxury floral installations, bespoke backdrops, thematic stage design and ambient lighting.', 3200.00, 'available'),
(3, NULL, 'Sonic Pulse Audio & Stage Lighting', 'Sound and Lighting', 'David Kim', '+1-555-3003', 'dave@sonicpulsepro.com', '99 Ampere Road', 'Concert-grade line array sound, intelligent beam lighting, wireless microphones and technical crew.', 4000.00, 'available'),
(4, NULL, 'StarBeat Live Orchestra & DJ', 'Entertainment', 'Julian Vance', '+1-555-3004', 'booking@starbeatlive.com', '21 Rhythm Blvd', 'Versatile 6-piece live band, world-class DJ sets, MC hosting and sound transitions.', 3000.00, 'available'),
(5, NULL, 'Royal Glide Chauffeur & Coaches', 'Transportation', 'Arthur Pendelton', '+1-555-3005', 'dispatch@royalglide.com', '500 Airport Gateway', 'Luxury Mercedes Sprinters, VIP sedans, and 50-passenger executive shuttle coaches.', 1800.00, 'available'),
(6, NULL, 'Apex Event Gear & Stage Rentals', 'Equipment Rental', 'Carlos Mendez', '+1-555-3006', 'rentals@apexstage.com', '33 Industrial Park Way', 'Modular stages, LED display walls, podiums, stanchions and generators.', 2200.00, 'available');

-- 5. Event Vendors
INSERT INTO event_vendors (id, event_id, vendor_id, service_notes, booking_cost, booking_status) VALUES
(1, 1, 1, 'Full day conference photography + highlight reel', 2500.00, 'Confirmed'),
(2, 1, 3, 'Main auditorium audio, stage lights and lavalier mics', 4200.00, 'Confirmed'),
(3, 1, 6, '8x4m 4K LED backdrop screen and stage riser', 2400.00, 'Confirmed'),
(4, 2, 1, 'Wedding ceremony, portraits & reception video', 2800.00, 'Confirmed'),
(5, 2, 2, 'Fairytale floral arch, candlelit tables and stage backdrop', 3800.00, 'Pending'),
(6, 2, 4, 'Acoustic duo for ceremony + 6-piece band for party', 3200.00, 'Confirmed'),
(7, 3, 3, 'Battle of bands concert sound setup', 3500.00, 'Confirmed'),
(8, 3, 4, 'Guest celebrity DJ set', 1500.00, 'Pending');

-- 6. Guests
INSERT INTO guests (id, user_id, event_id, name, email, phone, invitation_status, attendance_status) VALUES
(1, 4, 1, 'Sophia Chen', 'guest@eventease.com', '+1-555-0103', 'Registered', 'Attending'),
(2, NULL, 1, 'Dr. Aris Thorne', 'athorne@neurotech.io', '+1-555-4001', 'Registered', 'Attending'),
(3, NULL, 1, 'Maya Lin', 'mlin@designcore.com', '+1-555-4002', 'Registered', 'Attending'),
(4, NULL, 1, 'Jordan Smith', 'jsmith@cloudmesh.com', '+1-555-4003', 'Invited', 'Registered'),
(5, NULL, 1, 'Clara Oswald', 'clara@tardisventures.co', '+1-555-4004', 'Registered', 'Attending'),
(6, NULL, 2, 'Victoria Sterling', 'victoria@sterlingholdings.com', '+1-555-4005', 'Registered', 'Attending'),
(7, NULL, 2, 'James Watson', 'watson@bakerst.org', '+1-555-4006', 'Registered', 'Attending'),
(8, NULL, 2, 'Emily Bennett', 'emily.b@gmail.com', '+1-555-4007', 'Invited', 'Not Attending'),
(9, NULL, 3, 'Lucas Brown', 'lbrown@stateuniv.edu', '+1-555-4008', 'Registered', 'Attending'),
(10, NULL, 3, 'Aria Montgomery', 'aria@collegelife.edu', '+1-555-4009', 'Registered', 'Attending'),
(11, 4, 2, 'Sophia Chen', 'guest@eventease.com', '+1-555-0103', 'Invited', 'Attending');

-- 7. Catering Services
INSERT INTO catering_services (id, provider_name, package_name, menu_details, dietary_option, cost_per_person, contact_info) VALUES
(1, 'Gourmet Artisans Culinary', 'Executive Summit Buffet', 'Artisan salads, grilled salmon, herb-crusted chicken, quinoa pilaf, assorted tartlets, fresh juices and espresso bar.', 'Mixed Menu', 45.00, 'chef@gourmetartisans.com | +1-555-5001'),
(2, 'Le Grand Royale Catering', 'Luxury 5-Course Plated Banquet', 'Canapés on arrival, lobster bisque, filet mignon or wild mushroom risotto, chocolate ganache dome, wine pairing.', 'Non-Vegetarian', 85.00, 'banquets@grandroyale.com | +1-555-5002'),
(3, 'Verdant Earth Plant-Based Kitchen', 'Pure Green Harvest Feast', 'Organic farm bowls, butternut squash ravioli, crispy cauliflower steaks, vegan cheesecake, mocktails.', 'Vegan', 40.00, 'green@verdantearth.org | +1-555-5003'),
(4, 'Saffron & Spice Fine Dining', 'Royal Heritage Vegetarian Feast', 'Paneer tikka, rich dal makhani, Kashmiri pulao, naan baskets, gulab jamun with rabdi, masala chai.', 'Vegetarian', 38.00, 'info@saffronspice.com | +1-555-5004');

-- 8. Event Catering
INSERT INTO event_catering (id, event_id, catering_service_id, expected_guest_count, total_estimated_cost, special_requests, status) VALUES
(1, 1, 1, 800, 36000.00, 'Provide nut-free dessert station and continuous coffee bar.', 'Confirmed'),
(2, 2, 2, 350, 29750.00, 'Champagne toast at 19:30 sharp. Gluten-free alternative for 25 guests.', 'Confirmed'),
(3, 3, 4, 450, 17100.00, 'High-energy snacks and finger food during evening concert.', 'Pending'),
(4, 5, 3, 120, 4800.00, 'Sunset cocktail pairings and miniature vegan sliders.', 'Confirmed');

-- 9. Schedules
INSERT INTO schedules (id, event_id, activity_title, description, schedule_date, start_time, end_time, location_or_stage) VALUES
(1, 1, 'Registration & Welcome Coffee', 'Badge pickup, breakfast buffet and networking at the grand foyer.', '2026-11-20', '08:30:00', '09:30:00', 'Foyer & Registration Desk'),
(2, 1, 'Keynote: The Frontier of Intelligent Agents', 'Opening keynote by industry luminaries discussing autonomous workflows.', '2026-11-20', '09:30:00', '10:45:00', 'Main Auditorium Stage A'),
(3, 1, 'Technical Deep Dive & Panel Discussion', 'Breakout sessions covering distributed backend architecture and low latency.', '2026-11-20', '11:00:00', '12:30:00', 'Hall B & C'),
(4, 1, 'Executive Networking Lunch', 'Full-course networking lunch with industry mentors and sponsors.', '2026-11-20', '12:30:00', '14:00:00', 'Dining Pavilion'),
(5, 1, 'Afternoon Showcase & Startup Pitches', 'Top 10 venture-backed startups live pitching on main stage.', '2026-11-20', '14:00:00', '16:30:00', 'Main Auditorium Stage A'),
(6, 1, 'Closing Remarks & Cocktail Reception', 'Award ceremony followed by ambient music, drinks and networking.', '2026-11-20', '16:30:00', '18:00:00', 'Sunset Terrace'),
(7, 2, 'Wedding Ceremony Processional', 'Processional of bridal party and exchange of vows under floral arch.', '2026-12-05', '16:30:00', '17:30:00', 'Rose Garden Altar'),
(8, 2, 'Cocktail Hour & Violin Duet', 'Passed hors d''oeuvres, champagne tower and live string music.', '2026-12-05', '17:30:00', '19:00:00', 'Crystal Terrace'),
(9, 2, 'Grand Dinner & First Dance', '5-Course plated dinner, speeches, toasts and couple''s first dance.', '2026-12-05', '19:00:00', '21:30:00', 'Grand Ballroom'),
(10, 2, 'Live Band Party & Late-Night Bites', 'High energy dance floor with StarBeat Live Band.', '2026-12-05', '21:30:00', '23:30:00', 'Grand Ballroom');

-- 10. Tasks
INSERT INTO tasks (id, event_id, title, description, assigned_person, due_date, priority, status) VALUES
(1, 1, 'Finalize Keynote Speaker Slides', 'Review deck submissions, check 16:9 aspect ratios and test clicker hardware.', 'Eleanor Vance', '2026-11-15', 'High', 'In Progress'),
(2, 1, 'Print Attendee Badges and Lanyards', 'Batch export registered guest list and coordinate with commercial print vendor.', 'Jordan Smith', '2026-11-17', 'Medium', 'Pending'),
(3, 1, 'Soundcheck & Video Wall Calibration', 'Perform complete mic frequency scan and test 4K LED playback on stage.', 'David Kim', '2026-11-19', 'High', 'Pending'),
(4, 2, 'Confirm Floral Color Palette & Cake', 'Meet with Bloom & Blossom to verify pastel blush and white peony selections.', 'Eleanor Vance', '2026-11-22', 'High', 'Completed'),
(5, 2, 'Finalize Seating Chart & Placecards', 'Group family and friends into 35 banquet round tables.', 'Samantha R.', '2026-11-29', 'Medium', 'In Progress'),
(6, 3, 'Obtain Campus Sound Permits', 'Submit acoustic decibel clearance to university student affairs board.', 'Lucas Brown', '2026-11-20', 'Low', 'Completed'),
(7, 5, 'Curate DJ Playlist & Signature Cocktail', 'Send list of 90s/00s dance anthems and approve pineapple jalapeno margarita recipe.', 'Oliver Queen', '2026-12-10', 'Low', 'Pending');

-- 11. Expenses
INSERT INTO expenses (id, event_id, category, title, amount, expense_date, notes) VALUES
(1, 1, 'Venue', 'TechHub Convention Deposit', 8500.00, '2026-09-01', '50% venue deposit paid via wire transfer'),
(2, 1, 'Catering', 'Catering Deposit & Tasting Fee', 12000.00, '2026-09-15', 'Initial deposit for 800 guests catering'),
(3, 1, 'Vendor', 'Stage & Sound Equipment Down Payment', 4000.00, '2026-09-20', 'Sonic Pulse booking fee'),
(4, 1, 'Marketing', 'Digital Ads & Promotional Banners', 2500.00, '2026-10-05', 'Targeted social media promotion'),
(5, 1, 'Logistics', 'Attendee Lanyards & Badges', 850.00, '2026-10-10', 'RFID badges and printed lanyards'),
(6, 2, 'Venue', 'Grand Horizon Ballroom Hall Rental', 4500.00, '2026-08-10', 'Full venue rental for wedding Saturday'),
(7, 2, 'Decoration', 'Bloom & Blossom Centerpieces Advance', 1900.00, '2026-08-25', 'Advance payment for custom floral arrangements'),
(8, 2, 'Vendor', 'StarBeat Live Orchestra Booking', 3000.00, '2026-09-02', 'Performance fee for wedding reception'),
(9, 3, 'Venue', 'Meadowland Lawn Maintenance & Permit', 1200.00, '2026-10-01', 'City park permit and setup fee');

-- 12. Notifications
INSERT INTO notifications (id, user_id, event_id, type, title, message, is_read) VALUES
(1, 2, 1, 'registration', 'New Guest Registration', 'Sophia Chen has registered for "Global Tech Innovators Summit 2026".', FALSE),
(2, 2, 1, 'upcoming_event', 'Upcoming Event Alert', '"Global Tech Innovators Summit 2026" is scheduled in 15 days.', FALSE),
(3, 2, 1, 'task_reminder', 'High Priority Task Due Soon', '"Finalize Keynote Speaker Slides" is due on 2026-11-15.', FALSE),
(4, 2, 2, 'vendor_status', 'Vendor Booking Confirmed', 'StarBeat Live Orchestra has confirmed their booking for "Samantha & Liam Royal Wedding".', TRUE),
(5, 3, 1, 'booking_request', 'New Booking Request', 'You have been assigned to provide Photography services for "Global Tech Innovators Summit 2026".', FALSE),
(6, 4, 1, 'event_reminder', 'Event Registration Confirmed', 'You are registered for "Global Tech Innovators Summit 2026" on Nov 20, 2026.', FALSE);

