import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Playfair_Display, Inter } from "next/font/google";
import "./globals.css";
import LeftSidebar from "@/components/LeftSidebar";
import RightSidebar from "@/components/RightSidebar";
import ResponsiveLayout from "@/components/ResponsiveLayout";
import { Providers } from "@/components/Providers";
import CommandPalette from "@/components/CommandPalette";
import Navbar from "@/components/Navbar";
import DynamicTabBranding from "@/components/DynamicTabBranding";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Node.js - Deep Dive",
  description: "Comprehensive documentation and interactive masterclasses for building advanced systems.",
  icons: {
    icon: "/nodejs-favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/nodejs-favicon.svg" type="image/svg+xml" />
      </head>
      <body className="h-screen overflow-hidden flex flex-col">
        <Providers>
          {/* Dynamic Browser Tab Title & Favicon Synchronizer */}
          <DynamicTabBranding />

          {/* Top Navbar with Dynamic Track Tabs */}
          <Navbar />

          <CommandPalette />
          <ResponsiveLayout
            leftSidebar={<LeftSidebar />}
            rightSidebar={<RightSidebar />}
          >
            {children}
          </ResponsiveLayout>
        </Providers>
      </body>
    </html>
  );
}
