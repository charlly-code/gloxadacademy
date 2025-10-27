'use client';
import { useRouter } from 'next/navigation';
import React, { useState, useRef, useEffect } from 'react';
import { authFetch } from '@/lib/auth-client';

export default function Home() {
  const router = useRouter();

  // State to track which menu is open. Null means no menu is open.
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);

  // A ref to hold a list of the menu containers for our click-outside logic
  const menuRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Toggle menu visibility
  const toggleMenu = (index: number) => {
    setOpenMenuIndex(openMenuIndex === index ? null : index);
  };

  // Close the menu when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if the click is outside of any of the menu containers
      if (menuRefs.current.every(ref => ref && !ref.contains(event.target as Node))) {
        setOpenMenuIndex(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadCourses = async (p:number)=>{
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(p));
      params.set('pageSize', '12');
      if (query) params.set('q', query);
      const res = await authFetch(`/api/tutor/courses?${params.toString()}`);
      const data = res.ok ? await res.json() : { items: [], total: 0 } as any;
      setCourses(data.items || []);
      setTotal(data.total || 0);
      setPage(data.page || p);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
      setCourses([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(()=>{ loadCourses(page) },[])

  const handleViewDetails = (courseId: string) => {
    router.push(`/dashboard/tutor/course-details/${courseId}`);
  };

  const handleEditCourse = async (courseId: string) => {
    try {
      const res = await authFetch(`/api/courses/${courseId}`);
      if (!res.ok) return;
      const course = await res.json();
      // Preload the wizard context to allow editing
      if (typeof window !== 'undefined') {
        localStorage.setItem('ga_current_course_id', course.id);
        localStorage.setItem('ga_current_course_slug', course.slug || '');
        localStorage.setItem('ga_edit_course_payload', JSON.stringify({
          title: course.title || '',
          subtitle: course.subtitle || '',
          description: course.description || '',
          category: course.category?.name || '',
          level: course.level || '',
          durationHours: course.durationHours || 0,
          priceCents: course.priceCents || 0,
          currency: course.currency || 'NGN',
          imageUrl: course.imageUrl || '',
          videoUrl: course.videoUrl || '',
          skills: Array.isArray(course.skillsJson) ? course.skillsJson : (course.skillsJson ? JSON.parse(course.skillsJson) : []),
          requirements: course.requirementsJson ? JSON.parse(course.requirementsJson) : [],
          whatYouWillLearn: course.whatYouWillLearnJson ? JSON.parse(course.whatYouWillLearnJson) : [],
          targetAudience: course.targetAudience || '',
          modules: (course.modules || []).map((m:any)=>({
            title: m.title,
            description: m.description || '',
            lessons: (m.lessons || []).map((l:any)=>({ title: l.title, description: l.description || '', durationSecs: l.durationSecs || 0, isPreview: l.isPreview || false }))
          }))
        }));
      }
      router.push('/dashboard/tutor/upload-course');
    } catch (e) {
      // noop
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    const confirmed = typeof window !== 'undefined' ? window.confirm('Delete this course? This cannot be undone.') : true;
    if (!confirmed) return;
    try {
      const res = await authFetch(`/api/courses/${courseId}`, { method: 'DELETE' });
      if (!res.ok) return;
      setCourses(prev => prev.filter(c => c.id !== courseId));
    } catch {}
  };

  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mb-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-600 mt-1">Manage and track your course portfolio</p>
        </div>
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-600">Loading your courses...</p>
            </div>
          </div>
        ) : courses.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center max-w-md">
              <div className="mb-6">
                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
              <p className="text-gray-500 mb-6">
                You haven't created any courses yet. Start building your teaching portfolio by creating your first course.
              </p>
              <button
                onClick={() => router.push('/dashboard/tutor/upload-course')}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Your First Course
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
            <div className="flex gap-2">
              <input value={query} onChange={(e)=> setQuery(e.target.value)} placeholder="Search your courses" className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
              <button onClick={()=> { setPage(1); loadCourses(1) }} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" disabled={loading}>Filter</button>
            </div>
            <span className="text-sm text-gray-600">{(page-1)*12 + 1}-{Math.min(page*12, total)} of {total}</span>
            <div className="flex gap-2 text-sm">
              <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={page<=1 || loading} onClick={()=> loadCourses(page-1)}>Prev</button>
              <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={(page*12)>=total || loading} onClick={()=> loadCourses(page+1)}>Next</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
            {courses.map((c:any, i:number) => (
              <div
                key={c.id || i}
                className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-2 pt-0 cursor-pointer relative"
                onClick={()=> handleViewDetails(c.id)}
              >
                {/* SVG icon and dropdown menu container */}
                <div
                  className="w-full text-right flex justify-end relative"
                  ref={el => {
                    menuRefs.current[i] = el;
                  }}
                >
                  <button onClick={() => toggleMenu(i)} className="p-1 rounded-full hover:bg-gray-100 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="24"
                      height="24"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <circle cx="5" cy="12" r="2" />
                      <circle cx="12" cy="12" r="2" />
                      <circle cx="19" cy="12" r="2" />
                    </svg>
                  </button>

                  {/* Dropdown Menu - Conditionally rendered */}
                  {openMenuIndex === i && (
                    <div className="absolute top-8 right-0 z-10 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 transition-all duration-200 origin-top-right">
                      <button
                        onClick={() => handleViewDetails(c.id)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 focus:outline-none"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleEditCourse(c.id)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 focus:outline-none"
                      >
                        Edit Course
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(c.id)}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 focus:outline-none"
                      >
                        Delete Course
                      </button>
                    </div>
                  )}
                </div>

                <img
                  src={c.imageUrl || "/images/course-img.png"}
                  className="w-full h-48 rounded object-cover"
                  alt={c.title || "Course"}
                />
                <div className="mt-2">
                  <p className="dashboard-course-title truncate">{c.title}</p>
                  <div className="text-xl dashboard-course-rate mt-4">
                    <span className="text-dark">{(c.rating || 0).toFixed(1)}</span>{' '}
                    <span className="text-yellow-500">★★★★★</span>
                  </div>
                  <p className="dashboard-course-price mt-3">{c.currency === 'NGN' ? `₦${(c.priceCents||0)/100}` : `$${(c.priceCents||0)/100}`}</p>
                </div>
              </div>
            ))}
          </div>
          </>
        )}
      </div>
    </>
  );
}
