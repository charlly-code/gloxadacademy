'use client';

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from "react";

export default function TutorDashboardHeader() {
    const [query, setQuery] = useState("");
    const [isExploreToggled, setExploreToggle] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const [exploreData, setExploreData] = useState<any>(null);
    
    useEffect(() => { (async()=>{
        try{
            const res = await fetch('/api/messages', { cache: 'no-store' });
            if (!res.ok) return;
            const convos = await res.json();
            // Fallback: count conversations as unread placeholder unless message read-state exists
            setUnreadMessageCount(Array.isArray(convos) ? convos.length : 0);
        } catch {}
    })() }, [])

    // Fetch explore menu data
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/site-content/explore-menu');
                if (res.ok) {
                    const data = await res.json();
                    setExploreData(data);
                }
            } catch (error) {
                console.error('Error fetching explore data:', error);
            }
        })();
    }, []);
    
    const searchInputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const pathname = usePathname();
    const exploreRef:any = useRef(null);

    const isResumeCourse = pathname.startsWith("/dashboard/resume-course");

    const isTutorPage = pathname.includes("/tutor");
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!query) return;
            // Navigate to /search?q=your-query
            router.push(`/search?q=${encodeURIComponent(query)}`);
    };
    const toggleExplore = () => {
        setExploreToggle(!isExploreToggled);
    }
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
          if (exploreRef.current && !exploreRef.current.contains(event.target as Node)) {
            setExploreToggle(false);
          }
        }
    
        document.addEventListener("mousedown", handleClickOutside);
    
        return () => {
          document.removeEventListener("mousedown", handleClickOutside);
        };
      }, []);
    return (
        <>
            {/* Mobile Nav */}
            <nav className="w-full flex md:hidden items-center justify-between mx-auto px-4 pt-3 gap-2">
                {/* Logo left */}
                <Link href="/">
                    <img src="/images/logo.png" className="logo w-20 h-auto" alt="Logo" />
                </Link>
                {/* Mobile search icon center */}
                <button
                    type="button"
                    className="flex items-end mr-5 ml-auto justify-center mx-2"
                    aria-label="Open search"
                    onClick={() => {
                        setShowMobileSearch(true);
                        setTimeout(() => searchInputRef.current?.focus(), 100);
                    }}
                >
                    <img src="/images/search.png" alt="Search" className="w-6 h-6" />
                </button>
                {/* Hamburger right */}
                <button onClick={() => setSidebarOpen(true)} className="focus:outline-none">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </nav>

            {/* Mobile Search Modal */}
            {showMobileSearch && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-opacity-60">
                    <div className="relative w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center animate-slide-in-right z-50">
                        {/* Close icon */}
                        <button
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl"
                            onClick={() => setShowMobileSearch(false)}
                            aria-label="Close search modal"
                        >
                            &times;
                        </button>
                        <form onSubmit={handleSubmit} className="w-full mt-16 flex items-center gap-2">
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                className="search-input flex-1 text-lg py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-white text-gray-900"
                                placeholder="What do you want to learn?"
                            />
                            <button type="submit" className="bg-primary text-white rounded-lg px-4 py-3 flex items-center justify-center">
                                <img src="/images/search.png" alt="Search" className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Sidebar for mobile - appears from right */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    {/* Overlay */}
                    <div className="fixed inset-0 bg-opacity-30" onClick={() => setSidebarOpen(false)}></div>
                    {/* Sidebar */}
                    <div className="relative w-64 bg-white shadow-lg flex flex-col h-full animate-slide-in-right">
                        <div className="flex items-center gap-2 p-4 border-b">
                            <Link href="/" onClick={() => setSidebarOpen(false)}>
                                <img src="/images/logo.png" className="logo w-20 h-auto" alt="Logo" />
                            </Link>
                            <button className="ml-auto p-2" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        {/* Menu content */}
                        <div className="flex flex-col gap-4 p-4">
                            <ul className="list-none tutor-sidebar h-full">
                                <li>
                                    <button
                                    className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor' ? 'active-sidebar-btn' : ''}`}
                                    onClick={()=>{router.push('/dashboard/tutor');setSidebarOpen(false)}} >
                                    {/* Dashboard Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 4h7v7H4z" />
                                        <path d="M13 4h7v7h-7z" />
                                        <path d="M13 13h7v7h-7z" />
                                        <path d="M4 13h7v7H4z" />
                                    </svg>
                                    Dashboard
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button
                                    className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/categories' ? 'active-sidebar-btn' : ''}`}
                                    onClick={()=>{router.push('/dashboard/tutor/categories');setSidebarOpen(false)}} >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                    Categories
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button
                                    className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/my-courses' || pathname.startsWith('/dashboard/tutor/course-details') ? 'active-sidebar-btn' : ''}`}
                                     onClick={()=>{router.push('/dashboard/tutor/my-courses');setSidebarOpen(false)}}>
                                    {/* Book Icon (Custom SVG for consistency) */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V6.5A2.5 2.5 0 0 0 17.5 4H6.5A2.5 2.5 0 0 0 4 6.5v13z" />
                                        <path d="M12 2v20"></path>
                                    </svg>
                                    My Courses
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/upload-course' || pathname.startsWith('/dashboard/tutor/curriculum') || pathname.startsWith('/dashboard/tutor/advance-info') || pathname.startsWith('/dashboard/tutor/publish-course') ? 'active-sidebar-btn' : ''}`} onClick={()=>{router.push('/dashboard/tutor/upload-course');setSidebarOpen(false)}}>
                                    {/* Document Upload Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
                                        <polyline points="14 2 14 8 20 8"></polyline>
                                        <line x1="12" y1="12" x2="12" y2="18"></line>
                                        <line x1="9" y1="15" x2="15" y2="15"></line>
                                    </svg>
                                    Upload Courses
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/messages' ? 'active-sidebar-btn' : ''}`} onClick={()=>{router.push('/dashboard/tutor/messages');setSidebarOpen(false)}}>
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
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/reviews' ? 'active-sidebar-btn' : ''}`} onClick={()=>{router.push('/dashboard/tutor/reviews');setSidebarOpen(false)}}>
                                    {/* Star Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                                    </svg>
                                    Review
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/my-earning' ? 'active-sidebar-btn' : ''}`}  onClick={()=>{router.push('/dashboard/tutor/my-earning');setSidebarOpen(false)}}>
                                    {/* Wallet Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-3.5a1.5 1.5 0 0 0 0 3H18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h14c1.66 0 3-1.34 3-3V8a2 2 0 0 0-2-2h-2"></path>
                                    </svg>
                                    My Earning
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className={`flex items-center gap-3 sidebar-btn ${pathname === '/dashboard/tutor/account' ? 'active-sidebar-btn' : ''}`} onClick={()=>{router.push('/dashboard/tutor/account');setSidebarOpen(false)}}>
                                    {/* User Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                    Account
                                    </button>
                                </li>
                                <li className="mt-4">
                                    <button className="flex items-center gap-3 sidebar-btn">
                                    {/* Logout/Sign Out Icon */}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                        <polyline points="16 17 21 12 16 7"></polyline>
                                        <line x1="21" y1="12" x2="9" y2="12"></line>
                                    </svg>
                                    Logout
                                    </button>
                                </li>
                            </ul>
                            <div className="flex flex-row items-center gap-3 mt-2">
                                <button type="button" className="text-primary" onClick={() => {router.push('/signin'); setSidebarOpen(false)}}><img src="/images/global.png" className="w-6 h-6" /></button>
                                <button type="button" className="text-primary" onClick={() => {router.push('/signin'); setSidebarOpen(false)}}><img src="/images/notification.png" className="w-6 h-6" /></button>
                                <button type="button" className="text-primary" onClick={() => {router.push('/signin'); setSidebarOpen(false)}}><img src="/images/user.png" className="w-6 h-6" /></button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Desktop Nav */}
            <nav className="w-full hidden fixed top-0 md:flex flex-row items-center justify-between mx-auto px-4 pt-3 pb-3 gap-2 bg-white" style={{zIndex: '9999'}}>
                {/* Logo and Explore (left) */}
                <div className="flex flex-row items-center gap-2 w-full md:w-4/12 justify-between md:justify-start">
                    <Link href="/">
                        <img src="/images/logo.png" className="logo w-20 h-auto" alt="Logo" />
                    </Link>
                    {/* <button type="button" className="flex justify-center items-center explore-btn cursor-pointer ml-2" onClick={toggleExplore}>
                        Explore <img src="/images/arrow-down.png" alt="" className="ml-1 w-4 h-4" />
                    </button> */}
                </div>
                {/* Search (center) */}
                <div className="w-full md:w-6/12 mt-2 md:mt-0 flex items-center">
                    <form onSubmit={handleSubmit} className="w-full flex items-center relative">
                        <input type="text" onChange={(e) => setQuery(e.target.value)} className="search-input w-full pr-12 text-base py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" placeholder="What do you want to learn?" />
                        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-0 m-0 flex items-center">
                            <img src="/images/search.png" alt="Search" className="w-5 h-5" />
                        </button>
                    </form>
                </div>
                {/* Icons (right) */}
                <div className="w-full md:w-2/12 flex flex-row items-center justify-end gap-3 mt-2 md:mt-0">
                    <button type="button" className="text-primary" onClick={() => router.push('/settings')}> <img src="/images/global.png" className="w-6 h-6" title="Settings" /> </button>
                    <button type="button" className="text-primary" onClick={() => router.push('/notifications')}> <img src="/images/notification.png" className="w-6 h-6" title="Notifications" /> </button>
                    <button type="button" className="text-primary" onClick={() => router.push('/profile')}> <img src="/images/user.png" className="w-6 h-6" title="Profile" /> </button>
                </div>
            </nav>
            {/* {isResumeCourse && (
                <div className="divider"></div>
            )} */}
            {/* Explore menu removed - using dynamic data from API */}
            
            {/* Static header removed - using dynamic navigation */}




            
        </>
        
    );

}
