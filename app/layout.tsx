import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AssistantChat from "@/components/AssistantChat";

// Self-hosted at build time by next/font: the fonts are downloaded and served
// from this origin, so a visitor's browser never requests Google Fonts.
// Fraunces is variable (weight and optical size), so 300–400 and the 350 the
// display type uses all come from one file per style.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "WSH Alive", template: "%s | WSH Alive" },
  description: "A calm space for workouts, nutrition, and lifestyle. Move well. Eat well. Live rooted.",
  openGraph: {
    title: "WSH Alive",
    description: "Move well. Eat well. Live rooted.",
    type: "website",
  },
};

// The homepage intro plays once per session: once it has run, the hero sets
// this flag, and later full loads skip it before first paint.
const introScript = `try{if(sessionStorage.getItem("wsh-intro"))document.documentElement.classList.add("no-intro")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="overflow-x-clip bg-paper font-sans text-forest antialiased">
        <SiteHeader />
        <main className="min-h-[60vh]">{children}</main>
        <SiteFooter />
        <AssistantChat />
      </body>
    </html>
  );
}
