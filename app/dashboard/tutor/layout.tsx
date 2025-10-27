import type { Metadata } from "next";
import { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./../../../app/globals.css";
import TutorDashboardHeader from "@/components/TutorDashboardHeader";
import TutorSideBar from "@/components/TutorSideBar";
import Footer from "@/components/Footer";
import RoleGuard from "@/components/RoleGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export const metadata: Metadata = {
  title: 'My Awesome Website',
  description: 'Learn about our services, team, and how to get in touch with us.',
  keywords: ['Next.js', 'React', 'Web Development', 'My Company'],
  openGraph: {
    title: 'My Awesome Website',
    description: 'Learn about our services, team, and how to get in touch with us.',
    url: 'https://www.myawesomewebsite.com',
    siteName: 'My Awesome Website',
    images: [
      {
        url: 'https://www.myawesomewebsite.com/og-image.jpg',
        width: 800,
        height: 600,
        alt: 'My Awesome Website Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  metadataBase: new URL('https://www.myawesomewebsite.com'),
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['TUTOR', 'ADMIN']}>
      <div className={`min-h-screen h-full flex flex-col ${geistSans.variable} ${geistMono.variable}`}>
        <TutorDashboardHeader />
        <div className="flex md:mt-[90px]">
          <div className="w-full md:w-3/12 hidden md:block">
            <TutorSideBar />
          </div>
          <div className="w-full md:w-9/12 hide-scrollbar main-border-top">
            <main>{children}</main>
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
