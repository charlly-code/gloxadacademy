
"use client";
import { useSiteContent } from '@/lib/useSiteContent';
import { useEffect, useState } from 'react';

export default function TrimesterCourses() {
  const { content } = useSiteContent();
  const viewCourse = (slug?: string)=>{ if(!slug) return; window.location.assign(`/course-details?slug=${encodeURIComponent(slug)}`) }
  const [courses, setCourses] = useState<any[]>([]);
  
  async function fetchCourses() {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/courses`, { next: { revalidate: 120 } });
      const data = res.ok ? await res.json() : [];
      return data.filter((c:any)=> c.courseType === 'TRIMESTER').slice(0, 12);
    } catch { return [] }
  }
  
  useEffect(() => {
    fetchCourses().then(setCourses);
  }, []);
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-[70px] mb-5">
      <div>
        <div>
          <div className="trismeter-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-xs md:text-3xl mt-5">{content.trimester_heading || 'Upcoming Trimester Courses'}</h2>
                  <p className="norm-text">{content.trimester_description || 'Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {courses.length > 0 ? courses.map((c:any, i:number) => (
                  <div
                    key={c.id || i}
                    className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4 cursor-pointer"
                    onClick={()=> viewCourse(c.slug)}
                  >
                    <img src={c.imageUrl || "/images/course-img.png"} className="w-full h-48 rounded object-cover" alt={c.title || "Course"} />
                    <div className="mt-2">
                      <p className="text-lg font-semibold truncate">{c.title}</p>
                      <p className="text-sm text-gray-500">Cohort-based course</p>
                      <div className="text-yellow-500 text-xl mt-2">
                        <span className="enrollment-text">Enrollment Open</span>
                      </div>
                      <p className="text-sm text-gray-500">Beginner Friendly</p>
                      <button type="button" className="view-course-btn mt-3" onClick={(e)=>{ e.stopPropagation(); viewCourse(c.slug) }}>Enroll Now</button>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Trimester Courses Available</h3>
                    <p className="text-gray-500 mb-4">New trimester courses will be announced soon. Stay tuned for updates!</p>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                      Get Notified
                    </button>
                  </div>
                )}
              </div>


              <div className="flex justify-center mt-5">
                <div>
                  <button type="button" className="all-courses-btn">
                    View All Trimester Courses
                  </button>
                </div>
              </div>
          </div> 
        </div>
      </div>
    </div>
    </> 
  );
}
