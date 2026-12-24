import type { Metadata } from "next";
import StatePage from "@/components/StatePage";
import { ButtonLink, buttonClass } from "@/components/ui";
import { verifyToken } from "@/lib/newsletter/token";

export const metadata: Metadata = { title: "Confirm subscription", robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string; status?: string }> };

const EYEBROW = "Weekly wellness letter";

// The emailed link opens this page instead of confirming directly: mail
// scanners pre-fetch links, and a GET that subscribes people would let them
// confirm on the reader's behalf. Confirming takes a deliberate click (POST).
export default async function ConfirmPage({ searchParams }: Props) {
  const { token, status } = await searchParams;

  if (status === "done") {
    return (
      <StatePage
        icon="check" eyebrow="Subscribed" title="You're" italicTail="in."
        actions={
          <>
            <ButtonLink href="/blog" variant="forest" arrow stack>Start reading</ButtonLink>
            <ButtonLink href="/about" variant="outline-forest" stack>Our philosophy</ButtonLink>
          </>
        }
      >
        <p>Welcome to the weekly wellness letter. Your first one arrives this Sunday.</p>
      </StatePage>
    );
  }

  if (status === "error") {
    return (
      <StatePage
        icon="warning" eyebrow={EYEBROW} title="Something went" italicTail="wrong."
        actions={<ButtonLink href="/blog" variant="forest" stack>Back to the journal</ButtonLink>}
      >
        <p>We couldn&apos;t confirm your subscription just now. Please try the link from your email again in a few minutes.</p>
      </StatePage>
    );
  }

  const subscriber = verifyToken(token, "confirm");
  if (!subscriber || !token) {
    return (
      <StatePage
        icon="warning" eyebrow={EYEBROW} title="This link has" italicTail="expired."
        actions={<ButtonLink href="/subscribe" variant="forest" stack>Sign up again</ButtonLink>}
      >
        <p>Confirmation links last 48 hours. Sign up again and we&apos;ll send a fresh one.</p>
      </StatePage>
    );
  }

  return (
    <StatePage
      icon="mail" eyebrow={EYEBROW} title="Confirm your" italicTail="subscription."
      actions={
        <form method="POST" action="/api/subscribe/confirm" className="max-md:w-full">
          <input type="hidden" name="token" value={token} />
          <button type="submit" className={buttonClass("forest", "lg", "max-md:w-full")}>Yes, subscribe me</button>
        </form>
      }
    >
      <p>
        Subscribe <strong className="font-semibold text-forest">{subscriber.email}</strong> to one thoughtful email a week?
      </p>
    </StatePage>
  );
}
