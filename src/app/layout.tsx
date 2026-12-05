import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { APP_NAME } from "@/lib/constants";
import { themeBootScript } from "@/lib/theme-script";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: APP_NAME,
    template: "%s · Review Agent",
  },
  description:
    "Paste contract text, run a playbook risk review, assign counsel, and track renewals from one legal operations desk.",
  applicationName: APP_NAME,
  openGraph: {
    title: APP_NAME,
    description: "Playbook flags, reviewer assignments, and renewal tracking for legal operations teams.",
    type: "website",
    siteName: "Review Agent",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
