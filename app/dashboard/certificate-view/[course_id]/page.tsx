'use client'
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authFetch } from '@/lib/auth-client';

export default function Home() {
  const router = useRouter()

  const params = useParams();
  const courseID:any = params.course_id;
  const [courseId, setCourseId] = useState<number | null>(null);
  const [canView, setCanView] = useState(false);
  const [loading, setLoading] = useState(false);
  const [courseTitle, setCourseTitle] = useState<string>('');
  useEffect(() => {
    if (courseID) {
      // Ensure id is a string before parsing
      setCourseId(parseInt(courseID.toString(), 10));
    }
  }, [courseID]);

  useEffect(()=>{ (async()=>{
    if (!courseId) return;
    setLoading(true);
    try {
      const enr = await authFetch('/api/enrollments');
      const enrollments = enr.ok ? await enr.json() : [];
      const mine = (enrollments || []).find((e:any)=> e.course?.id === courseId);
      if (mine?.course?.title) setCourseTitle(mine.course.title);
      const prog = await authFetch(`/api/progress?courseId=${courseId}`);
      const progress = prog.ok ? await prog.json() : null;
      setCanView(Boolean(progress && progress.percentComplete >= 100));
    } catch {
      setCanView(false);
    } finally { setLoading(false) }
  })() }, [courseId])

  const viewCertificate = ()=>{
    if (!courseId) return;
    router.push(`/dashboard/certificate-preview/${courseId}`);
  }
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6">
        <div className="flex items-center cursor-pointer mt-[-30px]" onClick={()=>router.back()}>
          <img src="/images/arrow-left.png" alt="" />
          <p className="back-btn-text">Back</p>
        </div>
        <div className="flex justify-center items-center">
            <img src="/images/graduate.png" className="no-course-img" />
        </div>
        <div className="mt-[20px] flex justify-center items-center">
            <div className="w-full md:w-6/12">
                <p className="result-salute" style={{ fontSize: "16px", fontWeight: "bold", margin: "5px 0" }}>
                🎉 Congratulations!
              </p>
              <p className="result-salute" style={{ fontSize: "12px", margin: "5px 0" }}>
                {courseTitle ? `You have successfully completed ${courseTitle}.` : 'You have successfully completed your course.'} All of us at Gloxad celebrate you and your achievement. We’re proud of your dedication and growth — this is just the beginning of your journey!
              </p>
                <button type="button" onClick={viewCertificate} className="auth-btn mt-5 mb-5" disabled={!canView || loading}>{loading ? 'Checking...' : (canView ? 'View and Download Certificate' : 'Complete course to view certificate')}</button>
            </div>
        </div>
    </div>
    </> 
  );
}
