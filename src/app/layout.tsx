import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mrosram.github.io/Asdf/"),
  applicationName: "LaLaMoz",
  title: "LaLaMoz — The Fivefold Trial",
  description:
    "A considered journey through five short trials. Discover your strengths and meet your own profile.",
  openGraph: {
    title: "LaLaMoz — The Fivefold Trial",
    description: "Five short trials. A clearer view of the strengths you carry.",
    siteName: "LaLaMoz",
    url: "https://mrosram.github.io/Asdf/",
    type: "website",
    images: [{
      url: "https://mrosram.github.io/Asdf/images/journey-hero.jpg",
      width: 1365,
      height: 768,
      alt: "A lantern-lit mountain gate beneath a night sky",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "LaLaMoz — The Fivefold Trial",
    description: "Five short trials. A clearer view of the strengths you carry.",
    images: ["https://mrosram.github.io/Asdf/images/journey-hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#08090b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@400;600;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-ink text-washi antialiased">{children}</body>
    </html>
  );
}
