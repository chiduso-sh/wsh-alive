"use client";
import { useEffect } from "react";

// The homepage intro plays once per session. Once it has finished, mark the
// session and switch the intro classes off, so coming back to the homepage
// (by link or by reload, see app/layout.tsx) shows it already settled.
export default function IntroFlag() {
  useEffect(() => {
    const done = () => {
      try { sessionStorage.setItem("wsh-intro", "1"); } catch {}
      document.documentElement.classList.add("no-intro");
    };
    if (document.documentElement.classList.contains("no-intro")) return;
    const timer = window.setTimeout(done, 2600);
    return () => { window.clearTimeout(timer); done(); };
  }, []);
  return null;
}
