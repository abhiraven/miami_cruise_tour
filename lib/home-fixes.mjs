// Corrections for homepage content saved in the database. Applied on every render
// (lib/home-content.ts) and written back by scripts/fix-home-content.mjs.
//
// Checked on GetYourGuide (Dec 2026):
//   t643959  Biscayne Bay Millionaires' Homes Sightseeing Cruise: 1.5 h, live guide,
//            bilingual commentary, 401 Biscayne Blvd (Bayside Marketplace), 4.5 (9,699)
//   t476714  Biscayne Bay Sunset Boat Cruise & Millionaire Homes: 75 min at sunset,
//            English & Spanish commentary, Bayside Marketplace, 3.7 (747)
//   t495276  Miami Skyline Cruise of Millionaire Homes: 75 min, shared cruise with
//            cash bar, Bayside Marketplace, 3.9 (682) -> the card described it as a
//            private yacht with champagne and a photo package (not true)
//   t440094  Skyline Cruise: Celebrity Homes & Biscayne Bay: 80 min, bilingual guide,
//            music, restroom, two-level boat, food & drinks for purchase, 4.1 (544)
//   t1043052 Biscayne Bay Ultimate Boat Tour with Kayak: 4.5 h, Venetian Marina, 4.8 (512)
//   t1123703 37ft Private Yacht Cruise with Champagne: 2–5 h, private yacht, 4.8 (165)
// None of the listed tours is a "sunset party cruise" with a live DJ and drinks package.

const id = (u) => (String(u || "").split("?")[0].replace(/\/$/, "").match(/-t(\d+)$/) || [])[1];

const PACKAGE_FIX = {
  643959: { rating: "4.5", reviews: "9699", duration: "1.5 hours" },
  476714: {
    description: "A 75-minute cruise around Biscayne Bay at sunset, past the skyline and the waterfront homes of Millionaire's Row.",
    features: ["75-minute sunset sightseeing cruise", "Professional captain and crew", "Commentary in English and Spanish", "Departs from Bayside Marketplace"],
    rating: "3.7",
    reviews: "747",
    duration: "75 minutes",
  },
  495276: {
    description: "A shared 75-minute sightseeing cruise past Miami's skyline and the waterfront homes on Biscayne Bay, with a cash bar on board.",
    features: ["75-minute Biscayne Bay cruise", "Skyline and Millionaire's Row views", "Host in English and Spanish", "Cash bar on board; departs from Bayside Marketplace"],
    rating: "3.9",
    reviews: "682",
    duration: "75 minutes",
  },
};

const COMBO_FIX = {
  440094: {
    title: "Skyline Cruise: Celebrity Homes & Biscayne Bay",
    description: "An 80-minute cruise on a two-level boat with an open upper deck, live bilingual commentary, music and a restroom on board. Food and drinks are available to buy.",
  },
  1043052: {
    description: "A 4.5-hour Biscayne Bay boat tour from Venetian Marina, with a guided kayak through the mangroves and stops at Bird Island and Raccoon Island.",
  },
  1123703: {
    title: "Miami: 37ft Private Yacht Cruise with Champagne",
    description: "Your own 37ft yacht with a licensed captain for 2 to 5 hours, with champagne, a sound system and an onboard bathroom. Departs west of downtown Miami.",
  },
};

const RULES = [
  ["#1 RATED BOAT TOUR", "INDEPENDENT BOOKING GUIDE"],
  ["LIVE DJ & DRINKS INCLUDED", "SKYLINE, SUNSET & YACHT OPTIONS"],
  ["3,150+ guests have sailed with us", "Ratings come from our booking partner's verified reviews"],
  ["Best Price Guarantee", "Compare Before You Book"],
  ["Book your Miami boat tour online", "See what each cruise includes"],
  ["Coast Guard-Certified Boats", "Licensed Captains"],
  ["A safety-checked fleet & licensed crew", "Every listed cruise has a professional captain and crew"],
  ["Live DJ On Sunset Cruises", "Sunset Cruises"],
  ["Included with every sunset sailing", "75-minute sailings timed for sunset"],
  ["Live DJ & Drinks", "Drinks on Board"],
  ["On every sunset cruise", "Cash bar or drinks to buy on most cruises"],
  ["Why Guests Choose Our Miami Boat Tour", "Why Book a Miami Boat Tour"],
  ["Live DJ & Party Atmosphere", "Relaxed Time on the Water"],
  ["Our sunset cruises bring the energy of a Miami night out onto the water, with a live DJ and a full drinks package.", "Sunset and skyline cruises are an easy way to see Miami from the bay, with drinks available on most boats."],
  ["Certified Boats & Crew", "Professional Crew"],
  ["A safety-checked fleet with licensed captains for every package.", "Every listed cruise sails with a professional captain and crew."],
  ["A live DJ and a drinks package on every sunset and party cruise.", "Drinks are available to buy on most cruises; check each listing."],
  ["Every Miami cruise & boat tour sails on a licensed, safety-checked vessel with a certified captain and crew.", "Every listed cruise sails with a professional captain and crew."],
  ["Sunset and party cruise packages include a live DJ, a dance deck, and a drinks package for the full sailing.", "Most cruises have a cash bar or drinks to buy; the private yacht includes champagne."],
  ["at our Miami marina", "at the marina"],
  ["before we pull away from the dock", "before the boat leaves the dock"],
  ["the same view our guests describe as the highlight of their Miami cruise & boat tour", "the view that makes a Miami boat tour worth it"],
  ["TODAY ONLY", "PLAN YOUR TRIP"],
  ["Seats for today's Miami Cruise & Boat Tour are limited — reserve now and watch Miami's skyline light up from the bay.", "Compare today's Miami boat tours, check live availability with our booking partner, and see the skyline from the bay."],
];

export const SCHEDULE_FIX = {
  tableTitle: "Cruise Lengths",
  rows: [
    { label: "Millionaires' Homes sightseeing cruise", value: "About 1.5 hours" },
    { label: "Sunset cruise", value: "About 75 minutes" },
    { label: "Skyline cruise", value: "About 75 minutes" },
    { label: "Boarding", value: "Check in at Bayside Marketplace before departure" },
  ],
  note: "Departure times change through the day and by season. Your exact time is on your booking confirmation.",
};

export const LOCATION_FIX = {
  address: "Bayside Marketplace, 401 Biscayne Blvd, Miami, FL 33132 (the three featured cruises)",
  boardingTime: "Arrive before your departure time to check in",
  metro: "Metromover: Bayfront Park or College/Bayside station",
};

export const FAQ_FIX = [
  { q: "What is included in a Miami boat tour?", a: "The featured cruises include a sightseeing cruise on Biscayne Bay with a professional captain and crew and commentary in English and Spanish. Food and drinks are usually available to buy on board. Check each cruise for its exact inclusions." },
  { q: "How long is a Miami boat tour?", a: "The Millionaires' Homes sightseeing cruise lasts about 1.5 hours. The sunset cruise and the skyline cruise last about 75 minutes." },
  { q: "Where do the cruises depart from?", a: "The featured cruises depart from Bayside Marketplace, 401 Biscayne Blvd, in downtown Miami. Your booking confirmation shows the exact meeting point." },
  { q: "Is there a sunset cruise?", a: "Yes. The Biscayne Bay sunset cruise lasts about 75 minutes and passes the skyline and Millionaire's Row as the sun goes down." },
  { q: "Can I book a private yacht?", a: "Yes. A private 37ft yacht with a captain and champagne can be booked for 2 to 5 hours; see the private yacht option further down the page." },
  { q: "Can I cancel my booking?", a: "Most cruises sold through our booking partner allow free cancellation up to 24 hours before departure. The exact terms are shown at checkout before you pay." },
  { q: "What should I bring?", a: "Sunglasses, sunscreen and a light layer for the breeze on the water. Bring ID if you plan to buy alcoholic drinks." },
];

const SKIP = new Set(["url", "image", "price", "href", "backgroundImage"]);
function walk(node) {
  if (Array.isArray(node)) return node.map(walk);
  if (node && typeof node === "object") {
    const o = {};
    for (const [k, v] of Object.entries(node)) o[k] = SKIP.has(k) ? v : walk(v);
    return o;
  }
  if (typeof node === "string") {
    let s = node;
    for (const [a, b] of RULES) s = s.split(a).join(b);
    return s;
  }
  return node;
}
const num = (p) => {
  const m = String(p || "").replace(",", ".").match(/(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : NaN;
};

export function fixHomeContent(content) {
  if (!content || typeof content !== "object") return content;
  const c = walk(content);
  c.packages = (c.packages || []).map((p) => {
    const fix = PACKAGE_FIX[id(p.url)];
    return fix ? { ...p, ...fix } : p;
  });
  if (c.combosSection?.items) {
    c.combosSection = {
      ...c.combosSection,
      items: c.combosSection.items.map((i) => {
        const fix = COMBO_FIX[id(i.url)];
        return fix ? { ...i, ...fix } : i;
      }),
    };
  }
  if (c.schedule && (c.schedule.rows || []).some((r) => /10:00 AM|Sunset Party Cruise|By appointment/i.test(`${r.label} ${r.value}`))) {
    c.schedule = { ...c.schedule, ...SCHEDULE_FIX };
  }
  if (c.location && /Bayside Marketplace Marina/i.test(c.location.address || "")) {
    c.location = { ...c.location, ...LOCATION_FIX };
  }
  if (c.faq && (c.faq.items || []).some((i) => /Coast Guard|Sunset Party Cruise|live DJ|our marina/i.test(`${i.q} ${i.a}`))) {
    c.faq = { ...c.faq, items: FAQ_FIX };
  }
  const prices = (c.packages || []).map((p) => ({ raw: p.price, n: num(p.price) })).filter((p) => !Number.isNaN(p.n));
  if (c.hero && prices.length) {
    const low = prices.reduce((a, b) => (b.n < a.n ? b : a));
    c.hero = { ...c.hero, priceBadgeValue: low.raw };
  }
  const ratings = (c.packages || []).map((p) => Number(p.rating)).filter((n) => n > 0);
  if (c.hero && ratings.length) c.hero = { ...c.hero, ratingValue: String(Math.max(...ratings)) };
  return c;
}
