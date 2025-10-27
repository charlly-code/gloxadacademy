'use client';

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from "react";
import { authFetch } from '@/lib/auth-client';

export default function Header() {
    const [query, setQuery] = useState("");
    const router = useRouter();
    const pathname = usePathname();
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    useEffect(()=>{
        (async()=>{
            try{
                const res = await authFetch('/api/messages');
                const convs = res.ok ? await res.json() : [];
                setUnreadMessageCount((convs || []).length || 0);
            } catch {
                setUnreadMessageCount(0);
            }
        })()
    },[])

    const isTutorPage = pathname.includes("/tutor");

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!query) return;
            // Navigate to /search?q=your-query
            router.push(`/search?q=${encodeURIComponent(query)}`);
    };
    return (
        <>
            <nav className="w-full max-w-6x mx-auto px-6" style={{height: '100%'}}>
                <ul className="list-none tutor-sidebar h-full">
                    <li>
                        <Link
                        href="/dashboard/tutor"
                        className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor' ? 'active-sidebar-btn' : ''}`}
                        >
                        {/* Dashboard Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h7v7H4z" />
                            <path d="M13 4h7v7h-7z" />
                            <path d="M13 13h7v7h-7z" />
                            <path d="M4 13h7v7H4z" />
                        </svg>
                        Dashboard
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link
                        href="/dashboard/tutor/categories"
                        className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/categories' ? 'active-sidebar-btn' : ''}`}
                        >
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                        Categories
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link
                        href="/dashboard/tutor/my-courses"
                        className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/my-courses' || pathname.startsWith('/dashboard/tutor/course-details') ? 'active-sidebar-btn' : ''}`}
                        >
                        {/* Book Icon (Custom SVG for consistency) */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V6.5A2.5 2.5 0 0 0 17.5 4H6.5A2.5 2.5 0 0 0 4 6.5v13z" />
                            <path d="M12 2v20"></path>
                        </svg>
                        My Courses
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="/dashboard/tutor/upload-course" className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/upload-course' || pathname.startsWith('/dashboard/tutor/curriculum') || pathname.startsWith('/dashboard/tutor/advance-info') || pathname.startsWith('/dashboard/tutor/publish-course') ? 'active-sidebar-btn' : ''}`}>
                        {/* Document Upload Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="12" y1="12" x2="12" y2="18"></line>
                            <line x1="9" y1="15" x2="15" y2="15"></line>
                        </svg>
                        Upload Courses
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="/dashboard/tutor/messages" className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/messages' ? 'active-sidebar-btn' : ''}`}>
                            {/* Chat/Comment Bubble Icon */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                            </svg>
                            Messages
                            {/* Message Counter Badge */}
                            {unreadMessageCount > 0 && (
                            <span className="ml-auto inline-flex items-center justify-center h-5 min-w-[20px] rounded-full bg-red-500 text-white text-xs font-bold px-2">
                                {unreadMessageCount}
                            </span>
                            )}
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="/dashboard/tutor/reviews" className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/reviews' ? 'active-sidebar-btn' : ''}`}>
                        {/* Star Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        Review
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="/dashboard/tutor/my-earning" className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/my-earning' ? 'active-sidebar-btn' : ''}`}>
                        {/* Wallet Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-3.5a1.5 1.5 0 0 0 0 3H18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14c1.66 0 3-1.34 3-3V8a2 2 0 0 0-2-2h-2"></path>
                        </svg>
                        My Earning
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="/dashboard/tutor/account" className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/account' ? 'active-sidebar-btn' : ''}`}>
                        {/* User Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        Account
                        </Link>
                    </li>
                    <li className="mt-4">
                        <Link href="" className="flex items-center gap-3 sidebar-btn">
                        {/* Logout/Sign Out Icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        Logout
                        </Link>
                    </li>
                </ul>
            </nav>
            
        </>
        
    );

}
