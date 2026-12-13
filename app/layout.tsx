import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Manrope, Poppins } from "next/font/google";
import {
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_TITLE,
  SITE_URL,
  structuredDataScript,
} from "@/lib/seo";
import "./globals.css";

// The site uses two families only. Poppins carries the interface, body copy and
// white headlines; Manrope carries the red accent lines, labels and captions.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-poppins",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-manrope",
});

const SHARE_TITLE = "Red Room Picture — Brand Films & Performance Marketing";
const SHARE_DESCRIPTION =
  "Corporate shoots, precision video editing and ROI-driven digital growth under one roof.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: "Red Room Picture", url: SITE_URL }],
  creator: "Red Room Picture",
  publisher: "Red Room Picture",
  category: "Video production",
  alternates: { canonical: "/" },
  // Added only when the Google Search Console token is set for the build, so
  // the tag is never published with an empty or placeholder value.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Red Room Picture",
    locale: "en_IN",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SHARE_TITLE,
    description: SHARE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#090909",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Set by proxy.ts on every request. Next.js stamps the same nonce onto its own
  // scripts; this one is ours, so it is applied by hand below.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${manrope.variable}`}
    >
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {children}
        {/* Structured data: read by Google, Bing and AI answer engines. */}
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: structuredDataScript }}
        />
      </body>
    </html>
  );
}
