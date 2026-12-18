import { SITE_URL, type Guide } from "./supabase";

export function buildArticleJsonLd(guide: Guide) {
  const url = `${SITE_URL}/guide/${guide.slug}`;
  const datePublished = guide.createdAt.slice(0, 10);
  const dateModified = guide.updatedAt.slice(0, 10);

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.excerpt || guide.line,
    image: guide.img ? [guide.img] : [],
    datePublished,
    dateModified,
    author: {
      "@type": "Person",
      name: "Mahfuz Ahmed",
    },
    publisher: {
      "@type": "Organization",
      name: "Grow Easy",
    },
    mainEntityOfPage: url,
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Grow Easy",
    url: SITE_URL,
    description:
      "Beginner vegetable gardening guides: raised bed plans, container gardening, planting calendars by zone, and easy crops for first-time growers.",
  };
}
