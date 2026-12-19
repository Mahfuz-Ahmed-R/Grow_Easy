import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Fraunces, Manrope, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollHelpers from "@/components/ScrollHelpers";
import { getGuides, SITE_URL, photoUrl } from "@/lib/supabase";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const HERO_OG_IMAGE = photoUrl("hero-garden.webp");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Grow Easy — Beginner Vegetable Gardening",
    template: "%s | Grow Easy",
  },
  description:
    "Grow Easy — beginner vegetable gardening guides: raised bed plans, container gardening, planting calendars by zone, and easy crops for first-time growers.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: "Grow Easy — Beginner Vegetable Gardening",
    description:
      "Grow Easy helps first-time gardeners grow food in small spaces — raised beds, pots and balconies.",
    siteName: "Grow Easy",
    locale: "en_US",
    images: [
      {
        url: HERO_OG_IMAGE,
        alt: "Raised beds and pots full of healthy beginner vegetables in bright sunlight",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Grow Easy — Beginner Vegetable Gardening",
    description:
      "Grow Easy helps first-time gardeners grow food in small spaces — raised beds, pots and balconies.",
    images: [HERO_OG_IMAGE],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const guides = await getGuides();
  const quickGuides = guides.map((g) => ({
    slug: g.slug,
    title: g.title,
    category: g.category,
    keyword: g.keyword,
    board: g.board,
  }));

  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(window.location.pathname!=="/")return;var h=window.location.hash||"";if(h.indexOf("#guide-")!==0)return;var slug=h.slice(7);if(!slug)return;window.location.replace("/guide/"+slug+window.location.search);})();`,
          }}
        />
      </head>
      <body>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-9JJRFKRW9G"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-9JJRFKRW9G');
          `}
        </Script>
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3076310103347341"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
        <ScrollHelpers />
        <Header guides={quickGuides} />
        {children}
        <Footer />
              <Analytics />
      </body>
    </html>
  );
}
