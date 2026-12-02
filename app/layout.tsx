import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Music Club — Grow Together, Create Together",
  description: "A creator network for musicians, YouTubers, producers, DJs and independent artists.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}