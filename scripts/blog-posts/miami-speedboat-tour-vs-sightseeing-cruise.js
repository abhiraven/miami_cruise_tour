// Blog post definition: "Miami Speedboat Tour vs Sightseeing Cruise: Which Should You Book?".
// Seeded by scripts/seed-post.js (idempotent upsert by slug).
//
// Images: free-licence Unsplash photos (https://unsplash.com/license), hotlinked
// from the images.unsplash.com CDN — nothing is uploaded to storage. This site's
// sanitizer strips <figure>/<figcaption>, so inline images carry alt text only.
//
// Facts checked against Greater Miami & Miami Beach official tourism site
// (miamiandbeaches.com), "Thriller Miami Speedboat Adventures": departs from a launch
// inside Bayside Marketplace (401 Biscayne Blvd); 45-minute tours; views of Biscayne Bay,
// the downtown skyline, Miami Beach, Fisher Island and Star Island mansions; frequent
// departures (schedule varies). Sightseeing cruise details come from this site's existing
// Biscayne Bay cruise listings. No prices are given.

const SITE = "https://www.miamicruisetour.com";
const GYG = (path) => `https://www.getyourguide.com/miami-l176/${path}/?partner_id=6WVF80I&utm_medium=online_publisher&cmp=vacayin-miamicruise`;
const ext = (href, text) => `<a target="_blank" rel="noopener noreferrer nofollow" href="${href}">${text}</a>`;
const unsplash = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}` : ""}&q=80&auto=format&fit=crop`;

module.exports = {
  title: "Miami Speedboat Tour vs Sightseeing Cruise: Which Should You Book?",
  slug: "miami-speedboat-tour-vs-sightseeing-cruise",
  focusKeyword: "Miami speedboat tour",
  secondaryKeywords: ["Miami speedboat ride", "Biscayne Bay sightseeing cruise", "Miami boat tour comparison"],
  seo_title: "Miami Speedboat Tour vs Sightseeing Cruise",
  meta_description:
    "Torn between a Miami speedboat tour and a Biscayne Bay sightseeing cruise? Compare speed, comfort, sights and who each suits before you book.",
  excerpt: "A fast, splashy blast across Biscayne Bay or a relaxed cruise past the mansions? Here’s how to choose the right Miami boat trip.",
  category: "Booking Guide",
  cover_color: "teal",
  featured: 0,
  images: {
    cover: {
      unsplashId: "1595511209056-abff4584080d",
      url: unsplash("1595511209056-abff4584080d", 1200),
      alt: "Two speedboats racing across the turquoise water of Biscayne Bay in Miami",
    },
    southpointe: {
      unsplashId: "1617170709038-edc4e2641aaf",
      url: unsplash("1617170709038-edc4e2641aaf", 1200, 900),
      alt: "A boat crossing the water towards a marina and high-rise towers in Miami Beach",
    },
    brickell: {
      unsplashId: "1506966953602-c20cc11f75e3",
      url: unsplash("1506966953602-c20cc11f75e3", 1200, 900),
      alt: "Aerial view of downtown Miami and Brickell skyscrapers along Biscayne Bay",
    },
  },
  content: `<p>Miami is best seen from the water, but which boat should you choose? A <strong>Miami speedboat tour</strong> promises speed and spray, while a sightseeing cruise offers a slower, more relaxed view of the skyline and the islands. Here’s how they compare, so you can book the trip that suits you.</p>
<h2>What Is a Miami Speedboat Tour?</h2>
<p>Speedboat tours are short, high-energy rides across Biscayne Bay. One well-known operator, Thriller Miami Speedboat Adventures, departs from inside Bayside Marketplace in downtown Miami. According to Miami’s official tourism website, its tours last 45 minutes and take in Biscayne Bay, the downtown skyline, Miami Beach, Fisher Island and the mansions of Star Island.</p>
<p>Expect wind, a bumpy ride at times and the chance of getting splashed. It’s more of an adventure than a guided tour.</p>
{{image:southpointe}}
<h2>What Is a Sightseeing Cruise?</h2>
<p>Sightseeing cruises sail more slowly around Biscayne Bay, usually with commentary about the city and the famous waterfront homes of the islands. They typically last longer, and many boats have seating, shade and a bar on board. Popular options include a ${ext(GYG("miami-biscayne-bay-millionaire-s-homes-sightseeing-cruise-t643959"), "Biscayne Bay cruise past the millionaires’ homes")} and a ${ext(GYG("miami-biscayne-bay-sunset-boat-cruise-millionaire-homes-t476714"), "sunset boat cruise")}.</p>
<h2>Speedboat vs Cruise: Quick Comparison</h2>
<ul><li><p><strong>Pace:</strong> a speedboat is fast and thrilling; a cruise is calm and relaxed.</p></li><li><p><strong>Duration:</strong> speedboat rides are short; cruises usually last longer.</p></li><li><p><strong>Commentary:</strong> cruises focus on storytelling, while speedboats focus on the ride.</p></li><li><p><strong>Comfort:</strong> cruises offer more seating and shade.</p></li><li><p><strong>Photos:</strong> a steadier cruise makes photography easier.</p></li></ul>
{{image:brickell}}
<h2>Which Should You Book?</h2>
<h3>Choose a speedboat if you:</h3>
<ul><li><p>love adrenaline and don’t mind getting wet</p></li><li><p>are short on time</p></li><li><p>are travelling with older kids or teens who want excitement</p></li></ul>
<h3>Choose a sightseeing cruise if you:</h3>
<ul><li><p>want to hear the stories behind the mansions and skyline</p></li><li><p>prefer comfort, shade and a drink in hand</p></li><li><p>are travelling with young children or anyone prone to seasickness</p></li></ul>
<h2>Booking Tips</h2>
<ul><li><p><strong>Check the departure point.</strong> Many trips leave from the Bayside area, but not all.</p></li><li><p><strong>Watch the weather.</strong> Trips can be affected by storms, especially in summer.</p></li><li><p><strong>Protect your belongings.</strong> Bring a dry bag on a speedboat.</p></li><li><p><strong>Time it right.</strong> See the <a href="${SITE}/blog/best-time-to-book-miami-sunset-cruise">best time to book a Miami sunset cruise</a>.</p></li></ul>
<h2>Can You Do Both?</h2>
<p>If you have a little more time, combine them. Many visitors take a Miami speedboat tour during the day for the thrill, then book a relaxing sunset cruise in the evening for the views and stories. Because several boats leave from the Bayside area, it’s easy to fit both into a single day, with lunch or shopping in between.</p>
<h2>Frequently Asked Questions</h2>
<h3>How long is a Miami speedboat tour?</h3>
<p>Thriller Miami’s tours last 45 minutes. Other operators vary.</p>
<h3>Will I get wet on a speedboat?</h3>
<p>Quite possibly, so dress for spray, wear sunscreen and keep phones and cameras in a waterproof pouch.</p>
<h2>Make Your Choice</h2>
<p>For thrills, take the speedboat; for views and stories, take the cruise. Still unsure? Read <a href="${SITE}/blog/is-a-miami-boat-tour-worth-it">whether a Miami boat tour is worth it</a> and our <a href="${SITE}/blog/miami-boat-tour-tickets-booking-guide">Miami boat tour booking guide</a>, then <a href="${SITE}/#tickets">compare Miami boat tours</a>.</p>`,
};
