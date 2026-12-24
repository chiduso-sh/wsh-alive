"use client";
import { useRef, useState } from "react";
import { buttonClass } from "@/components/ui";
import { MAX_NAME_LENGTH, validateSubscriber } from "@/lib/newsletter/validate";

type Status = "idle" | "loading" | "sent";
type Errors = { name?: string; email?: string; form?: string };

const field = "h-[52px] w-full rounded-input border bg-forest px-[18px] text-base text-on-dark outline-none transition-[border-color,box-shadow] duration-150 focus:border-sprout focus:shadow-[0_0_0_3px_rgb(212_224_138/0.25)]";

// The newsletter sign-up card (double opt-in): posts to /api/subscribe, which
// emails a confirmation link. `onSent` lets a page replace itself with a
// "check your inbox" state; without it the card shows the confirmation.
export default function SubscribeForm({ onSent, className = "" }: { onSent?: (email: string) => void; className?: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot, hidden from people
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const nameInput = useRef<HTMLInputElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subscriber = validateSubscriber({ name, email });
    if (typeof subscriber === "string") {
      // The validator checks the name first, so a valid stand-in email tells
      // us which field the message is about.
      const nameProblem = typeof validateSubscriber({ name, email: "a@b.co" }) === "string";
      setErrors(nameProblem ? { name: subscriber } : { email: subscriber });
      (nameProblem ? nameInput : emailInput).current?.focus();
      return;
    }

    setErrors({});
    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...subscriber, company }),
      });
      const data: { error?: string } = await res.json().catch(() => ({}));
      if (res.ok) {
        if (onSent) onSent(subscriber.email);
        else setStatus("sent");
        return;
      }
      setStatus("idle");
      setErrors({ form: data.error || "Something went wrong. Try again." });
    } catch {
      setStatus("idle");
      setErrors({ form: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  const card = `on-dark flex min-w-0 flex-col gap-[18px] rounded-cover bg-forest-raised p-6 md:p-9 ${className}`;

  if (status === "sent") {
    return (
      <div className={`${card} rise justify-center text-center`} role="status">
        <p className="m-0 font-serif text-[28px] leading-tight">Check your inbox</p>
        <p className="m-0 text-base leading-relaxed text-on-dark-muted">We&apos;ve sent a confirmation link. Click it to start getting the letter.</p>
      </div>
    );
  }

  const input = (id: "name" | "email") =>
    `${field} ${errors[id] ? "border-alert" : "border-line-dark"}`;

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={status === "loading"} className={card}>
      <div className="flex flex-col gap-2">
        <label htmlFor="nl-name" className="text-sm font-medium text-on-dark-nav">Your name</label>
        <input
          ref={nameInput} id="nl-name" type="text" placeholder="Ada" value={name} autoComplete="given-name"
          maxLength={MAX_NAME_LENGTH} onChange={e => setName(e.target.value)} required className={input("name")}
          aria-invalid={!!errors.name} aria-describedby={errors.name ? "nl-name-error" : undefined}
        />
        {errors.name && <p id="nl-name-error" className="m-0 text-[13px] text-alert-text">{errors.name}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="nl-email" className="text-sm font-medium text-on-dark-nav">Email address</label>
        <input
          ref={emailInput} id="nl-email" type="email" placeholder="you@example.com" value={email} autoComplete="email"
          onChange={e => setEmail(e.target.value)} required className={input("email")}
          aria-invalid={!!errors.email} aria-describedby={errors.email ? "nl-email-error" : undefined}
        />
        {errors.email && <p id="nl-email-error" className="m-0 text-[13px] text-alert-text">{errors.email}</p>}
      </div>
      {/* Honeypot: off-screen and skipped by keyboard and screen readers, so only bots fill it in. */}
      <input
        type="text" name="company" value={company} onChange={e => setCompany(e.target.value)}
        tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <button type="submit" disabled={status === "loading"} className={buttonClass("sprout", "lg", "mt-1.5 w-full disabled:opacity-70")}>
        {status === "loading" ? "Joining…" : "Join the community"}
      </button>
      {errors.form && <p className="m-0 text-center text-[13px] text-alert-text" role="alert">{errors.form}</p>}
      <p className="m-0 text-center text-[13px] text-on-dark-subtle">We&apos;ll email you a link to confirm. Unsubscribe any time.</p>
    </form>
  );
}
