'use client';

import Link from "next/link";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from "react";

export default function TutorDashboardHeader() {
    const [query, setQuery] = useState("");
    const [isExploreToggled, setExploreToggle] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const exploreRef:any = useRef(null);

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
            <nav className="w-full tutor-header max-w-6xl fixed items-center justify-center flex mx-auto px-6 pt-3">
                <div className="w-4/12">
                    <ul className="flex items-center gap-4 list-none">
                        <li>
                            <Link href="/">
                                <img src="/images/logo.png" className="logo" alt="" />
                            </Link>
                        </li>
                        {/* <li>
                            <button type="button" className="flex justify-center items-center explore-btn cursor-pointer" onClick={toggleExplore}>{content?.exploreButtonText || 'Explore'} <img src="/images/arrow-down.png" alt="" /></button>
                        </li> */}
                    </ul>
                </div>
                <div className="w-6/12">
                    <form onSubmit={handleSubmit} action="">
                        <input type="text" onChange={(e) => setQuery(e.target.value)} className="search-input" placeholder="What do you want to learn?" />
                        <div className="search-icon-box">
                            <img src="/images/search.png" />
                        </div>
                    </form>
                </div>
                <div className="w-2/12">
                    <ul className="flex ml-auto gap-x-4 justify-end list-none">
                        <li>
                            <button type="button" className="text-primary" onClick={() => router.push('/signin')}><img src="/images/global.png" /></button>
                        </li>
                        <li>
                            <button type="button" className="text-primary" onClick={() => router.push('/signin')}><img src="/images/notification.png" /></button>
                        </li>
                        <li>
                            <button type="button" className="text-primary" onClick={() => router.push('/signin')}><img src="/images/user.png" /></button>
                        </li>
                    </ul>
                </div>
            </nav>
        </>
        
    );

}
