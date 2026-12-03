"use strict";
// Seed content for EventBook — Event Organiser SaaS.
// The organiser-side catalogue for Manchester Nights Collective, the team
// behind the EventBook programme sold through the EventBook Tickets app.
// Same venues, events, tiers and EB- / EBT- conventions as the attendee
// product, managed here from the organiser's desk. Prices in pence.
const STAFF = [
  ["Nia Patel", "nia.patel@eventbook.co.uk", "07700 900214", "organiser", "Events2026!"],
  ["Tom Reilly", "tom.reilly@eventbook.co.uk", "07700 900315", "box-office", "Tickets2026!"],
  ["Jade Okafor", "jade.okafor@eventbook.co.uk", "07700 900416", "door", "Door2026!"],
];
const CATEGORIES = [
  ["Live Music", "live-music", 1], ["Comedy", "comedy", 2], ["Food & Drink", "food-drink", 3],
  ["Family", "family", 4], ["Theatre", "theatre", 5], ["Nightlife", "nightlife", 6], ["Markets", "markets", 7],
];
const VENUES = [
  ["Band on the Wall", "Northern Quarter", "25 Swan Street, Northern Quarter", "M4 6JZ", 450, "Manchester's legendary live music room — a lovingly restored Victorian venue with a copper-lined main room and superb sightlines.", "Step-free entrance on Swan Street, accessible viewing platform, nearest tram: Shudehill (2 min)."],
  ["The Laughter Loft", "Deansgate", "12 Peter Street, Deansgate", "M2 5QR", 220, "A basement comedy club under Deansgate with cabaret seating and a low stage.", "Lift access from street level, nearest tram: St Peter's Square (3 min)."],
  ["Chorlton Green Hall", "Chorlton", "55 Beech Road, Chorlton", "M21 9EL", 300, "A community hall on Beech Road turned all-purpose arts space.", "Fully step-free, hearing loop fitted, nearest tram: Chorlton (6 min)."],
  ["The Quays Stage", "Salford Quays", "MediaCity Piazza, Salford Quays", "M50 2EQ", 800, "An open-air stage on the MediaCity piazza facing the water.", "Open-air step-free piazza, accessible toilets on site, nearest tram: MediaCityUK (1 min)."],
  ["Northern Quarter Food Yard", "Northern Quarter", "8 Thomas Street, Northern Quarter", "M4 1EU", 350, "A covered yard of independent street-food traders, natural wine and DJs.", "Step-free yard entrance, nearest tram: Market Street (4 min)."],
  ["Canvas Ancoats", "Ancoats", "41 Blossom Street, Ancoats", "M4 6BF", 500, "A converted Ancoats warehouse split between a black-box theatre and a raw club space.", "Step-free throughout, accessible platform in the club room, nearest tram: New Islington (5 min)."],
];
// [title, category, venueIdx, date, start, doors, end, age, featured, status, description, lineup, tiers]
// tiers: [name, description, pricePence, capacityTotal]
const EVENTS = [
  ["Indie Nights: The Ferns + Velvet Parade", "Live Music", 0, "2026-11-20", "19:30", "19:00", "23:00", "14+ (under-16s with an adult)", 1, "published",
    "Two of Manchester's most talked-about guitar bands share the Band on the Wall stage for one night.",
    [["Velvet Parade", "Main Stage", "19:45", "Opening set"], ["The Ferns", "Main Stage", "21:00", "Headline set"]],
    [["General Admission", "Standing, main room", 1800, 120], ["Front Row Standing", "First rows at the barrier", 2800, 40], ["Concession", "Students, over-60s and unwaged — ID on the door", 1400, 30]]],
  ["Deansgate Comedy Friday", "Comedy", 1, "2026-11-27", "20:00", "19:15", "22:15", "18+", 1, "published",
    "The Laughter Loft's flagship Friday: four acts, one compere and the best seat in Deansgate.",
    [["Priya Shah (compere)", "Main Room", "20:00", ""], ["Headliner: Danny Mercer", "Main Room", "21:45", "Tour preview"]],
    [["Standard", "Cabaret seating", 1500, 120], ["Premium Booth", "Booth seating for the night", 2600, 24]]],
  ["Northern Quarter Street Food Market", "Food & Drink", 4, "2026-11-28", "11:00", "11:00", "21:00", "All ages", 1, "published",
    "Fourteen independent traders take over the Food Yard for a full Saturday.",
    [["Daytime DJs", "Yard Stage", "12:00", ""], ["Trader tastings", "Tasting Kitchen", "14:00", "Bao folding masterclass"]],
    [["Entry", "Free entry — booking skips the queue", 0, 300], ["Entry + Taster Tokens", "Queue-skip entry plus five trader taster tokens", 1200, 150]]],
  ["Warehouse Disco: Coral Nights", "Nightlife", 5, "2026-12-04", "22:00", "22:00", "03:00", "18+", 1, "published",
    "Coral Nights returns to the Canvas club room: disco edits and house classics under the mirrorball. Early Bird sold out in a day.",
    [["Residents: Coral Nights", "Club Room", "22:00", "All night long"], ["Guest: DJ Marigold", "Club Room", "00:30", "Disco edits set"]],
    [["Early Bird", "Entry before midnight", 1200, 100], ["General Release", "Entry all night", 1800, 200], ["Group of Four", "Four entries on one ticket line", 6000, 25]]],
  ["Salford Quays Winter Lights Family Day", "Family", 3, "2026-12-06", "12:00", "12:00", "19:00", "All ages", 1, "published",
    "A full family day on the piazza as the Winter Lights switch on: lantern parade, storytelling tent and brass band.",
    [["Storytelling Tent", "Piazza Tent", "12:30", "Sessions every hour"], ["Lights Switch-On", "Quays Stage", "17:15", "The big moment"]],
    [["Adult", "Full-day entry", 600, 400], ["Child (3-15)", "Full-day entry, under-3s free", 300, 300], ["Family (2 adults + 2 children)", "One line covers the family", 1500, 100]]],
  ["Chorlton Choir: Carols by Candlelight", "Live Music", 2, "2026-12-19", "18:30", "17:45", "20:30", "All ages", 0, "published",
    "Chorlton Choir's candlelit Christmas concert in the Green Hall, raising funds for the hall's roof appeal.",
    [["Chorlton String Quartet", "Main Hall", "18:30", "Opening set"], ["Chorlton Choir", "Main Hall", "19:00", "Carols by candlelight"]],
    [["General Admission", "Unreserved seating", 1200, 220], ["Concession", "Over-60s, students and unwaged", 800, 80]]],
];
// Seeded box-office sales: [eventIdx, attendeeName, attendeeEmail, [[tierName, qty], ...], channel]
// The Warehouse Disco Early Bird tier is sold out by these sales plus one
// large group order recorded below (100 units in total).
const SEED_BOOKINGS = [
  [0, "Maya Rahman", "maya.rahman@example.co.uk", [["General Admission", 2], ["Concession", 1]], "online"],
  [0, "Liam Doyle", "liam.doyle@example.co.uk", [["Front Row Standing", 2]], "online"],
  [3, "Warehouse Disco Group", "group@coralnights.example.co.uk", [["Early Bird", 100]], "box-office"],
  [3, "Sofia Bennett", "sofia.bennett@example.co.uk", [["General Release", 4]], "online"],
  [4, "The Ahmed Family", "ahmed.family@example.co.uk", [["Family (2 adults + 2 children)", 1], ["Adult", 1]], "online"],
  [1, "Grace Okafor", "grace.okafor@example.co.uk", [["Standard", 2]], "box-office"],
];
const SETTINGS = [
  ["organisation_name", "Manchester Nights Collective"],
  ["organisation_email", "hello@manchesternights.example.co.uk"],
  ["organisation_phone", "0161 496 0880"],
  ["payout_bank_name", "Manchester Nights Collective Ltd"],
  ["payout_sort_code", "20-45-11"],
  ["payout_account_last4", "4821"],
  ["platform_fee_percent", "0"],
  ["checkin_opens_minutes", "90"],
  ["refund_policy", "Full refund up to 48 hours before doors."],
];
module.exports = { STAFF, CATEGORIES, VENUES, EVENTS, SEED_BOOKINGS, SETTINGS };
