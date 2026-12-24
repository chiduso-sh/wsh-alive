import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with WSH Alive by email.",
};

const CONTACT_EMAIL = "illusionsstudios2020@gmail.com";

export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <p className="text-xs tracking-widest uppercase text-clay font-medium mb-4">Contact</p>
      <h1 className="font-serif text-5xl text-forest font-normal leading-tight mb-8">
        Say hello,<br /><em className="text-moss">we read everything.</em>
      </h1>
      <p className="text-base text-body font-light leading-relaxed mb-10">
        Questions about an article, an idea for the journal or feedback on the newsletter: send us an email.
      </p>

      <div className="bg-sage-soft rounded-2xl p-6 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="min-w-0">
          <p className="text-xs tracking-widest uppercase text-moss font-medium mb-2">Email</p>
          <p className="font-serif text-base sm:text-xl text-forest break-all">{CONTACT_EMAIL}</p>
        </div>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="shrink-0 self-start md:self-auto bg-clay text-white px-8 py-3 rounded-full text-xs tracking-widest uppercase font-medium hover:bg-clay transition-colors no-underline"
        >
          Write to us
        </a>
      </div>

      <p className="mt-10 pt-8 border-t border-line text-sm text-body font-light leading-relaxed">
        Want your newsletter data removed? Email us from the address you subscribed with. The{" "}
        <Link href="/privacy" className="text-moss underline hover:text-clay">privacy page</Link> explains what we keep.
      </p>
    </div>
  );
}
