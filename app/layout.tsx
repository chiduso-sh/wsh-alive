import type { Metadata } from "next";
import { Playfair_Display, Jost } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

// Self-hosted at build time by next/font: the fonts are downloaded and served
// from this origin, so a visitor's browser never requests Google Fonts. The
// weights/styles match what the old Google Fonts <link> loaded (Playfair 400/500
// with 400 italic for the logo; Jost 300/400/500, italics faux as before).
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});
import Footer from "@/components/Footer";
import AssistantChat from "@/components/AssistantChat";

export const metadata: Metadata = {
  title: { default: "WSH Alive", template: "%s | WSH Alive" },
  description: "A calm space for workouts, nutrition, and lifestyle. Move well. Eat well. Live rooted.",
  openGraph: {
    title: "WSH Alive",
    description: "Move well. Eat well. Live rooted.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${jost.variable}`}>
      <body className="bg-warm-white font-sans text-bark antialiased">
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <Footer />
        <AssistantChat />
      </body>
    </html>
  );
}
