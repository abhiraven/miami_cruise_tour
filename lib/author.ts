import { SITE_URL, SITE_NAME } from "@/lib/seo";

// The person behind the guides. Shown in the author box on every post and used as
// the article author in Google's structured data. Edit here to change it site-wide.
export const AUTHOR = {
  name: "Abhijeet Khokhar",
  jobTitle: "Founder and travel guide editor",
  bio: `Abhijeet Khokhar runs ${SITE_NAME}, an independent guide to Miami's boat tours. He compares the ticket and tour options, checks prices and opening details against official sources, and updates the guides when things change.`,
  path: "/about",
};

export function authorSchema() {
  return { "@type": "Person", name: AUTHOR.name, jobTitle: AUTHOR.jobTitle, url: `${SITE_URL}${AUTHOR.path}`, worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL } };
}
