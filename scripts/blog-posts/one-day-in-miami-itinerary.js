// Blog post definition: "One Day in Miami: The Perfect Itinerary".
// Seeded by scripts/seed-post.js (idempotent upsert by slug).
//
// Images: free-licence Unsplash photos (https://unsplash.com/license), hotlinked
// from the images.unsplash.com CDN — nothing is uploaded to storage. This site's
// sanitizer strips <figure>/<figcaption>, so inline images carry alt text only.
//
// Facts checked against Greater Miami & Miami Beach official tourism site
// (miamiandbeaches.com): Art Deco Historic District — some 800 historic buildings,
// National Register since 1979, between 5th and 23rd Streets along Ocean Drive, Collins
// and Washington Avenues, daily Miami Design Preservation League walking tours; Little
// Havana — Calle Ocho, Máximo Gómez (Domino) Park, Tower Theater (1926). Vizcaya
// (vizcaya.org) — built by James Deering 1914–1922 on Biscayne Bay. Wynwood Walls
// (thewynwoodwalls.com) — outdoor street-art museum since 2009, ticketed.

const GYG = (path) => `https://www.getyourguide.com/miami-l176/${path}/?partner_id=6WVF80I&utm_medium=online_publisher&cmp=vacayin-miamicruise`;
const ext = (href, text) => `<a target="_blank" rel="noopener noreferrer nofollow" href="${href}">${text}</a>`;
const unsplash = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}` : ""}&q=80&auto=format&fit=crop`;

module.exports = {
  title: "One Day in Miami: The Perfect Itinerary",
  slug: "one-day-in-miami-itinerary",
  focusKeyword: "one day in Miami",
  secondaryKeywords: ["Miami itinerary", "what to do in Miami in a day", "Miami in 24 hours"],
  seo_title: "One Day in Miami: The Perfect Itinerary",
  meta_description:
    "Make the most of one day in Miami with this easy itinerary: Art Deco South Beach, Little Havana, Wynwood Walls, Vizcaya and a sunset on Biscayne Bay.",
  excerpt: "Pastel Art Deco hotels, Cuban coffee, giant murals and a sunset on the bay: how to see Miami’s best side in a single day.",
  category: "Cruise Tips",
  cover_color: "pink",
  featured: 0,
  images: {
    cover: {
      unsplashId: "1543968332-f99478b1ebdc",
      url: unsplash("1543968332-f99478b1ebdc", 1200),
      alt: "Art Deco hotels with neon signs along Ocean Drive in Miami Beach",
    },
    wynwood: {
      unsplashId: "1583608176046-c2691400afa9",
      url: unsplash("1583608176046-c2691400afa9", 1200, 900),
      alt: "Colourful murals of faces painted on a wall in Miami's Wynwood arts district",
    },
  },
  content: `<p>Miami packs beaches, Latin culture, street art and waterfront views into one sunny city. If your time is short, don’t worry. With a little planning, <strong>one day in Miami</strong> is enough to taste its best neighbourhoods and end on the water at sunset.</p>
<h2>Morning: Art Deco South Beach</h2>
<p>Start early in Miami Beach, before the heat and crowds build. The Art Deco Historic District contains some 800 historic buildings and has been listed on the National Register of Historic Places since 1979. It stretches between 5th and 23rd Streets along Ocean Drive, Collins Avenue and Washington Avenue.</p>
<p>Walk Ocean Drive to admire the pastel façades, neon signs and curved corners, then cross to the beach for a swim. To learn more, the Miami Design Preservation League runs daily walking tours of the district.</p>
<h2>Late Morning: Little Havana</h2>
<p>Head to the mainland for a taste of Cuba. Calle Ocho, or SW 8th Street, is the heart of Little Havana, lined with cafés, murals and cigar shops. Order a strong Cuban coffee at a ventanita, a walk-up window, and watch the domino games at Máximo Gómez Park, better known as Domino Park.</p>
<p>Nearby, the Tower Theater, built in 1926, is one of the neighbourhood’s landmarks. Stay for lunch and try a Cuban sandwich.</p>
<h2>Afternoon: Wynwood Walls or Vizcaya</h2>
<h3>For art lovers: Wynwood</h3>
<p>Wynwood is Miami’s arts district, and its streets are covered in murals. The Wynwood Walls, an outdoor street-art museum open since 2009, showcases work by artists from around the world. It’s ticketed, but many murals in the surrounding streets are free to see.</p>
{{image:wynwood}}
<h3>For history lovers: Vizcaya</h3>
<p>Alternatively, visit Vizcaya Museum and Gardens. The industrialist James Deering built this Italian-style villa on Biscayne Bay between 1914 and 1922, and its formal gardens are a peaceful escape. Check opening days before you go.</p>
<h2>Sunset: A Cruise on Biscayne Bay</h2>
<p>End the day on the water. A ${ext(GYG("miami-biscayne-bay-sunset-boat-cruise-millionaire-homes-t476714"), "Biscayne Bay sunset cruise")} glides past the downtown skyline and the waterfront homes of the islands. Many cruises leave from the Bayside Marketplace area, so you can eat dinner nearby afterwards. For timing tips, read about the <a href="/blog/best-time-to-book-miami-sunset-cruise">best time to book a Miami sunset cruise</a>.</p>
<h2>Evening: Dinner by the Water</h2>
<p>After your cruise, stay downtown for dinner with views of the bay, or head back to Miami Beach, where Ocean Drive’s neon signs glow after dark. It’s a fitting end to one day in Miami, with the Art Deco district looking completely different at night.</p>
<h2>Tips for Your Miami Itinerary</h2>
<ul><li><p><strong>Use rideshares or transit.</strong> The neighbourhoods are spread out.</p></li><li><p><strong>Beat the heat.</strong> Do outdoor sights early, and carry water and sunscreen.</p></li><li><p><strong>Book the cruise ahead.</strong> Sunset departures are popular.</p></li></ul>
<h2>Frequently Asked Questions</h2>
<h3>Is one day in Miami enough?</h3>
<p>It’s enough for the highlights, but you’ll want more time for the beaches.</p>
<h3>Is a Miami boat tour worth it?</h3>
<p>For most visitors, yes. Read <a href="/blog/is-a-miami-boat-tour-worth-it">whether a Miami boat tour is worth it</a> to decide.</p>
<h2>Plan Your Day</h2>
<p>Deco mornings, Cuban lunches and bay sunsets: that’s Miami at its best. <a href="/#tickets">Compare Miami boat tours</a> to finish your day on the water.</p>`,
};
