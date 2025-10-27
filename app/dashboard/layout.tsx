"use client";
import type { Metadata } from "next";
import { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./../../app/globals.css";
import DashboardHeader from "@/components/DashboardHeader";
import Footer from "@/components/Footer";
import RoleGuard from "@/components/RoleGuard";
import { usePathname } from "next/navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isTutorDashboard = pathname.startsWith("/dashboard/tutor");
  const isAdminDashboard = pathname.startsWith("/dashboard/admin");
  const isDashboard = pathname.startsWith("/dashboard");

  return (
    <RoleGuard allowedRoles={['STUDENT', 'TUTOR', 'ADMIN']}>
      <div className={`min-h-screen flex flex-col ${geistSans.variable} ${geistMono.variable}`}>
        {isDashboard && !isTutorDashboard && !isAdminDashboard && <DashboardHeader />}
        <main>{children}</main>
      </div>
    </RoleGuard>
  );
}
