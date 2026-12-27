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
        {/* Soft ambient background blobs — blurred rather than a hard-edged
            CSS gradient, for a smooth diffuse glow instead of visible rings. */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-32 -top-32 h-[32rem] w-[32rem] rounded-full bg-blue-500/20 blur-[120px] transform-gpu" />
          <div className="absolute -right-20 top-1/4 h-[28rem] w-[28rem] rounded-full bg-blue-400/10 blur-[120px] transform-gpu" />
          <div className="absolute -left-20 bottom-1/4 h-[30rem] w-[30rem] rounded-full bg-yellow-300/20 blur-[120px] transform-gpu" />
          <div className="absolute -right-24 -bottom-24 h-[30rem] w-[30rem] rounded-full bg-pink-400/15 blur-[120px] transform-gpu" />
        </div>
        {children}
      </body>
    </html>
  );
}
