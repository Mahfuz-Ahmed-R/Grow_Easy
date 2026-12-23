import { cache } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import fallbackRows from "@/data/fallback.json";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://uienjtdtsyeppurzwqwt.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZW5qdGR0c3llcHB1cnp3cXd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNDk0MDIsImV4cCI6MjExMTcyNTQwMn0.wsolwTp9jiP-7qATcS3X0m8v6x7WYamHoBsipospEVE";

export const BUCKET =
  process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "grow-easy-images";

export const TABLE =
  process.env.NEXT_PUBLIC_SUPABASE_TABLE || "grow_easy_posts";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://groweasy-lac.vercel.app"
).replace(/\/+$/, "");

export interface GuideBody {
  steps?: string[];
  check?: string[];
  checklist?: string[];
  extra?: string;
}

export interface GuideMeta {
  line?: string;
  board?: string;
  keyword?: string;
  pin_title?: string;
}

export interface SupabaseRow {
  id: string;
  slug: string;
  title: string;
  category: string | null;
  excerpt: string | null;
  intro?: string | null;
  body: GuideBody | null;
  body_html?: string | null;
  image_path: string | null;
  alt_text: string | null;
  tags?: string[] | null;
  meta: GuideMeta | null;
  featured_order: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Guide {
  id: string;
  slug: string;
  title: string;
  category: string;
  line: string;
  board: string;
  keyword: string;
  pinTitle: string;
  excerpt: string;
  img: string;
  imagePath: string;
  alt: string;
  steps: string[];
  checklist: string[];
  extra: string;
  featuredOrder: number;
  createdAt: string;
  updatedAt: string;
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (typeof window === "undefined") {
    return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
  }
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return browserClient;
}

export function photoUrl(imagePath?: string | null): string {
  if (!imagePath) return "";
  if (
    /^https?:\/\//i.test(imagePath) ||
    imagePath.startsWith("data:") ||
    imagePath.startsWith("/")
  ) {
    return imagePath;
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${imagePath}`;
}

export function mapRow(r: SupabaseRow): Guide {
  const b = r.body || {};
  const m = r.meta || {};
  const checklist = Array.isArray(b.checklist)
    ? b.checklist
    : Array.isArray(b.check)
      ? b.check
      : [];

  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category || "Raised Beds",
    line: m.line || "",
    board: m.board || "Beginner Vegetables",
    keyword: m.keyword || "",
    pinTitle: m.pin_title || r.title,
    excerpt: r.excerpt || "",
    img: photoUrl(r.image_path),
    imagePath: r.image_path || "",
    alt: r.alt_text || r.title,
    steps: Array.isArray(b.steps) ? b.steps : [],
    checklist,
    extra: b.extra || r.body_html || "",
    featuredOrder: r.featured_order ?? 0,
    createdAt: r.created_at || "2026-12-02",
    updatedAt: r.updated_at || r.created_at || "2026-12-07",
  };
}

function getFallbackGuides(): Guide[] {
  return (fallbackRows as SupabaseRow[]).map(mapRow);
}

export const getGuides = cache(async (): Promise<Guide[]> => {
  try {
    const sb = getSupabaseClient();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .order("featured_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return getFallbackGuides();
    }
    const dbGuides = (data as SupabaseRow[]).map(mapRow);
    const dbSlugs = new Set(dbGuides.map((g) => g.slug));
    const extra = getFallbackGuides().filter((g) => !dbSlugs.has(g.slug));
    return [...dbGuides, ...extra].sort(
      (a, b) => a.featuredOrder - b.featuredOrder
    );
  } catch {
    return getFallbackGuides();
  }
});

export const getGuideBySlug = cache(async (slug: string): Promise<Guide | null> => {
  try {
    const sb = getSupabaseClient();
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (!error && data) {
      return mapRow(data as SupabaseRow);
    }
  } catch {
    // Fall back to local JSON
  }

  const fallback = getFallbackGuides().find((g) => g.slug === slug);
  return fallback || null;
});

export async function getRelatedGuides(
  guide: Guide,
  limit = 3
): Promise<Guide[]> {
  const all = await getGuides();
  const others = all.filter((g) => g.slug !== guide.slug);
  const sameCategory = others.filter((g) => g.category === guide.category);
  const rest = others.filter((g) => g.category !== guide.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
