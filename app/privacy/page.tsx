import type { Metadata } from "next";
import Link from "next/link";
import { NeverList, PrivacySummary, WarningCallout } from "@/components/privacy";
import { TocDetails, TocSidebar } from "@/components/TableOfContents";
import { Eyebrow } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { slugify } from "@/lib/toc";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What WSH Alive collects, who processes it and how to get it removed.",
};

// Update whenever what the site collects or who processes it changes.
const LAST_UPDATED = "2026-12-18";

const SECTIONS = [
  "Reading the site",
  "The newsletter",
  "The assistant",
  "Preventing abuse",
  "What we never do",
  "Children",
  "Changes and questions",
] as const;

const TOC = SECTIONS.map(text => ({ id: slugify(text), text }));

function Section({ title }: { title: (typeof SECTIONS)[number] }) {
  return <h2 id={slugify(title)}>{title}</h2>;
}

export default function PrivacyPage() {
  return (
    <>
      <section className="wrap wrap-narrow sec flex flex-col gap-[22px] pb-14 lg:pt-[88px]">
        <Eyebrow>Privacy</Eyebrow>
        <h1 className="rise m-0 font-serif text-[clamp(48px,6.4vw,96px)] leading-[0.98] font-[350] tracking-[-0.03em]">
          Your data, <em className="font-light text-moss">kept simple.</em>
        </h1>
        <p className="m-0 text-sm text-muted">Last updated <time dateTime={LAST_UPDATED}>{formatDate(LAST_UPDATED)}</time></p>
        <PrivacySummary points={["accounts", "advertising", "analytics", "cookies"]}>
          WSH Alive has no accounts, no advertising and no analytics, and sets no cookies. This page explains the little we
          do handle: your newsletter signup and anything you type into the assistant.
        </PrivacySummary>
      </section>

      <section className="wrap wrap-narrow flex items-start gap-[72px] pb-20 lg:pb-30">
        <TocSidebar entries={TOC} />
        <div className="min-w-0 max-w-[700px] flex-1">
          <TocDetails entries={TOC} />
          <article className="prose prose-policy">
            <Section title="Reading the site" />
            <p>
              The site is hosted on <strong>Vercel</strong>, which keeps standard request logs (such as your IP address, browser
              and the page requested) to run and secure its service. Our fonts are self-hosted and served from this site, so
              your browser makes no request to any third-party font service.
            </p>

            <Section title="The newsletter" />
            <p>
              When you subscribe, we ask for your first name and email address. Our email provider, <strong>Resend</strong>,
              sends you a confirmation link. You are only added to the mailing list after you click it, and your name and address
              are then stored as a contact in Resend so we can send the weekly letter. Resend also keeps a log of the emails it
              sends.
            </p>
            <p>
              Once you&apos;re subscribed, every email we send includes an unsubscribe link that works in one click. To have your contact deleted entirely,
              ask us through the <Link href="/contact">contact page</Link>.
            </p>

            <Section title="The assistant" />
            <p>
              The chat assistant is powered by <strong>Google&apos;s Gemini API</strong>. What you type, and the assistant&apos;s
              replies, are sent to Google to generate each answer.
            </p>
            <WarningCallout>
              We use Gemini&apos;s free tier, under which{" "}
              <strong>Google may use your prompts and its responses to improve its products, and human reviewers may read
              them</strong>. Please don&apos;t share health details, contact details or anything else sensitive in the chat.
            </WarningCallout>
            <p>
              We don&apos;t store your conversation on our servers. It is kept in your browser&apos;s session storage so it survives
              a page change, and it is cleared when you close the tab. If you ask the assistant to subscribe you, it asks for your
              approval first and then follows the same newsletter process described above.
            </p>

            <Section title="Preventing abuse" />
            <p>
              To stop spam and protect the assistant&apos;s free quota, we count attempts per IP address, and per email address
              submitted to the newsletter. The counters are kept in <strong>Upstash</strong> (a hosted database) or in server
              memory, under a one-way hash of the address rather than the address itself, and expire within an hour. Our error
              logs record what failed, never your name, email or messages.
            </p>

            <Section title="What we never do" />
            <NeverList
              items={[
                "Sell or rent your information.",
                "Add you to the list without your confirmation.",
                "Track you across other websites.",
              ]}
            />

            <Section title="Children" />
            <p>WSH Alive is meant for adults. Please don&apos;t subscribe or use the assistant if you are under 16.</p>

            <Section title="Changes and questions" />
            <p>
              If what we collect changes, we&apos;ll update this page and the date at the top. For questions or to remove your
              data, get in touch through the <Link href="/contact">contact page</Link>.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
