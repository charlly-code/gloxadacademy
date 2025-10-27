"use client";

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from "react";
import { getAccessToken, logout, clearTokens } from "@/lib/auth-client";

// Import the storage keys for listening to changes
const ACCESS_KEY = 'ga_access_token'
const REFRESH_KEY = 'ga_refresh_token'

export default function Header() {
    const [query, setQuery] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState<string | null>(null);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [initials, setInitials] = useState<string>('');
    const router = useRouter();
    const pathname = usePathname();
    const searchInputRef = useRef<HTMLInputElement>(null);

    const isTutorPage = pathname.includes("/tutor");

    useEffect(() => {
        const checkAuthStatus = async () => {
            const token = getAccessToken();
            if (!token) {
                setIsLoggedIn(false);
                setUserRole(null);
                return;
            }
            try {
                const res = await fetch('/api/users/me', { headers: { Authorization: `Bearer ${token}` } });
                if (res.ok) {
                    const me = await res.json();
                    setIsLoggedIn(true);
                    setUserRole(me?.role || null);
                    try { if (me?.preferencesJson) { const prefs = JSON.parse(me.preferencesJson); if (typeof prefs.avatar === 'string') setAvatarUrl(prefs.avatar) } } catch {}
                    const init = (me?.fullName || me?.email || 'U').charAt(0).toUpperCase();
                    setInitials(init);
                } else {
                    // token invalid/expired; clear and mark logged out
                    clearTokens(); setAvatarUrl(null); setInitials('');
                    setIsLoggedIn(false);
                    setUserRole(null);
                }
            } catch {
                clearTokens(); setAvatarUrl(null); setInitials('');
                setIsLoggedIn(false);
                setUserRole(null);
            }
        };
        
        checkAuthStatus();
        
        // Listen for storage changes (in case of logout from another tab)
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === ACCESS_KEY || e.key === REFRESH_KEY) {
                checkAuthStatus();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const handleLogout = async () => {
        try {
            console.log('Logging out...')
            await logout();
            setIsLoggedIn(false);
            router.push('/');
            console.log('Logout successful')
        } catch (error) {
            console.error('Logout error:', error)
            // Even if logout fails, clear local state
            setIsLoggedIn(false);
            router.push('/');
        }
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!query) return;
        setShowMobileSearch(false);
        router.push(`/search?q=${encodeURIComponent(query)}`);
    };

    const goToDashboard = () => {
        if (userRole === 'ADMIN') {
            router.push('/dashboard/admin');
        } else if (userRole === 'TUTOR') {
            router.push('/dashboard/tutor');
        } else {
            router.push('/dashboard');
        }
    };
    return (
        <>
            {/* Mobile Nav */}
                        <nav className="w-full flex md:hidden items-center justify-between mx-auto px-6 pt-3 gap-2">
                                {/* Logo left */}
                                <Link href="/">
                                        <img src="/images/logo.png" className="logo w-20 h-auto" alt="Logo" />
                                </Link>
                                {/* Mobile search icon center */}
                                <button
                                    type="button"
                                    className="flex items-center justify-end mx-2 mr-5 ml-auto"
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

            {/* Desktop Nav */}
            <nav className="w-full max-w-6xl hidden md:flex items-center mx-auto px-6 pt-3 justify-between">
                <div className="flex-1 flex items-center justify-between">
                    <ul className="flex custom-nav-gap list-none">
                        <li>
                            <button type="button" 
                            onClick={()=>router.push('/')} 
                            className={`header-tabs ${!isTutorPage ? "active-tab" : "inactive-tab"}`}>Students</button>
                        </li>
                        <li>
                            <button type="button" 
                            onClick={()=>router.push('/tutor')} 
                            className={`header-tabs ${isTutorPage ? "active-tab" : "inactive-tab"}`}>Tutors</button>
                        </li>
                        <li>
                            <button type="button" className="header-tabs inactive-tab">Institution</button>
                        </li>
                    </ul>
                                                                                <form onSubmit={handleSubmit} className="relative ml-6 w-[320px]">
                                                                                        <input
                                                                                            type="text"
                                                                                            onChange={(e) => setQuery(e.target.value)}
                                                                                            className="search-input w-full pr-12"
                                                                                            placeholder="What do you want to learn?"
                                                                                        />
                                                                                        <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer p-0 m-0 flex items-center">
                                                                                            <img src="/images/search.png" alt="Search" />
                                                                                        </button>
                                                                                </form>
                    <ul className="flex ml-auto gap-x-4 justify-end list-none">
                        <li>
                            <Link href="" className="social-icon"><img src="/images/linkedin.png" alt="LinkedIn" /></Link>
                        </li>
                        <li>
                            <Link href="" className="social-icon"><img src="/images/twitter.png" alt="Twitter" /></Link>
                        </li>
                        <li>
                            <Link href="" className="social-icon"><img src="/images/instagram.png" alt="Instagram" /></Link>
                        </li>
                        <li>
                            <Link href="" className="social-icon"><img src="/images/facebook.png" alt="Facebook" /></Link>
                        </li>
                    </ul>
                </div>
                {/* ...no mobile hamburger here... */}
            </nav>
            {/* Header block hidden on mobile, visible on md+ */}
            <header className="hidden md:block w-full h-auto mt-[10px] border-t-1 border-t-[#DCDCDC] bg-white">
                <div className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between mx-auto px-6 pt-3">
                    <div className="flex items-center gap-2 mb-2 md:mb-0">
                        <Link href="/">
                            <img src="/images/logo.png" className="logo w-24 h-auto" alt="Logo" />
                        </Link>
                    </div>
                    <nav className="flex flex-wrap gap-4 md:gap-6 text-sm justify-center md:justify-start mb-2 md:mb-0">
                        <Link href="/" className={pathname === '/' ? 'active-text' : 'label-text'}>Home</Link>
                        <Link href="/our-courses" className={pathname.startsWith('/our-courses') ? 'active-text' : 'label-text'}>Our Courses</Link>
                        <Link href="/trimester-courses" className={pathname.startsWith('/trimester-courses') ? 'active-text' : 'label-text'}>Trimester Courses</Link>
                        <Link href="/free-courses" className={pathname.startsWith('/free-courses') ? 'active-text' : 'label-text'}>Free Courses</Link>
                        <Link href="/scholarships" className={pathname.startsWith('/scholarships') ? 'active-text' : 'label-text'}>Scholarships</Link>
                        <Link href="/faqs" className={pathname.startsWith('/faqs') ? 'active-text' : 'label-text'}>FAQs</Link>
                    </nav>
                    <nav className="flex gap-2 auth-actions items-center">
                        {isLoggedIn ? (
                            <>
                                <button className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-200 overflow-hidden" onClick={goToDashboard} aria-label="Profile">
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xs font-semibold text-gray-700">{initials}</span>
                                    )}
                                </button>
                                <button className="auth-action-btn btn-text text-primary" onClick={goToDashboard}>Dashboard</button>
                                <button className="active-action-btn btn-text text-white" onClick={(e) => {
                                    e.preventDefault();
                                    console.log('Logout button clicked');
                                    handleLogout();
                                }}>Logout</button>
                            </>
                        ) : (
                            <>
                                <button className="auth-action-btn btn-text text-primary" onClick={() => router.push('/signin')}>Login</button>
                                <button className="active-action-btn btn-text text-white" onClick={() => router.push('/signup')}>Sign Up</button>
                            </>
                        )}
                    </nav>
                </div>
            </header>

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
                        <nav className="flex flex-col gap-2 p-4">
                            <Link href="/" className={pathname === '/' ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>Home</Link>
                            <Link href="/our-courses" className={pathname.startsWith('/our-courses') ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>Our Courses</Link>
                            <Link href="/trimester-courses" className={pathname.startsWith('/trimester-courses') ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>Trimester Courses</Link>
                            <Link href="/free-courses" className={pathname.startsWith('/free-courses') ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>Free Courses</Link>
                            <Link href="/scholarships" className={pathname.startsWith('/scholarships') ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>Scholarships</Link>
                            <Link href="/faqs" className={pathname.startsWith('/faqs') ? 'active-text' : 'label-text'} onClick={() => setSidebarOpen(false)}>FAQs</Link>
                        </nav>
                        {/* Social icons for sidebar */}
                        <div className="flex gap-4 px-4 pb-2">
                            <Link href="" className="social-icon"><img src="/images/linkedin.png" alt="LinkedIn" /></Link>
                            <Link href="" className="social-icon"><img src="/images/twitter.png" alt="Twitter" /></Link>
                            <Link href="" className="social-icon"><img src="/images/instagram.png" alt="Instagram" /></Link>
                            <Link href="" className="social-icon"><img src="/images/facebook.png" alt="Facebook" /></Link>
                        </div>
                        <nav className="flex flex-col gap-2 p-4 border-t mt-auto">
                            {isLoggedIn ? (
                                <>
                                    <button className="auth-action-btn btn-text text-primary" onClick={() => {goToDashboard();setSidebarOpen(false);}}>Dashboard</button>
                                    <button className="active-action-btn btn-text text-white" onClick={(e) => {
                                        e.preventDefault();
                                        console.log('Mobile logout button clicked');
                                        handleLogout();
                                        setSidebarOpen(false);
                                    }}>Logout</button>
                                </>
                            ) : (
                                <>
                                    <button className="auth-action-btn btn-text text-primary" onClick={() => {router.push('/signin');setSidebarOpen(false);}}>Login</button>
                                    <button className="active-action-btn btn-text text-white" onClick={() => {router.push('/signup');setSidebarOpen(false);}}>Sign Up</button>
                                </>
                            )}
                        </nav>
                    </div>
                </div>
            )}



            
        </>

    );
//     <section className="bg-[#F0F7FF] py-16">

//       <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 items-center gap-10">

//         <div>

}