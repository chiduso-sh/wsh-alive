"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Wordmark, buttonClass } from "@/components/ui";
import { CATEGORIES, CATEGORY_SLUGS } from "@/lib/categories";
import { useHeaderTone } from "@/lib/header-tone";

export const NAV_LINKS: [string, string][] = [
  ["Journal", "/blog"],
  ...CATEGORY_SLUGS.map(slug => [CATEGORIES[slug].label, `/${slug}`] as [string, string]),
  ["About", "/about"],
];

// Pages whose first band is forest, so the header sits on dark.
const DARK_ROUTES = new Set(["/", "/subscribe", ...CATEGORY_SLUGS.map(s => `/${s}`)]);

function isCurrent(pathname: string, href: string) {
  return href === "/blog" ? pathname === "/blog" || pathname.startsWith("/blog/") : pathname === href;
}

export default function SiteHeader() {
  const pathname = usePathname();
  const toneOverride = useHeaderTone();
  const dark = toneOverride ? toneOverride === "dark" : DARK_ROUTES.has(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // After 80px the header compacts and blurs; it hides on scroll down and
  // comes back on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 80);
      setHidden(y > 80 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);

  const ground = dark
    ? scrolled ? "bg-forest/90 backdrop-blur-md" : "bg-forest"
    : `border-b border-line ${scrolled ? "bg-paper/90 backdrop-blur-md" : "bg-paper"}`;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[transform,background-color] duration-300 ease-soft ${ground} ${dark ? "on-dark text-on-dark" : "text-forest"} ${hidden && !menuOpen ? "-translate-y-full" : "translate-y-0"}`}
      >
        <nav aria-label="Main" className={`wrap flex items-center justify-between gap-5 transition-[padding] duration-300 ease-soft ${scrolled ? "py-3.5" : "py-6"}`}>
          <Link href="/" aria-label="WSH Alive, home"><Wordmark tone={dark ? "dark" : "light"} className="text-[28px]" /></Link>

          <ul className="m-0 hidden list-none gap-[30px] p-0 text-[15px] lg:flex">
            {NAV_LINKS.map(([label, href]) => {
              const current = isCurrent(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className={`transition-colors duration-200 ${dark ? "text-on-dark-nav hover:text-on-dark" : "text-body hover:text-moss"} ${current ? `border-b-[1.5px] pb-[3px] ${dark ? "border-sprout text-on-dark" : "border-clay text-forest"}` : ""}`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <Link href="/subscribe" className={`max-md:hidden ${buttonClass(dark ? "sprout" : "forest", "md")}`}>Subscribe</Link>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              className={`flex size-11 items-center justify-center rounded-full border lg:hidden ${dark ? "border-line-dark" : "border-line"}`}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </nav>
      </header>
      {menuOpen && <MobileMenu pathname={pathname} onClose={closeMenu} />}
    </>
  );
}

// Full-screen forest overlay below 1024px: scroll locked, focus trapped,
// closes on Escape and on route change.
function MobileMenu({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const dialog = useRef<HTMLDivElement>(null);
  const openedAt = useRef(pathname);

  useEffect(() => {
    if (pathname !== openedAt.current) onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab" || !dialog.current) return;
      const items = dialog.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={dialog}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="on-dark fixed inset-0 z-[60] flex animate-[fade_0.2s_ease-out] flex-col overflow-y-auto bg-forest text-on-dark lg:hidden"
    >
      <div className="wrap flex items-center justify-between py-6">
        <Link href="/" onClick={onClose}><Wordmark tone="dark" className="text-[28px]" /></Link>
        <button type="button" data-autofocus onClick={onClose} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full border border-line-dark">
          <Icon name="close" size={20} />
        </button>
      </div>
      <nav aria-label="Menu" className="wrap flex flex-col pt-4">
        {NAV_LINKS.map(([label, href], i) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            className="rise flex items-center justify-between border-b border-line-dark py-4 font-serif text-[clamp(32px,6vw,48px)] tracking-[-0.01em]"
            style={{ animationDelay: `${0.05 + i * 0.04}s` }}
          >
            {label}
            <Icon name="arrow" size={22} strokeWidth={2} className="nudge" />
          </Link>
        ))}
      </nav>
      <div className="wrap mt-auto flex flex-col gap-5 pt-10 pb-10">
        <Link href="/subscribe" onClick={onClose} className={buttonClass("sprout", "lg", "w-full")}>
          Join the weekly letter <Icon name="arrow" size={18} strokeWidth={2} className="nudge" />
        </Link>
        <div className="flex flex-wrap gap-5 text-[15px] text-on-dark-muted">
          <Link href="/contact" onClick={onClose}>Contact</Link>
          <Link href="/privacy" onClick={onClose}>Privacy</Link>
          <a href="https://instagram.com">Instagram</a>
        </div>
      </div>
    </div>
  );
}
