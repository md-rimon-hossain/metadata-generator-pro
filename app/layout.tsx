import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

// NOTE: production domain for metaBoostAi
const SITE_URL = new URL("https://metaboostai.app");

export const metadata: Metadata = {
  title: {
    default: "metaBoostAi — AI Metadata Generator",
    template: "%s | metaBoostAi",
  },
  description:
    "metaBoostAi generates production-ready metadata for images — titles, descriptions and keyword lists tuned for stock platforms (Shutterstock, Adobe Stock, 123RF, Depositphotos and more). Fast, private, and high-quality.",
  applicationName: "metaBoostAi",
  keywords: [
    "metaBoostAi",
    "metadata generator",
    "AI metadata",
    "image keywords",
    "stock photo metadata",
    "Shutterstock",
    "Adobe Stock",
    "Depositphotos",
    "123RF",
  ],
  authors: [{ name: "metaBoostAi", url: "https://metaboostai.app" }],
  creator: "metaBoostAi",
  publisher: "metaBoostAi",
  metadataBase: SITE_URL,
  openGraph: {
    title: "metaBoostAi — AI Metadata Generator",
    description:
      "Generate SEO-optimized, platform-ready metadata for your images using state-of-the-art models. Export CSVs for stock marketplaces and save time.",
    url: SITE_URL.href,
    siteName: "metaBoostAi",
    images: [
      {
        url: `${SITE_URL.href}og-image.svg`,
        width: 1200,
        height: 630,
        alt: "metaBoostAi — AI Metadata Generator",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "metaBoostAi — AI Metadata Generator",
    description:
      "Fast, private, and high-quality metadata generation for stock photos. Get titles, keywords and descriptions tuned for every platform.",
    creator: "@metaboostai",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
    other: [{ rel: "manifest", url: "/site.webmanifest" }],
  },
};

// Next.js recommends exporting viewport and themeColor via generateViewport
export function generateViewport() {
  return {
    viewport: { width: "device-width", initialScale: 1 },
    themeColor: "#0ea5e9",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans custom-scrollbar antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
