import type { Metadata } from "next";
import StatePage from "@/components/StatePage";
import { ButtonLink, buttonClass } from "@/components/ui";
import { verifyToken } from "@/lib/newsletter/token";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string; status?: string }> };

const EYEBROW = "Weekly wellness letter";

export default async function UnsubscribePage({ searchParams }: Props) {
  const { token, status } = await searchParams;

  if (status === "done") {
    return (
      <StatePage
        icon="check" eyebrow={EYEBROW} title="You're" italicTail="unsubscribed."
        actions={
          <>
            <ButtonLink href="/subscribe" variant="forest" stack>Subscribe again</ButtonLink>
            <ButtonLink href="/blog" variant="outline-forest" stack>Back to the journal</ButtonLink>
          </>
        }
      >
        <p>You won&apos;t get any more letters from us. Changed your mind? You can rejoin any time.</p>
      </StatePage>
    );
  }

  if (status === "error") {
    return (
      <StatePage
        icon="warning" eyebrow={EYEBROW} title="Something went" italicTail="wrong."
        actions={<ButtonLink href="/blog" variant="forest" stack>Back to the journal</ButtonLink>}
      >
        <p>We couldn&apos;t unsubscribe you just now. Please try the link again in a few minutes.</p>
      </StatePage>
    );
  }

  const subscriber = verifyToken(token, "unsubscribe");
  if (!subscriber || !token) {
    return (
      <StatePage
        icon="warning" eyebrow={EYEBROW} title="Invalid unsubscribe" italicTail="link."
        actions={<ButtonLink href="/blog" variant="forest" stack>Back to the journal</ButtonLink>}
      >
        <p>This link isn&apos;t valid. Use the unsubscribe link at the bottom of any WSH Alive email.</p>
      </StatePage>
    );
  }

  return (
    <StatePage
      icon="mail" eyebrow={EYEBROW} title="Unsubscribe?"
      actions={
        <form method="POST" action={`/api/unsubscribe?token=${encodeURIComponent(token)}`} className="max-md:w-full">
          <button type="submit" className={buttonClass("forest", "lg", "max-md:w-full")}>Unsubscribe</button>
        </form>
      }
    >
      <p>
        Stop sending the weekly letter to <strong className="font-semibold text-forest">{subscriber.email}</strong>?
      </p>
    </StatePage>
  );
}
