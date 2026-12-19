import { getGuides, SITE_URL } from "@/lib/supabase";

export const revalidate = 300;

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const guides = await getGuides();
  const itemsXml = guides
    .map((g) => {
      const link = `${SITE_URL}/guide/${g.slug}`;
      const pubDate = g.createdAt ? new Date(g.createdAt).toUTCString() : new Date().toUTCString();
      const mediaXml = g.img
        ? `\n      <enclosure url="${escXml(g.img)}" type="image/jpeg" />\n      <media:content url="${escXml(g.img)}" medium="image" />`
        : "";
      return `    <item>
      <title>${escXml(g.title)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <description>${escXml(g.excerpt || g.line)}</description>
      <category>${escXml(g.category)}</category>
      <pubDate>${escXml(pubDate)}</pubDate>${mediaXml}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Grow Easy — Beginner Gardening Guides</title>
    <link>${escXml(SITE_URL)}</link>
    <description>Beginner vegetable gardening guides, raised bed plans, and easy crops for first-time growers.</description>
    <language>en-us</language>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
