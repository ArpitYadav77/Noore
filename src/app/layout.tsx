import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { brand } from "@/lib/brand";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const gilda = localFont({ src: "../../public/fonts/gilda-display-latin-400-normal.woff2", variable: "--font-gilda", display: "swap" });
const mukta = localFont({ src: [{ path: "../../public/fonts/mukta-latin-400-normal.woff2", weight: "400" }, { path: "../../public/fonts/mukta-latin-500-normal.woff2", weight: "500" }, { path: "../../public/fonts/mukta-latin-600-normal.woff2", weight: "600" }], variable: "--font-mukta", display: "swap" });
const muktaDeva = localFont({ src: "../../public/fonts/mukta-devanagari-400-normal.woff2", variable: "--font-mukta-deva", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand.studio}: ${brand.tagline}`, template: `%s | ${brand.name}` },
  description: brand.description,
  openGraph: { type: "website", siteName: brand.studio, title: brand.tagline, description: brand.description, images: [{ url: "/brand/share.jpg", width: 1200, height: 630 }] },
};
export const viewport: Viewport = { themeColor: "#fbf7ef", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-IN" className={`${gilda.variable} ${mukta.variable} ${muktaDeva.variable}`}><body>{children}</body></html>;
}
