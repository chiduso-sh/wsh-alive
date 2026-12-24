import NewsletterPanel from "@/components/NewsletterPanel";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Subscribe" };

export default function SubscribePage() {
  return (
    <NewsletterPanel />
  );
}
