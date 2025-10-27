'use client'
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; 
import { authFetch } from "@/lib/auth-client";

export default function Home() {
  const router = useRouter()
  const [stats, setStats] = useState<{enrolledCount:number;completedCount:number} | null>(null)
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{ 
    (async()=>{ 
      try {
        const [statsRes, contentRes] = await Promise.all([
          authFetch('/api/dashboard/stats'),
          fetch('/api/site-content/fallback-data')
        ])
        const statsData = statsRes.ok ? await statsRes.json() : null
        const contentData = contentRes.ok ? await contentRes.json() : null
        setStats(statsData)
        setContent(contentData)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    })() 
  },[])

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-6 mt-5">
        <div className="flex justify-center items-center">
          <div className="text-gray-500">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-5">
        <div className="flex justify-center items-center">
            <img src="/images/no-course.png" className="no-course-img" />
        </div>
        <div className="mt-[70px] flex justify-center items-center">
            <div className="form-group">
                <p className="text-center no-course-title">{content?.noCoursesTitle || 'No Courses Yet'}</p>
                <p className="section-desc text-center">{content?.noCoursesDescription || 'You haven\'t enrolled in any courses. Start your learning journey now!'}</p>
                <button type="button" onClick={()=>router.push('/dashboard/browse-courses')} className="auth-btn mt-3 mb-5">{content?.browseCoursesButton || 'Browse Courses'}</button>
                {stats && <p className="text-sm text-gray-600 text-center">Enrolled: {stats.enrolledCount} • Completed: {stats.completedCount}</p>}
            </div>
        </div>
    </div>
    </> 
  );
}
