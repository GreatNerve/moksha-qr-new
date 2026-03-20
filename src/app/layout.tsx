import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rumbleBrave = localFont({
  src: "../../public/fonts/Rumble Brave.otf",
  variable: "--font-rumble-brave",
  weight: "400",
});

const optima = localFont({
  src: "../../public/fonts/OptimaLTPro-Roman.otf",
  variable: "--font-optima",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Moksha 2026",
  description:
    "Moksha 2026 - The annual cultural festival of NSUT (Netaji Subhas University of Technology).",
  keywords: [
    "Moksha",
    "Moksha 2026",
    "NSUT",
    "Netaji Subhas University of Technology",
    "cultural festival",
    "college fest",
    "Delhi",
  ],
  authors: [{ name: "Moksha Team" }],
  creator: "Moksha Team",
  openGraph: {
    title: "Moksha 2026",
    description:
      "The annual cultural festival of NSUT (Netaji Subhas University of Technology).",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "https://res.cloudinary.com/duskgvnh4/image/upload/v1772558396/og-main_verqvk.png",
        width: 1200,
        height: 630,
        alt: "Moksha 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Moksha 2026",
    description:
      "The annual cultural festival of NSUT (Netaji Subhas University of Technology).",
    images: [
      {
        url: "https://res.cloudinary.com/duskgvnh4/image/upload/v1772558396/og-main_verqvk.png",
        width: 1200,
        height: 630,
        alt: "Moksha 2026",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: [
    {
      rel: "icon",
      type: "image/png",
      sizes: "48x48",
      url: "/favicon-48x48.png",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="snap-y">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${rumbleBrave.variable} ${optima.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
