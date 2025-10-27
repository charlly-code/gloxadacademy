'use client';

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from "react";
import { FiUsers, FiMessageCircle, FiStar, FiCreditCard, FiSettings, FiLogOut, FiLayout, FiEdit3, FiBookOpen } from 'react-icons/fi';

export default function Header() {
    const [query, setQuery] = useState("");
    const [userData, setUserData] = useState<any>(null);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const router = useRouter();
    const pathname = usePathname();

    // Fetch user data and notifications
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/user/notifications');
                if (res.ok) {
                    const data = await res.json();
                    setUserData(data.user);
                    setUnreadMessageCount(data.unreadMessageCount);
                }
            } catch (error) {
                console.error('Error fetching user data:', error);
            }
        })();
    }, []);

    const isTutorPage = pathname.includes("/tutor");

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!query) return;
        // Navigate to /search?q=your-query
        router.push(`/search?q=${encodeURIComponent(query)}`);
    };

    const isLinkActive = (href: string) => {
        return pathname === href;
    };

    return (
        <div className="flex flex-col tutor-sidebar h-full bg-white text-gray-800 p-4 shadow-lg rounded-lg">
            {/* Top User/Admin Section */}
            <div className="flex items-center gap-2 mb-8">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                    {userData?.initials || 'A'}
                </div>
                <div className="text-sm font-semibold">{userData?.fullName || 'Admin'}</div>
            </div>

            {/* Sidebar Navigation */}
            <nav className="flex-1">
                <ul className="space-y-2">
                    {/* Overview */}
                    <li>
                        <Link
                            href="/dashboard/admin"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiLayout size={24} />
                            <span>Overview</span>
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="/dashboard/admin/tutors"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                pathname.startsWith('/dashboard/admin/tutors') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiUsers size={24} />
                            <span>Tutors Management</span>
                        </Link>
                    </li>
                    {/* Students Management */}
                    <li>
                        <Link
                            href="/dashboard/admin/students"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                pathname.startsWith('/dashboard/admin/students') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiUsers size={24} />
                            <span>Students Management</span>
                        </Link>
                    </li>
                    {/* Messages */}
                    <li>
                        <Link
                            href="/dashboard/admin/messages"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/messages') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <div className="relative">
                                <FiMessageCircle size={24} />
                                {unreadMessageCount > 0 && (
                                    <span className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                        {unreadMessageCount}
                                    </span>
                                )}
                            </div>
                            <span>Messages</span>
                        </Link>
                    </li>
                    {/* Review */}
                    <li>
                        <Link
                            href="/dashboard/admin/reviews"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/reviews') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiStar size={24} />
                            <span>Review</span>
                        </Link>
                    </li>
                    {/* Content Management */}
                    <li>
                        <Link
                            href="/dashboard/admin/content"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/content') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiEdit3 size={24} />
                            <span>Content Management</span>
                        </Link>
                    </li>
                    {/* Site Content */}
                    <li>
                        <Link
                            href="/dashboard/admin/site-content"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/site-content') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiEdit3 size={24} />
                            <span>Site Content</span>
                        </Link>
                    </li>
                    {/* Course Management */}
                    <li>
                        <Link
                            href="/dashboard/admin/courses"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/courses') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiBookOpen size={24} />
                            <span>Course Management</span>
                        </Link>
                    </li>
                    {/* Finance */}
                    <li>
                        <Link
                            href="/dashboard/admin/finance"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/finance') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiCreditCard size={24} />
                            <span>Finance</span>
                        </Link>
                    </li>
                    {/* Settings */}
                    <li>
                        <Link
                            href="/dashboard/admin/settings"
                            className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 ${
                                isLinkActive('/dashboard/admin/settings') ? 'bg-blue-600 text-white' : 'hover:bg-gray-100 text-gray-700'
                            }`}
                        >
                            <FiSettings size={24} />
                            <span>Settings</span>
                        </Link>
                    </li>
                    <li>
                        <Link
                            href="/logout"
                            className="flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 text-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                            <FiLogOut size={24} />
                            <span>Logout</span>
                        </Link>
                    </li>
                </ul>
            </nav>
        </div>
    );
}