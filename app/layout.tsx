import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  ),
  title: "Dakilang Bangus Gaming Hub",
  description:
    "100% Legit and DTI-registered MLBB pilot service. Price per star from Epic to Mythical Immortal, Hero Spam add-on, GCash & QR Ph payment, fast and secured.",
  icons: { icon: "/images/Dakilang Bangus Avatar.png" },
  openGraph: {
    title: "Dakilang Bangus Gaming Hub",
    description:
      "Pilot Service · Tournament Rental · Lobby · Top-up Diamond. Fast, legit and secured — DTI registered.",
    images: ["/images/Dakilang Bangus Avatar.png"],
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
