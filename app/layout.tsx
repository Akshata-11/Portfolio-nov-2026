import type { Metadata } from "next";
import { JetBrains_Mono, Playfair_Display } from "next/font/google";
import { profile } from "@/lib/resume-data";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
  style: ["italic"],
});

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.title}`,
  description: profile.summary,
  authors: [{ name: profile.name }],
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description: profile.summary,
    type: "website",
  },
};

// Soft ambient glow drawn as one layer of gradients with a gaussian-like
// falloff (many eased stops, no hard edge). This replaced four fixed
// `blur-[120px]` elements: large blur filters on fixed layers eat GPU memory
// on phones, which made the browser drop already-painted sections while
// scrolling back up (they came back blank/late).
function glow(rgb: string, alpha: number, at: string, radius: number) {
  const a = (k: number) => `rgb(${rgb} / ${+(alpha * k).toFixed(4)})`;
  return `radial-gradient(circle ${radius}px at ${at}, ${a(1)} 0%, ${a(0.85)} 22%, ${a(0.55)} 42%, ${a(0.28)} 60%, ${a(0.1)} 78%, ${a(0.02)} 92%, transparent 100%)`;
}

const AMBIENT_BACKGROUND = [
  glow("59 130 246", 0.2, "128px 128px", 520), // blue, top-left
  glow("96 165 250", 0.1, "calc(100% - 144px) calc(25% + 224px)", 480), // blue, right
  glow("253 224 71", 0.2, "160px calc(75% - 240px)", 500), // yellow, left
  glow("244 114 182", 0.15, "calc(100% - 144px) calc(100% - 144px)", 500), // pink, bottom-right
].join(", ");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://covers.openlibrary.org" />
        <link rel="preconnect" href="https://is1-ssl.mzstatic.com" />
      </head>
      <body className="min-h-full flex flex-col text-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{ background: AMBIENT_BACKGROUND }}
        />
        {children}
      </body>
    </html>
  );
}
