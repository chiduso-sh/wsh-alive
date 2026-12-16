import { describe, expect, it } from "vitest";
import { confirmEmail, welcomeEmail } from "@/lib/newsletter/emails";

// The templates inline the subscriber's name into HTML, so escaping matters:
// a name containing markup must not become live markup in the email.
describe("email templates", () => {
  it("escapes the name in the confirm email", () => {
    const { html } = confirmEmail('<script>alert(1)</script>', "https://x.co/c");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("escapes the name in the welcome email", () => {
    const { html } = welcomeEmail('Ada "Lovelace" <b>', "https://x.co", "https://x.co/u");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;");
    expect(html).toContain("&quot;Lovelace&quot;");
  });

  it("escapes URLs used in hrefs", () => {
    const { html } = confirmEmail("Ada", 'https://x.co/c?a="><script>');
    expect(html).not.toContain('"><script>');
    expect(html).toContain("&quot;&gt;&lt;script&gt;");
  });

  it("includes the confirm URL and a 48-hour notice", () => {
    const { html, text, subject } = confirmEmail("Ada", "https://x.co/confirm");
    expect(subject).toMatch(/confirm/i);
    expect(html).toContain("https://x.co/confirm");
    expect(text).toContain("https://x.co/confirm");
    expect(html).toContain("48 hours");
  });

  it("welcome email links the journal and unsubscribe URL", () => {
    const { html, text } = welcomeEmail("Ada", "https://x.co", "https://x.co/api/unsubscribe?token=t");
    expect(html).toContain("https://x.co/blog");
    expect(text).toContain("https://x.co/blog");
    expect(html).toContain("https://x.co/api/unsubscribe?token=t");
  });
});
