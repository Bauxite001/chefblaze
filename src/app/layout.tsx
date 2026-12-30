import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anybody/standard.css";
import "@fontsource-variable/instrument-sans/wght.css";
import "@/styles/globals.css";
import { siteUrl } from "@/lib/env";
import { loadGate } from "@/lib/load-gate";

const description = "Chef Blaze is Agbo Precious, a chef for hire. See the food he has cooked, where he has worked, and book him.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Chef Blaze | Agbo Precious", template: "%s | Chef Blaze" },
  description,
  applicationName: "Chef Blaze",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Chef Blaze", title: "Chef Blaze", description, url: "/", locale: "en_NG", images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Blaze logo above a pan over a live flame" }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#120c0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: loadGate }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
