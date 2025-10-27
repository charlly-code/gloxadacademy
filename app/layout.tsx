import type { Metadata } from "next";
import { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientLayout from "@/components/ClientLayout"; // ✅ NEW

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gloxad Academy - Learn. Grow. Get Certified.",
  description: "Upgrade your skills with expert-led courses in design, coding, data analysis, and more. Study at your own pace and earn industry-recognized certifications.",
  keywords: ["Online Learning", "Courses", "Certification", "Skills Development", "Gloxad Academy", "Education", "Training"],
  openGraph: {
    title: "Gloxad Academy - Learn. Grow. Get Certified.",
    description: "Upgrade your skills with expert-led courses in design, coding, data analysis, and more. Study at your own pace and earn industry-recognized certifications.",
    url: "https://gloxad-academy.com",
    siteName: "Gloxad Academy",
    images: [
      {
        url: "https://gloxad-academy.com/og-image.jpg",
        width: 800,
        height: 600,
        alt: "Gloxad Academy - Online Learning Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  metadataBase: new URL("https://gloxad-academy.com"),
  viewport: "width=device-width, initial-scale=1",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={` min-h-screen flex flex-col ${geistSans.variable} ${geistMono.variable}`}>
        <ClientLayout>{children}</ClientLayout>
        <Footer />
      </body>
    </html>
  );
}
