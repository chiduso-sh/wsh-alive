import type { Metadata } from "next";
import Link from "next/link";
import { AskCardButton } from "@/components/ArticleActions";
import CopyButton from "@/components/CopyButton";
import { ButtonLink, Eyebrow, buttonClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with WSH Alive by email.",
};

const CONTACT_EMAIL = "illusionsstudios2020@gmail.com";

export default function ContactPage() {
  return (
    <section className="wrap sec flex flex-col gap-12 lg:pt-[88px] lg:pb-30">
      <div className="flex max-w-[900px] flex-col gap-[22px]">
        <Eyebrow>Contact</Eyebrow>
        <h1 className="rise m-0 font-serif text-[clamp(48px,6.4vw,96px)] leading-[0.98] font-[350] tracking-[-0.03em]">
          Say hello, <em className="font-light text-moss">we read everything.</em>
        </h1>
        <p className="rise m-0 max-w-[620px] text-[19px] leading-relaxed text-body xl:text-[21px]" style={{ animationDelay: ".2s" }}>
          Questions about an article, an idea for the journal or feedback on the newsletter: send us an email.
        </p>
      </div>

      <div className="flex flex-wrap items-stretch gap-6">
        <div className="reveal on-dark flex min-w-0 flex-[2_1_520px] flex-col gap-[22px] rounded-[28px] bg-forest px-6 py-8 text-on-dark md:px-12 md:py-11">
          <Eyebrow tone="sprout" className="text-xs">Email</Eyebrow>
          <p className="m-0 font-serif text-[clamp(22px,2.8vw,38px)] leading-[1.15] wrap-anywhere">{CONTACT_EMAIL}</p>
          <div className="mt-2 flex flex-wrap gap-3 max-md:flex-col">
            <ButtonLink href={`mailto:${CONTACT_EMAIL}`} variant="sprout" arrow stack>Write to us</ButtonLink>
            <CopyButton
              text={CONTACT_EMAIL} label="Copy address" copiedStatus="Email address copied"
              className={buttonClass("outline-dark", "lg", "px-6 font-medium max-md:w-full")}
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-6">
          <div className="reveal flex flex-auto flex-col gap-3 rounded-[28px] bg-sage-soft p-8">
            <h2 className="m-0 font-serif text-2xl leading-tight font-normal">Want your newsletter data removed?</h2>
            <p className="m-0 text-base leading-relaxed text-body">
              Email us from the address you subscribed with. The{" "}
              <Link href="/privacy" className="text-moss underline underline-offset-[3px] hover:text-clay">privacy page</Link> explains what we keep.
            </p>
          </div>
          <AskCardButton className="reveal" title="Quick question about an article?" subtitle="Ask WSH, the journal's assistant." />
        </div>
      </div>
    </section>
  );
}
