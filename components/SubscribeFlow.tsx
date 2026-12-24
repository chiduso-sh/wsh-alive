"use client";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import StatePage from "@/components/StatePage";
import SubscribeForm from "@/components/SubscribeForm";
import { ButtonLink, buttonClass } from "@/components/ui";
import { setHeaderTone } from "@/lib/header-tone";

// /subscribe: the sign-up page, then a "Check your inbox" state once the form
// is sent. The state replaces the page (and lightens the header, since it sits
// on paper); "Use a different email" brings the empty form back.
export default function SubscribeFlow({ intro, after }: { intro: React.ReactNode; after: React.ReactNode }) {
  const [sentTo, setSentTo] = useState<string | null>(null);

  // Switch states, then set the header, go to the top and move focus to the
  // new state's heading (or the form's first field).
  function show(email: string | null) {
    flushSync(() => setSentTo(email));
    setHeaderTone(email ? "light" : null);
    window.scrollTo({ top: 0 });
    document.getElementById(email ? "sent-title" : "nl-name")?.focus({ preventScroll: true });
  }

  useEffect(() => () => setHeaderTone(null), []);

  if (sentTo) {
    return (
      <StatePage
        icon="mail" eyebrow="Almost there" title="Check your" italicTail="inbox." headingId="sent-title"
        actions={
          <>
            <ButtonLink href="/blog" variant="forest" stack>Back to the journal</ButtonLink>
            <button type="button" onClick={() => show(null)} className={buttonClass("outline-forest", "lg", "max-md:w-full")}>
              Use a different email
            </button>
          </>
        }
      >
        <p>
          We&apos;ve sent a confirmation link to <strong className="font-semibold text-forest">{sentTo}</strong>. Click it to join — you won&apos;t be added to the list until you do.
        </p>
        <p className="text-[15px] text-muted">Nothing after a few minutes? Check your spam folder, or try again.</p>
      </StatePage>
    );
  }

  return (
    <>
      <section className="on-dark bg-forest text-on-dark">
        <div className="wrap sec flex flex-wrap items-start gap-x-[72px] gap-y-14 lg:pt-16 lg:pb-[104px]">
          {intro}
          <div className="rise flex min-w-0 flex-[1_1_400px]" style={{ animationDelay: ".3s" }}>
            <SubscribeForm onSent={show} className="flex-[1_1_360px]" />
          </div>
        </div>
      </section>
      {after}
    </>
  );
}
