'use client';

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from "react";
import { useSiteContent } from '@/lib/useSiteContent';

export default function DashboardHeader() {
    const { content } = useSiteContent();
    const [query, setQuery] = useState("");
    const [isExploreToggled, setExploreToggle] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [exploreData, setExploreData] = useState<any>(null);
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
                            <button type="button" className="flex justify-center items-center explore-btn cursor-pointer" onClick={toggleExplore}>{content?.exploreButtonText || 'Explore'} <img src="/images/arrow-down.png" alt="" /></button>
                            {/* Dashboard nav links */}
                            <nav className="flex flex-col gap-2 dashboard-menu text-sm mt-2">
                                <Link href="/" className="active-text" onClick={() => setSidebarOpen(false)}>Home</Link>
                                <Link href="/dashboard/my-courses" className="label-text active-dash-tab" onClick={() => setSidebarOpen(false)}>My Courses</Link>
                                <Link href="/trimester-courses" className="label-text" onClick={() => setSidebarOpen(false)}>Trimester Courses</Link>
                                <Link href="/free-courses" className="label-text" onClick={() => setSidebarOpen(false)}>Free Courses</Link>
                                <Link href="/scholarships" className="label-text" onClick={() => setSidebarOpen(false)}>Scholarships</Link>
                                <Link href="/faqs" className="label-text" onClick={() => setSidebarOpen(false)}>FAQs</Link>
                            </nav>
                            {/* <form onSubmit={handleSubmit} className="w-full flex items-center relative mt-2">
                                <input type="text" onChange={(e) => setQuery(e.target.value)} className="search-input w-full pr-12 text-base py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" placeholder="What do you want to learn?" />
                                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-0 m-0 flex items-center">
                                    <img src="/images/search.png" alt="Search" className="w-5 h-5" />
                                </button>
                            </form> */}
                            <div className="flex flex-row items-center gap-3 mt-2">
                                <button type="button" className="text-primary" onClick={() => router.push('/settings')}><img src="/images/global.png" className="w-6 h-6" title="Settings" /></button>
                                <button type="button" className="text-primary" onClick={() => router.push('/notifications')}><img src="/images/notification.png" className="w-6 h-6" title="Notifications" /></button>
                                <button type="button" className="text-primary" onClick={() => router.push('/profile')}><img src="/images/user.png" className="w-6 h-6" title="Profile" /></button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Desktop Nav */}
            <nav className="w-full max-w-6xl hidden md:flex flex-row items-center justify-between mx-auto px-4 pt-3 gap-2">
                {/* Logo and Explore (left) */}
                <div className="flex flex-row items-center gap-2 w-full md:w-4/12 justify-between md:justify-start">
                    <Link href="/">
                        <img src="/images/logo.png" className="logo w-20 h-auto" alt="Logo" />
                    </Link>
                    <button type="button" className="flex justify-center items-center explore-btn cursor-pointer ml-2" onClick={toggleExplore}>
                        {content?.exploreButtonText || 'Explore'} <img src="/images/arrow-down.png" alt="" className="ml-1 w-4 h-4" />
                    </button>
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
                    <button type="button" className="text-primary" onClick={() => router.push('/settings')}><img src="/images/global.png" className="w-6 h-6" title="Settings" /></button>
                    <button type="button" className="text-primary" onClick={() => router.push('/notifications')}><img src="/images/notification.png" className="w-6 h-6" title="Notifications" /></button>
                    <button type="button" className="text-primary" onClick={() => router.push('/profile')}><img src="/images/user.png" className="w-6 h-6" title="Profile" /></button>
                </div>
            </nav>
            {isResumeCourse && (
                <div className="divider"></div>
            )}
            {isExploreToggled && (
                <div className="absolute w-full mt-2" ref={exploreRef}>
                    <div className="explore-container w-full max-w-6xl mx-auto px-6">
                        <div className="flex w-full justify-center">
                            <div className="w-full md:w-3/12">
                                <p className="explore-title">{content?.exploreCategoriesTitle || 'Explore Categories'}</p>
                                <ul className="list-none">
                                    {exploreData?.categories?.map((category: any) => (
                                        <li key={category.id} className="pt-2">
                                            <a href={`/browse-courses?category=${category.id}`} className="explore-item">
                                                {category.name}
                                            </a>
                                        </li>
                                    )) || (
                                        <li className="pt-2 text-gray-500">{content?.loadingCategoriesText || 'Loading categories...'}</li>
                                    )}
                                </ul>
                            </div>
                            <div className="w-full md:w-3/12">
                                <p className="explore-title">{content?.exploreRolesTitle || 'Explore roles'}</p>
                                <ul className="list-none">
                                    {exploreData?.roles?.map((role: string, index: number) => (
                                        <li key={index} className="pt-2">
                                            <a href={`/browse-courses?skill=${encodeURIComponent(role)}`} className="explore-item">
                                                {role}
                                            </a>
                                        </li>
                                    )) || (
                                        <li className="pt-2 text-gray-500">{content?.loadingRolesText || 'Loading roles...'}</li>
                                    )}
                                </ul>
                            </div>
                            <div className="w-full md:w-3/12">
                                <p className="explore-title">{content?.trendingCoursesTitle || 'Trending Courses'}</p>
                                <ul className="list-none">
                                    {exploreData?.trendingCourses?.map((course: any) => (
                                        <li key={course.id} className="pt-2">
                                            <a href={`/course-details?slug=${course.slug}`} className="explore-item">
                                                {course.title}
                                            </a>
                                        </li>
                                    )) || (
                                        <li className="pt-2 text-gray-500">{content?.loadingCoursesText || 'Loading courses...'}</li>
                                    )}
                                </ul>
                            </div>
                            <div className="w-full md:w-3/12">
                                <p className="explore-title">{content?.coursesTitle || 'Courses'}</p>
                                <ul className="list-none">
                                    {exploreData?.courseTypes?.map((type: any) => (
                                        <li key={type.slug} className="pt-2">
                                            <a href={`/${type.slug}`} className="explore-item">
                                                {type.name}
                                            </a>
                                        </li>
                                    )) || (
                                        <li className="pt-2 text-gray-500">{content?.loadingCourseTypesText || 'Loading course types...'}</li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {!isResumeCourse && (
                <header className="hidden md:block w-full h-[100px] mt-[10px] border-t border-t-[#DCDCDC] bg-white">
                    <div className="w-full max-w-6xl flex items-center justify-center mx-auto px-6 pt-3">
                    <div className="flex items-center justify-between w-full max-w-7xl">
                        <nav className="space-x-6 dashboard-menu text-sm">
                        <Link href="/" className="active-text">Home</Link>
                        <Link href="/dashboard/my-courses" className="label-text active-dash-tab">My Courses</Link>
                        <Link href="/trimester-courses" className="label-text">Trimester Courses</Link>
                        <Link href="/free-courses" className="label-text">Free Courses</Link>
                        <Link href="/scholarships" className="label-text">Scholarships</Link>
                        <Link href="/faqs" className="label-text">FAQs</Link>
                        </nav>
                    </div>
                    </div>
                </header>
            )}




            
        </>
        
    );

}
