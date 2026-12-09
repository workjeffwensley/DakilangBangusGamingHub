import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/site";
import "./globals.css";

// Title is built from lib/site.ts so the DTI-approved business name stays in
// sync everywhere (browser tab, Google results, TikTok/LinkIn/bio previews).
const DESCRIPTION = `100% Legit and DTI-registered MLBB pilot service by ${SITE.registeredBusinessName}. Price per star from Epic to Mythical Immortal, Hero Spam add-on, GCash & QR Ph payment, fast and secured.`;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  ),
  title: {
    default: SITE.pageTitle,
    template: `%s · ${SITE.pageTitle}`,
  },
  description: DESCRIPTION,
  icons: { icon: "/images/Dakilang Bangus Avatar.png" },
  openGraph: {
    title: SITE.pageTitle,
    description: DESCRIPTION,
    siteName: SITE.fullName,
    images: ["/images/Dakilang Bangus Avatar.png"],
  },
  other: {
    // Machine-readable provenance for reviewers (PayMongo, banks) and buyers.
    "business:registered-name": SITE.registeredBusinessName,
    "business:registry": "DTI Business Name Registration",
    "business:validity": SITE.validity,
    "business:territorial-scope": SITE.territorialScope,
  },
};

export const viewport: Viewport = {
  themeColor: "#0E4A28",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
