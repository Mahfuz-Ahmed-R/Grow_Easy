import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuideActions from "@/components/GuideActions";
import CommentsAndRatings from "@/components/CommentsAndRatings";
import ReadingTools from "@/components/ReadingTools";
import AuthorBox from "@/components/AuthorBox";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdSlot from "@/components/AdSlot";
import InteractiveChecklist from "@/components/InteractiveChecklist";
import ZoneHelper from "@/components/ZoneHelper";
import { buildArticleJsonLd } from "@/lib/ld";
import {
  getGuideBySlug,
  getGuides,
  getRelatedGuides,
  SITE_URL,
} from "@/lib/supabase";

export const revalidate = 60;

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) {
    return {
      title: "Guide not found",
    };
  }

  const canonicalUrl = `${SITE_URL}/guide/${guide.slug}`;
  const description = guide.excerpt || guide.line;

  return {
    title: guide.title,
    description,
    alternates: {
      canonical: `/guide/${guide.slug}`,
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: `${guide.title} | Grow Easy`,
      description,
      siteName: "Grow Easy",
      publishedTime: guide.createdAt,
      modifiedTime: guide.updatedAt,
      authors: ["Mahfuz Ahmed"],
      images: guide.img
        ? [
            {
              url: guide.img,
              alt: guide.alt,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${guide.title} | Grow Easy`,
      description,
      images: guide.img ? [guide.img] : [],
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide) notFound();

  const related = await getRelatedGuides(guide, 3);
  const articleUrl = `${SITE_URL}/guide/${guide.slug}`;
  const publishedDate = guide.createdAt.slice(0, 10);
  const updatedDate = guide.updatedAt.slice(0, 10);

  return (
    <main className="guide-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildArticleJsonLd(guide)),
        }}
      />

      <Breadcrumbs
        siteUrl={SITE_URL}
        homeLabel="Guides"
        category={guide.category}
        title={guide.title}
        currentUrl={articleUrl}
      />
      <ReadingTools
        site="grow-easy"
        slug={guide.slug}
        title={guide.title}
        containerSelector="article.guide-card"
      />
      <div>
        <span className="guide-pill">{guide.category}</span>
      </div>
      <h1>{guide.title}</h1>
      <p className="guide-meta">
        By Mahfuz Ahmed &middot; Published {publishedDate} &middot; Updated{" "}
        {updatedDate}
      </p>

      <GuideActions
        url={articleUrl}
        imageUrl={guide.img}
        description={guide.pinTitle || guide.title}
      />

      {guide.img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="guide-hero-img" src={guide.img} alt={guide.alt} />
      )}

      <article className="guide-card">
        {guide.excerpt && (
          <p className="lede">
            <strong>{guide.excerpt}</strong>
          </p>
        )}

        {guide.extra && (
          <div dangerouslySetInnerHTML={{ __html: guide.extra }} />
        )}

        {guide.steps.length > 0 && (
          <>
            <h2>Step by step</h2>
            <ol className="steps">
              {guide.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </>
        )}

        {guide.checklist.length > 0 && (
          <>
            <h2>Outdoor checklist</h2>
            <InteractiveChecklist
              items={guide.checklist}
              storageKey={`grow_easy_check_${guide.slug}`}
            />
          </>
        )}
      </article>

      <ZoneHelper />

      <AuthorBox
        siteName="Grow Easy"
        nicheLine="Beginner-friendly vegetable gardening guides, raised bed plans, and simple growing checklists."
      />

      <AdSlot />

      <CommentsAndRatings site="grow-easy" slug={guide.slug} itemLabel="guide" />

      {related.length > 0 && (
        <section className="related-section" aria-label="Related guides">
          <h2>More beginner guides</h2>
          <div className="related-grid">
            {related.map((r) => (
              <article key={r.slug} className="card">
                <Link href={`/guide/${r.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.img} alt={r.alt} loading="lazy" />
                </Link>
                <div className="c-body">
                  <h3>
                    <Link href={`/guide/${r.slug}`}>{r.title}</Link>
                  </h3>
                  <p>{r.line}</p>
                  <div className="tagrow">
                    <span className="tag">{r.category}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <p style={{ marginTop: "24px" }}>
        <Link className="guide-back" href="/">
          &larr; Browse all guides on Grow Easy
        </Link>
      </p>
    </main>
  );
}
