"use client";
import Image from "next/image";
import ParnerSwiper from "@/components/ParnerSwiper";
import CourseOneSwiper from "@/components/CourseOneSwiper";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSiteContent } from '@/lib/useSiteContent';

export default function BrowseCourses() {
  const { content } = useSiteContent();
  const [courses, setCourses] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [trimesterCourses, setTrimesterCourses] = useState<any[]>([])
  const [scholarships, setScholarships] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [fallbackData, setFallbackData] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    (async () => {
      try {
        setLoading(true)
        const [coursesRes, categoriesRes, scholarshipsRes, fallbackRes] = await Promise.all([
          fetch('/api/courses'),
          fetch('/api/categories'),
          fetch('/api/scholarships'),
          fetch('/api/site-content/fallback-data')
        ])
        
        const coursesData = coursesRes.ok ? await coursesRes.json() : []
        const categoriesData = categoriesRes.ok ? await categoriesRes.json() : []
        const scholarshipsData = scholarshipsRes.ok ? await scholarshipsRes.json() : []
        const fallbackData = fallbackRes.ok ? await fallbackRes.json() : null
        
        setCourses(coursesData)
        setCategories(categoriesData)
        setScholarships(scholarshipsData)
        setFallbackData(fallbackData)
        setTrimesterCourses(coursesData.filter((c: any) => c.courseType === 'TRIMESTER'))
      } catch {}
      finally {
        setLoading(false)
      }
    })()
  }, [])

  const filteredCourses = selectedCategory 
    ? courses.filter((c: any) => c.categoryId === selectedCategory)
    : courses

  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6">
      <h2 className="section-title !text-start">{content?.browseCoursesHeading || 'Browse Courses'}</h2>
      
      {/* Category Filter */}
      <div className="mt-3 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              selectedCategory === null 
                ? 'bg-primary text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {content?.allCoursesFilter || 'All Courses'}
          </button>
          {categories.map((category: any) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                selectedCategory === category.id 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <CourseOneSwiper />
      </div>
      
      <div className="course-section">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
          {loading ? (
            Array(8).fill(null).map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded border border-[#e5e1e2] p-4">
                <div className="w-full h-48 bg-gray-300 rounded"></div>
                <div className="mt-2 space-y-2">
                  <div className="h-4 bg-gray-300 rounded"></div>
                  <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))
          ) : filteredCourses.length > 0 ? filteredCourses.map((c) => (
            <div
              key={c.id}
              className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4 cursor-pointer"
              onClick={() => router.push(`/course-details?slug=${c.slug}`)}
            >
              <img
                src={c.imageUrl || "/images/course-img.png"}
                className="w-full h-48 rounded object-cover"
                alt={c.title || "Course"}
              />
              <div className="mt-2">
                <p className="text-lg font-semibold truncate">{c.title}</p>
                <p className="text-sm text-gray-500">{c.instructor?.user?.fullName || 'Gloxad Academy'}</p>
                <div className="text-xl flex items-center gap-1">
                  <span className="font-medium text-dark">{(Number(c.rating) || 0).toFixed(1)}</span>
                  {(() => {
                    const r = Number(c.rating) || 0;
                    const filled = Math.max(0, Math.min(5, Math.round(r)));
                    const empty = 5 - filled;
                    return (
                      <span className="text-yellow-500" aria-label={`Rating ${r} out of 5`}>
                        {"★".repeat(filled)}{"☆".repeat(empty)}
                      </span>
                    );
                  })()}
                </div>
                <p className="text-lg font-bold mt-3">{c.currency === 'NGN' ? `₦${Math.round((c.priceCents||0)/1000)*1000}` : `$${(c.priceCents||0)/100}`}</p>
              </div>
            </div>
          )) : (fallbackData?.sampleCourses || []).slice(0, 8).map((course: any, i: number) => (
              <div
                key={i}
                className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4"
              >
                <img
                  src={course.imageUrl || "/images/course-img.png"}
                  className="w-full h-auto rounded object-cover"
                  alt="Course"
                />
                <div className="mt-2">
                  <p className="text-lg font-semibold">{course.title}</p>
                  <p className="text-sm text-gray-500">{course.instructor}</p>
                  <div className="text-xl">
                    <span className="font-medium text-dark">{course.rating}</span>{' '}
                    <span className="text-yellow-500">★★★★★</span>
                  </div>
                  <p className="text-lg font-bold mt-3">
                    {course.currency === 'NGN' ? `₦${(course.priceCents / 100).toLocaleString()}` : `$${(course.priceCents / 100).toFixed(2)}`}
                  </p>
                </div>
              </div>
            ))}
        </div>


              <div className="flex justify-center mt-5">
                <div>
                  <Link href="/search" className="all-courses-btn">
                    {content?.browseAllCoursesButton || 'Browse All Courses'}
                  </Link>
                </div>
              </div>
      </div>
      <div className="trismeter-section">
          <div className="w-full max-w-6xl flex justify-center mx-auto px-6 mt-[70px]">
            <div className="w-[60%]">
                     <h2 className="sub-heading">{content.trimester_heading || 'Trimester Courses'}</h2>
                     <p className="norm-text">{content.trimester_description || 'Structured learning programs with cohort-based progression.'}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
            {trimesterCourses.length > 0 ? trimesterCourses.slice(0, 8).map((c) => (
              <div
                key={c.id}
                className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4 cursor-pointer"
                onClick={() => router.push(`/course-details?slug=${c.slug}`)}
              >
                <img src="/images/course-img.png" className="w-full h-auto rounded" alt="Course" />
                <div className="mt-2">
                  <p className="text-lg font-semibold">{c.title}</p>
                  <p className="text-sm text-gray-500">{c.description?.substring(0, 100)}...</p>
                  <div className="text-yellow-500 text-xl mt-2">
                    <span className="enrollment-text">Enrollment Open</span>
                  </div>
                  <p className="text-sm text-gray-500">{c.level || 'Beginner Friendly'}</p>
                  <button type="button" className="view-course-btn mt-3">Enroll Now</button>
                </div>
              </div>
            )) : !loading && (
                     <div className="col-span-full text-center py-8 text-gray-500">
                       {content?.noTrimesterCoursesMessage || 'No trimester courses available at the moment.'}
                     </div>
            )}
          </div>


                 <div className="flex justify-center mt-5">
                   <div>
                     <Link href="/trimester-courses" className="all-courses-btn">
                       {content?.viewAllTrimesterButton || 'View All Trimester Courses'}
                     </Link>
                   </div>
                 </div>
      </div>
      <div className="scholarship-section">
          <div className="w-full max-w-6xl flex justify-center mx-auto px-6 mt-[70px]">
            <div className="w-[60%]">
                     <h2 className="sub-heading">{content.scholarship_heading || 'Scholarships'}</h2>
                     <p className="norm-text">{content.scholarship_description || 'Financial assistance programs for eligible students.'}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mt-4 gap-4">
            {loading ? (
              Array(6).fill(null).map((_, i) => (
                <div key={i} className="p-4 bg-gray-200 animate-pulse rounded border border-[#e5e1e2] h-full">
                  <div className="w-full h-32 bg-gray-300 rounded"></div>
                  <div className="mt-2 space-y-2">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-3 bg-gray-300 rounded"></div>
                    <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              ))
            ) : scholarships.length > 0 ? scholarships.slice(0, 6).map((s) => (
              <div key={s.id} className="p-4 bg-[#fcfcff] rounded border border-[#e5e1e2] h-full">
                <img src="/images/blog.png" className="w-full h-auto rounded" alt="Scholarship" />
                <div className="mt-2">
                  <p className="text-lg font-semibold">{s.title}</p>
                  <p className="text-sm text-gray-500">
                    {s.description?.substring(0, 120)}...
                  </p>
                  <p className="text-sm text-gray-500">
                    Eligibility: Open to anyone passionate about tech, with a strong motivation to learn.
                  </p>
                  <div className="text-yellow-500 text-sm mt-2">
                    <span className="enrollment-text">Application Open</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Fully Funded</p>
                  <button type="button" className="view-course-btn mt-3">
                    Apply Now
                  </button>
                </div>
              </div>
            )) : (
                     <div className="col-span-full text-center py-8 text-gray-500">
                       {content?.noScholarshipsMessage || 'No scholarships available at the moment.'}
                     </div>
            )}
          </div>

                 <div className="flex justify-center mt-5">
                   <div>
                     <Link href="/scholarships" className="all-courses-btn">
                       {content?.viewAllScholarshipsButton || 'View All Scholarships'}
                     </Link>
                   </div>
                 </div>
      </div>
    </div>
    </> 
  );
}
