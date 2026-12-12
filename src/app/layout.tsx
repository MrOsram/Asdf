import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://mrosram.github.io/Asdf/"),
  applicationName: "لالاموز",
  title: "لالاموز — پنج آزمون برای شناخت خودت",
  description:
    "پنج آزمون کوتاه برای اینکه توانایی‌هات رو بهتر بشناسی و یه تصویر روشن‌تر از خودت داشته باشی.",
  openGraph: {
    title: "لالاموز — پنج آزمون برای شناخت خودت",
    description: "پنج آزمون کوتاه؛ یه نگاه روشن‌تر به توانایی‌هایی که داری.",
    siteName: "لالاموز",
    url: "https://mrosram.github.io/Asdf/",
    type: "website",
    images: [{
      url: "https://mrosram.github.io/Asdf/images/journey-hero.jpg",
      width: 1365,
      height: 768,
      alt: "دروازه‌ای کوهستانی زیر نور فانوس‌ها در دل شب",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "لالاموز — پنج آزمون برای شناخت خودت",
    description: "پنج آزمون کوتاه؛ یه نگاه روشن‌تر به توانایی‌هایی که داری.",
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
    <html lang="fa" dir="rtl">
      <body className="bg-ink text-washi antialiased">{children}</body>
    </html>
  );
}
