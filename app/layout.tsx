import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://todayingfw.ca"),
  title: "Today in GFW · Proud of our town. Excited for our future.",
  description: "An independent community initiative to understand, connect and build a more prosperous Grand Falls-Windsor.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Today in GFW — Proud of our town. Excited for our future.",
    description: "Understand our town, discover opportunities and help shape our future.",
    type: "website",
    images: [{ url: "/assets/social-card.png", width: 1200, height: 630, alt: "Today in GFW" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><meta name="theme-color" content="#153e43" /><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap" rel="stylesheet" /></head><body>{children}</body></html>;
}
