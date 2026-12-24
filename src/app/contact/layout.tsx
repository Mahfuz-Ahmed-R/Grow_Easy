import type { Metadata } from "next";
import { SITE_URL } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Contact Us | Grow Easy",
  description:
    "Gardening questions, guide suggestions, or feedback? Send a message to Grow Easy.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
