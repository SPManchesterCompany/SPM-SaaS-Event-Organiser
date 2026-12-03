-- EventBook — Event Organiser SaaS — seed data
-- Mirrors backend/src/seed.js exactly (the server seeds itself on first
-- start; this file is the reviewable SQL equivalent). Run schema.sql
-- first, then this file. Staff passwords are scrypt hashes for:
--   nia.patel@eventbook.co.uk  / Events2026!   (organiser)
--   tom.reilly@eventbook.co.uk / Tickets2026!  (box-office)
--   jade.okafor@eventbook.co.uk / Door2026!    (door)
-- Ticket codes (EBT-…) are unique per ticket unit; booking references
-- are EB-……. The Warehouse Disco Early Bird tier is fully sold
-- (100/100) so both capacity states are visible from the first sign-in.

-- staff_users (3 rows)
INSERT INTO staff_users (id, full_name, email, phone, role, password_hash, created_at) VALUES (1, 'Nia Patel', 'nia.patel@eventbook.co.uk', '07700 900214', 'organiser', '3c4ac2d4f07e31449ee0848af4453cbd:73ecf8ef00e522f8e0e959a2e4aa80f8cb1f691e684dc41bee12069345d9558c40ebf4bce46a6d2c10bb9dda748f5550a45feabbc5a05a2aae4d30dfc4552e53', '2026-11-11 15:49:20');
INSERT INTO staff_users (id, full_name, email, phone, role, password_hash, created_at) VALUES (2, 'Tom Reilly', 'tom.reilly@eventbook.co.uk', '07700 900315', 'box-office', 'c05ee0820897042f555ed06461183d5a:40972ac9917976aaa383c0889b3131f827d50420835ed47080e9b51f1c61ef348b3d4899677a0a3a3eeaca7fba3bc746c9958304d1f4aa9e33d0a27bf85633be', '2026-11-11 15:49:21');
INSERT INTO staff_users (id, full_name, email, phone, role, password_hash, created_at) VALUES (3, 'Jade Okafor', 'jade.okafor@eventbook.co.uk', '07700 900416', 'door', '1ca5690ef32db13c978fac10e63a13e4:e45e97e414fc7b05b01140b27e59da8387ffee291e00953bdc41e7f6628ecdb7248c89e37b2d1730d24759d35be63bcfeec27a3d08b43ab63f8adb944448c517', '2026-11-11 15:49:21');

-- categories (7 rows)
INSERT INTO categories (id, name, slug, sort_order) VALUES (1, 'Live Music', 'live-music', 1);
INSERT INTO categories (id, name, slug, sort_order) VALUES (2, 'Comedy', 'comedy', 2);
INSERT INTO categories (id, name, slug, sort_order) VALUES (3, 'Food & Drink', 'food-drink', 3);
INSERT INTO categories (id, name, slug, sort_order) VALUES (4, 'Family', 'family', 4);
INSERT INTO categories (id, name, slug, sort_order) VALUES (5, 'Theatre', 'theatre', 5);
INSERT INTO categories (id, name, slug, sort_order) VALUES (6, 'Nightlife', 'nightlife', 6);
INSERT INTO categories (id, name, slug, sort_order) VALUES (7, 'Markets', 'markets', 7);

-- venues (6 rows)
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (1, 'Band on the Wall', 'Northern Quarter', '25 Swan Street, Northern Quarter', 'M4 6JZ', 450, 'Manchester''s legendary live music room — a lovingly restored Victorian venue with a copper-lined main room and superb sightlines.', 'Step-free entrance on Swan Street, accessible viewing platform, nearest tram: Shudehill (2 min).', 1);
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (2, 'The Laughter Loft', 'Deansgate', '12 Peter Street, Deansgate', 'M2 5QR', 220, 'A basement comedy club under Deansgate with cabaret seating and a low stage.', 'Lift access from street level, nearest tram: St Peter''s Square (3 min).', 1);
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (3, 'Chorlton Green Hall', 'Chorlton', '55 Beech Road, Chorlton', 'M21 9EL', 300, 'A community hall on Beech Road turned all-purpose arts space.', 'Fully step-free, hearing loop fitted, nearest tram: Chorlton (6 min).', 1);
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (4, 'The Quays Stage', 'Salford Quays', 'MediaCity Piazza, Salford Quays', 'M50 2EQ', 800, 'An open-air stage on the MediaCity piazza facing the water.', 'Open-air step-free piazza, accessible toilets on site, nearest tram: MediaCityUK (1 min).', 1);
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (5, 'Northern Quarter Food Yard', 'Northern Quarter', '8 Thomas Street, Northern Quarter', 'M4 1EU', 350, 'A covered yard of independent street-food traders, natural wine and DJs.', 'Step-free yard entrance, nearest tram: Market Street (4 min).', 1);
INSERT INTO venues (id, name, area, address, postcode, capacity, description, access_info, active) VALUES (6, 'Canvas Ancoats', 'Ancoats', '41 Blossom Street, Ancoats', 'M4 6BF', 500, 'A converted Ancoats warehouse split between a black-box theatre and a raw club space.', 'Step-free throughout, accessible platform in the club room, nearest tram: New Islington (5 min).', 1);

-- events (6 rows)
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (1, 'Indie Nights: The Ferns + Velvet Parade', 1, 1, 'Two of Manchester''s most talked-about guitar bands share the Band on the Wall stage for one night.', '2026-11-20', '19:30', '19:00', '23:00', '14+ (under-16s with an adult)', 1, 'published', 1, '2026-11-11 15:49:21');
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (2, 'Deansgate Comedy Friday', 2, 2, 'The Laughter Loft''s flagship Friday: four acts, one compere and the best seat in Deansgate.', '2026-11-27', '20:00', '19:15', '22:15', '18+', 1, 'published', 1, '2026-11-11 15:49:21');
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (3, 'Northern Quarter Street Food Market', 3, 5, 'Fourteen independent traders take over the Food Yard for a full Saturday.', '2026-11-28', '11:00', '11:00', '21:00', 'All ages', 1, 'published', 1, '2026-11-11 15:49:21');
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (4, 'Warehouse Disco: Coral Nights', 6, 6, 'Coral Nights returns to the Canvas club room: disco edits and house classics under the mirrorball. Early Bird sold out in a day.', '2026-12-04', '22:00', '22:00', '03:00', '18+', 1, 'published', 1, '2026-11-11 15:49:21');
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (5, 'Salford Quays Winter Lights Family Day', 4, 4, 'A full family day on the piazza as the Winter Lights switch on: lantern parade, storytelling tent and brass band.', '2026-12-06', '12:00', '12:00', '19:00', 'All ages', 1, 'published', 1, '2026-11-11 15:49:21');
INSERT INTO events (id, title, category_id, venue_id, description, event_date, start_time, doors_time, end_time, age_guidance, featured, status, created_by, created_at) VALUES (6, 'Chorlton Choir: Carols by Candlelight', 1, 3, 'Chorlton Choir''s candlelit Christmas concert in the Green Hall, raising funds for the hall''s roof appeal.', '2026-12-19', '18:30', '17:45', '20:30', 'All ages', 0, 'published', 1, '2026-11-11 15:49:21');

-- event_lineup (12 rows)
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (1, 1, 'Velvet Parade', 'Main Stage', '19:45', 'Opening set', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (2, 1, 'The Ferns', 'Main Stage', '21:00', 'Headline set', 2);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (3, 2, 'Priya Shah (compere)', 'Main Room', '20:00', '', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (4, 2, 'Headliner: Danny Mercer', 'Main Room', '21:45', 'Tour preview', 2);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (5, 3, 'Daytime DJs', 'Yard Stage', '12:00', '', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (6, 3, 'Trader tastings', 'Tasting Kitchen', '14:00', 'Bao folding masterclass', 2);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (7, 4, 'Residents: Coral Nights', 'Club Room', '22:00', 'All night long', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (8, 4, 'Guest: DJ Marigold', 'Club Room', '00:30', 'Disco edits set', 2);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (9, 5, 'Storytelling Tent', 'Piazza Tent', '12:30', 'Sessions every hour', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (10, 5, 'Lights Switch-On', 'Quays Stage', '17:15', 'The big moment', 2);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (11, 6, 'Chorlton String Quartet', 'Main Hall', '18:30', 'Opening set', 1);
INSERT INTO event_lineup (id, event_id, act_name, stage, set_time, note, sort_order) VALUES (12, 6, 'Chorlton Choir', 'Main Hall', '19:00', 'Carols by candlelight', 2);

-- ticket_tiers (15 rows)
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (1, 1, 'General Admission', 'Standing, main room', 1800, 120, 2, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (2, 1, 'Front Row Standing', 'First rows at the barrier', 2800, 40, 2, 2);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (3, 1, 'Concession', 'Students, over-60s and unwaged — ID on the door', 1400, 30, 1, 3);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (4, 2, 'Standard', 'Cabaret seating', 1500, 120, 2, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (5, 2, 'Premium Booth', 'Booth seating for the night', 2600, 24, 0, 2);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (6, 3, 'Entry', 'Free entry — booking skips the queue', 0, 300, 0, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (7, 3, 'Entry + Taster Tokens', 'Queue-skip entry plus five trader taster tokens', 1200, 150, 0, 2);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (8, 4, 'Early Bird', 'Entry before midnight', 1200, 100, 100, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (9, 4, 'General Release', 'Entry all night', 1800, 200, 4, 2);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (10, 4, 'Group of Four', 'Four entries on one ticket line', 6000, 25, 0, 3);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (11, 5, 'Adult', 'Full-day entry', 600, 400, 1, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (12, 5, 'Child (3-15)', 'Full-day entry, under-3s free', 300, 300, 0, 2);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (13, 5, 'Family (2 adults + 2 children)', 'One line covers the family', 1500, 100, 1, 3);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (14, 6, 'General Admission', 'Unreserved seating', 1200, 220, 0, 1);
INSERT INTO ticket_tiers (id, event_id, name, description, price_pence, capacity_total, capacity_sold, sort_order) VALUES (15, 6, 'Concession', 'Over-60s, students and unwaged', 800, 80, 0, 2);

-- bookings (6 rows)
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (1, 'EB-2B9FDD', 1, 'confirmed', 5000, 'Maya Rahman', 'maya.rahman@example.co.uk', 'online', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (2, 'EB-C749D9', 1, 'confirmed', 5600, 'Liam Doyle', 'liam.doyle@example.co.uk', 'online', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (3, 'EB-F9133C', 4, 'confirmed', 120000, 'Warehouse Disco Group', 'group@coralnights.example.co.uk', 'box-office', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (4, 'EB-A504C8', 4, 'confirmed', 7200, 'Sofia Bennett', 'sofia.bennett@example.co.uk', 'online', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (5, 'EB-3BA0DA', 5, 'confirmed', 2100, 'The Ahmed Family', 'ahmed.family@example.co.uk', 'online', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');
INSERT INTO bookings (id, reference, event_id, status, total_pence, attendee_name, attendee_email, channel, created_by, created_at, updated_at) VALUES (6, 'EB-74F548', 2, 'confirmed', 3000, 'Grace Okafor', 'grace.okafor@example.co.uk', 'box-office', 2, '2026-11-11 15:49:21', '2026-11-11 15:49:21');

-- booking_items (8 rows)
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (1, 1, 1, 2, 1800);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (2, 1, 3, 1, 1400);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (3, 2, 2, 2, 2800);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (4, 3, 8, 100, 1200);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (5, 4, 9, 4, 1800);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (6, 5, 13, 1, 1500);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (7, 5, 11, 1, 600);
INSERT INTO booking_items (id, booking_id, tier_id, quantity, unit_price_pence) VALUES (8, 6, 4, 2, 1500);

-- tickets (113 rows)
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (1, 1, 1, 'EBT-2B9FDD-FBE2', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (2, 1, 1, 'EBT-2B9FDD-08F4', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (3, 1, 3, 'EBT-2B9FDD-13FB', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (4, 2, 2, 'EBT-C749D9-AAEE', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (5, 2, 2, 'EBT-C749D9-B306', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (6, 3, 8, 'EBT-F9133C-E123', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (7, 3, 8, 'EBT-F9133C-9B70', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (8, 3, 8, 'EBT-F9133C-029C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (9, 3, 8, 'EBT-F9133C-9E65', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (10, 3, 8, 'EBT-F9133C-354C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (11, 3, 8, 'EBT-F9133C-35C5', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (12, 3, 8, 'EBT-F9133C-D4CD', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (13, 3, 8, 'EBT-F9133C-3B06', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (14, 3, 8, 'EBT-F9133C-660F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (15, 3, 8, 'EBT-F9133C-914A', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (16, 3, 8, 'EBT-F9133C-E7BA', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (17, 3, 8, 'EBT-F9133C-3567', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (18, 3, 8, 'EBT-F9133C-0E12', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (19, 3, 8, 'EBT-F9133C-773E', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (20, 3, 8, 'EBT-F9133C-260D', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (21, 3, 8, 'EBT-F9133C-2435', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (22, 3, 8, 'EBT-F9133C-0B1C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (23, 3, 8, 'EBT-F9133C-CCA7', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (24, 3, 8, 'EBT-F9133C-2D91', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (25, 3, 8, 'EBT-F9133C-F38B', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (26, 3, 8, 'EBT-F9133C-CF84', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (27, 3, 8, 'EBT-F9133C-F512', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (28, 3, 8, 'EBT-F9133C-9BC0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (29, 3, 8, 'EBT-F9133C-A15F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (30, 3, 8, 'EBT-F9133C-174F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (31, 3, 8, 'EBT-F9133C-236E', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (32, 3, 8, 'EBT-F9133C-2CC1', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (33, 3, 8, 'EBT-F9133C-840C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (34, 3, 8, 'EBT-F9133C-9BD8', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (35, 3, 8, 'EBT-F9133C-4A8E', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (36, 3, 8, 'EBT-F9133C-A1A6', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (37, 3, 8, 'EBT-F9133C-EB6B', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (38, 3, 8, 'EBT-F9133C-89F7', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (39, 3, 8, 'EBT-F9133C-348B', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (40, 3, 8, 'EBT-F9133C-B1B0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (41, 3, 8, 'EBT-F9133C-7714', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (42, 3, 8, 'EBT-F9133C-6F55', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (43, 3, 8, 'EBT-F9133C-5999', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (44, 3, 8, 'EBT-F9133C-2024', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (45, 3, 8, 'EBT-F9133C-87BC', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (46, 3, 8, 'EBT-F9133C-D61F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (47, 3, 8, 'EBT-F9133C-96A1', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (48, 3, 8, 'EBT-F9133C-619C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (49, 3, 8, 'EBT-F9133C-5658', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (50, 3, 8, 'EBT-F9133C-5B4D', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (51, 3, 8, 'EBT-F9133C-7583', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (52, 3, 8, 'EBT-F9133C-6E4F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (53, 3, 8, 'EBT-F9133C-D075', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (54, 3, 8, 'EBT-F9133C-ECF0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (55, 3, 8, 'EBT-F9133C-F993', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (56, 3, 8, 'EBT-F9133C-132C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (57, 3, 8, 'EBT-F9133C-DEA0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (58, 3, 8, 'EBT-F9133C-76A0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (59, 3, 8, 'EBT-F9133C-1AE0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (60, 3, 8, 'EBT-F9133C-35D5', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (61, 3, 8, 'EBT-F9133C-99EC', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (62, 3, 8, 'EBT-F9133C-F6C8', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (63, 3, 8, 'EBT-F9133C-5CF4', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (64, 3, 8, 'EBT-F9133C-8F93', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (65, 3, 8, 'EBT-F9133C-5D9D', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (66, 3, 8, 'EBT-F9133C-765E', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (67, 3, 8, 'EBT-F9133C-5CD2', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (68, 3, 8, 'EBT-F9133C-BA3C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (69, 3, 8, 'EBT-F9133C-3298', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (70, 3, 8, 'EBT-F9133C-C0FF', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (71, 3, 8, 'EBT-F9133C-C8A2', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (72, 3, 8, 'EBT-F9133C-C5C0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (73, 3, 8, 'EBT-F9133C-2E5F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (74, 3, 8, 'EBT-F9133C-61D4', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (75, 3, 8, 'EBT-F9133C-BBE0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (76, 3, 8, 'EBT-F9133C-08C4', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (77, 3, 8, 'EBT-F9133C-175D', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (78, 3, 8, 'EBT-F9133C-595F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (79, 3, 8, 'EBT-F9133C-5462', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (80, 3, 8, 'EBT-F9133C-0785', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (81, 3, 8, 'EBT-F9133C-6946', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (82, 3, 8, 'EBT-F9133C-55E9', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (83, 3, 8, 'EBT-F9133C-CD0B', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (84, 3, 8, 'EBT-F9133C-EB64', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (85, 3, 8, 'EBT-F9133C-4F10', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (86, 3, 8, 'EBT-F9133C-7E68', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (87, 3, 8, 'EBT-F9133C-66CA', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (88, 3, 8, 'EBT-F9133C-5E8C', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (89, 3, 8, 'EBT-F9133C-3A10', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (90, 3, 8, 'EBT-F9133C-A1D5', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (91, 3, 8, 'EBT-F9133C-7FA4', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (92, 3, 8, 'EBT-F9133C-31E3', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (93, 3, 8, 'EBT-F9133C-50E0', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (94, 3, 8, 'EBT-F9133C-4785', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (95, 3, 8, 'EBT-F9133C-8691', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (96, 3, 8, 'EBT-F9133C-EA2B', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (97, 3, 8, 'EBT-F9133C-7F9F', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (98, 3, 8, 'EBT-F9133C-6F53', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (99, 3, 8, 'EBT-F9133C-82C9', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (100, 3, 8, 'EBT-F9133C-4C54', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (101, 3, 8, 'EBT-F9133C-74A8', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (102, 3, 8, 'EBT-F9133C-8267', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (103, 3, 8, 'EBT-F9133C-0DE3', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (104, 3, 8, 'EBT-F9133C-DAE8', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (105, 3, 8, 'EBT-F9133C-4817', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (106, 4, 9, 'EBT-A504C8-E402', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (107, 4, 9, 'EBT-A504C8-7012', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (108, 4, 9, 'EBT-A504C8-FE79', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (109, 4, 9, 'EBT-A504C8-4720', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (110, 5, 13, 'EBT-3BA0DA-8BFD', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (111, 5, 11, 'EBT-3BA0DA-3D47', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (112, 6, 4, 'EBT-74F548-6AA2', 'valid', NULL, NULL, '2026-11-11 15:49:21');
INSERT INTO tickets (id, booking_id, tier_id, code, status, checked_in_at, checked_in_by, created_at) VALUES (113, 6, 4, 'EBT-74F548-6597', 'valid', NULL, NULL, '2026-11-11 15:49:21');

-- org_settings (9 rows)
INSERT INTO org_settings (key, value) VALUES ('organisation_name', 'Manchester Nights Collective');
INSERT INTO org_settings (key, value) VALUES ('organisation_email', 'hello@manchesternights.example.co.uk');
INSERT INTO org_settings (key, value) VALUES ('organisation_phone', '0161 496 0880');
INSERT INTO org_settings (key, value) VALUES ('payout_bank_name', 'Manchester Nights Collective Ltd');
INSERT INTO org_settings (key, value) VALUES ('payout_sort_code', '20-45-11');
INSERT INTO org_settings (key, value) VALUES ('payout_account_last4', '4821');
INSERT INTO org_settings (key, value) VALUES ('platform_fee_percent', '0');
INSERT INTO org_settings (key, value) VALUES ('checkin_opens_minutes', '90');
INSERT INTO org_settings (key, value) VALUES ('refund_policy', 'Full refund up to 48 hours before doors.');

