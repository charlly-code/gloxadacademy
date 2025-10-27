import CourseOneSwiper from "@/components/CourseOneSwiper";
import Link from "next/link";

type Course = {
  id: string;
  title: string;
  slug: string;
  priceCents: number;
  currency: string;
  rating?: number;
  instructor?: { user?: { fullName?: string } } | null;
};

async function fetchCourses(): Promise<Course[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/courses`, { next: { revalidate: 120 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export default async function BrowseCourses() {
  const courses = await fetchCourses();
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mb-5">
      <h2 className="section-title !text-start mt-5">Browse Courses</h2>
      <div className="mt-3">
        <CourseOneSwiper />
      </div>
      <div className="course-section">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
          {courses.length > 0 ? courses.map((course: any, i: number) => {
            const price = course?.currency === 'NGN' ? Math.round((course?.priceCents || 0) / 100).toLocaleString() : (course?.priceCents || 0) / 100;
            return (
              <Link href={course?.slug ? `/course-details?slug=${encodeURIComponent(course.slug)}` : '#'}
                key={course?.id || i}
                className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4"
              >
                <img
                  src={course?.imageUrl || "/images/course-img.png"}
                  className="w-full h-48 rounded object-cover"
                  alt={course?.title || "Course"}
                />
                <div className="mt-2">
                  <p className="text-lg font-semibold truncate">{course?.title || 'Course Title'}</p>
                  <p className="text-sm text-gray-500">{course?.instructor?.user?.fullName || 'Instructor'}</p>
                  <div className="text-xl flex items-center gap-1">
                    <span className="font-medium text-dark">{typeof course?.rating === 'number' ? course.rating.toFixed(1) : '0.0'}</span>
                    {(() => {
                      const r = typeof course?.rating === 'number' ? course.rating : 0;
                      const filled = Math.max(0, Math.min(5, Math.round(r)));
                      const empty = 5 - filled;
                      return (
                        <span className="text-yellow-500" aria-label={`Rating ${r} out of 5`}>
                          {"★".repeat(filled)}{"☆".repeat(empty)}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-lg font-bold mt-3">{course?.currency === 'NGN' ? `₦${price}` : `$${price}`}</p>
                </div>
              </Link>
            );
          }) : (
            <div className="col-span-full text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Courses Available</h3>
              <p className="text-gray-500 mb-4">We're working on adding amazing courses for you. Check back soon for updates!</p>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                Get Notified
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-center mt-5">
          <div>
            <Link href="/search" className="all-courses-btn">Browse All Courses</Link>
          </div>
        </div>
      </div>
    </div>
    </> 
  );
}
