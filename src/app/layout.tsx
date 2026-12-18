import type { Metadata } from "next";
import { siteOrigin } from "@/lib/site";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: { default: "Fusion Lets", template: "%s · Fusion Lets" },
  description: "Guaranteed rent and property management for homes across London and surrounding areas.",
  alternates: { canonical: "./" },
  openGraph: { url: "./" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
