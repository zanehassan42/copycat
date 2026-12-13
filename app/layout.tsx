import type { Metadata, Viewport } from "next";
import { Fredoka, Inter } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-fredoka" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Copycat · start trends, catch them early",
  description: "A free daily game about starting trends and catching them early.",
  other: {
    "claude:search":
      "Copycat, a daily trend game prototype. Answer three prompts by starting your own answer or riding one from a live feed, then watch a simulated crowd copy it over 24 hours with a cat parade and rolling counter. Night rooftop look with a deadpan black cat mascot, like daily web games such as Wordle.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1a0f33",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
