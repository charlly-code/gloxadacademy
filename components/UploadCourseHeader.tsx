"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from 'next/navigation';

export default function UploadCourseHeader() {
    const router = useRouter();
    const pathname = usePathname();
    const [progressData, setProgressData] = useState<any>(null);

    const UploadCourse = ()=>{
        router.push('/dashboard/tutor/upload-course');
    }
    const advanceInfo = ()=>{
        router.push('/dashboard/tutor/advance-info');
    }
    const curriculum = ()=>{
        router.push('/dashboard/tutor/curriculum');
    }
    const publishCourse = ()=>{
        router.push('/dashboard/tutor/publish-course');
    }

    // Fetch progress data
    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('/api/site-content/course-progress');
                if (res.ok) {
                    const data = await res.json();
                    setProgressData(data);
                }
            } catch (error) {
                console.error('Error fetching progress data:', error);
            }
        })();
    }, []);

  return (
    <div className="w-full border-b border-gray-200 mb-8">
        <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto sm:overflow-visible items-center gap-2 sm:gap-6 py-2 px-1 sm:px-0">
            {/* Active Tab */}
            <div
                onClick={UploadCourse}
                className={`cursor-pointer flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors ${
                pathname === '/dashboard/tutor/upload-course' ? 'active-basic-tab' : ''
                }`}
            >
                {/* Stack Icon */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className="w-5 h-5"
                >
                <path d="M12 2L1 7l11 5 9.9-4.5L12 2zm0 7.3L4.2 7 12 3.7 19.8 7 12 9.3zm0 2.4l11-5V15l-11 5-11-5V4.7l11 5z" />
                </svg>
                <span className="inline text-xs sm:text-base">Basic Information</span>
                <span className="px-2 text-sm ml-2">
                  {progressData?.steps?.find((s: any) => s.id === 'basic-info')?.progress || 7}/
                  {progressData?.totalSteps || 12}
                </span>
            </div>

            {/* Advance Info Tab */}
            <div
                onClick={advanceInfo}
                className={`cursor-pointer flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors ${
                pathname === '/dashboard/tutor/advance-info' ? 'active-basic-tab' : ''
                }`}
            >
                {/* Advance Info Icon */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className="w-5 h-5"
                >
                <path d="M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                </svg>
                <span className="inline text-xs sm:text-base">
                  {progressData?.steps?.find((s: any) => s.id === 'advance-info')?.name || 'Advance Information'}
                </span>
            </div>

            {/* Curriculum Tab */}
            <div
                onClick={curriculum}
                className={`cursor-pointer flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors ${
                pathname === '/dashboard/tutor/curriculum' ? 'active-basic-tab' : ''
                }`}
            >
                {/* Monitor Icon */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className="w-5 h-5"
                >
                <path d="M3 4a1 1 0 011-1h16a1 1 0 011 1v12a1 1 0 01-1 1H13v2h3a1 1 0 010 2H8a1 1 0 010-2h3v-2H4a1 1 0 01-1-1V4z" />
                </svg>
                <span className="inline text-xs sm:text-base">
                  {progressData?.steps?.find((s: any) => s.id === 'curriculum')?.name || 'Curriculum'}
                </span>
            </div>
            
            {/* Publish Course Tab */}
            <div className={`cursor-pointer flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors ${
                pathname === '/dashboard/tutor/publish-course' ? 'active-basic-tab' : ''
                }`} onClick={publishCourse}>
                {/* Play Circle Icon */}
                <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 24 24"
                className="w-5 h-5"
                >
                <path d="M12 2a10 10 0 1010 10A10 10 0 0012 2zm-1 14.5V7.5l6 4.5-6 4.5z" />
                </svg>
                <span className="inline text-xs sm:text-base">
                  {progressData?.steps?.find((s: any) => s.id === 'publish')?.name || 'Publish Course'}
                </span>
            </div>
        </div>
    </div>
  );
}
