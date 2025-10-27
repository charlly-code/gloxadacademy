"use client";
import { useSiteContent } from '@/lib/useSiteContent';
import { useEffect, useState } from 'react';

type Course = { id: string; title: string; priceCents: number; currency: string };

async function fetchFreeCourses(): Promise<Course[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/courses`, { next: { revalidate: 120 } });
    if (!res.ok) return [];
    const all = await res.json();
    return (all || []).filter((c: any) => (c?.priceCents ?? 0) === 0);
  } catch {
    return [];
  }
}

export default function FreeCourses() {
  const { content } = useSiteContent();
  const [courses, setCourses] = useState<Course[]>([]);
  
  useEffect(() => {
    fetchFreeCourses().then(setCourses);
  }, []);
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-[70px] mb-5">
      <div>
        <div>
          <div className="free-learning-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-xs md:text-3xl mt-5">{content.free_courses_heading || 'Start Learning for Free!'}</h2>
                  <p className="norm-text">{content.free_courses_description || 'Explore our free courses and upgrade anytime to get a certificate!'}</p>
                </div> 
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {courses.length > 0 ? courses.map((course: any, i: number) => (
                  <a
                    key={course?.id || i}
                    className="p-4 bg-[#fcfcff] rounded border border-[#e5e1e2] block"
                    href={course?.slug ? `/course-details?slug=${encodeURIComponent(course.slug)}` : '#'}
                  >
                    <img src={course?.imageUrl || "/images/learning.png"} className="w-full h-48 rounded object-cover" alt={course?.title || "Course"} />
                    <div className="mt-2">
                      <p className="text-lg font-semibold truncate">{course?.title || 'Free Course'}</p>
                      <p className="text-sm text-gray-500">Learn at your own pace.</p>
                      <p className="text-sm text-yellow-500">Free</p>
                    </div>
                  </a>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Free Courses Available</h3>
                    <p className="text-gray-500 mb-4">We're working on adding free courses for you. Check back soon for updates!</p>
                    <a href="/free-courses" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">Get Notified</a>
                  </div>
                )}
              </div>

              <div className="flex justify-center mt-5">
                <div>
                  <a href="/free-courses" className="all-courses-btn">View All Free Courses</a>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
    </> 
  );
}
