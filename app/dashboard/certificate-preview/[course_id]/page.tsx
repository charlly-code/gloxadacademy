'use client'
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authFetch } from '@/lib/auth-client';

export default function Home() {
  const router = useRouter();

  const params = useParams();
  const courseID:any = params.course_id;
  const [courseId, setCourseId] = useState<number | null>(null);
  const [courseTitle, setCourseTitle] = useState<string>('');
  const [issuedOn, setIssuedOn] = useState<string>('');
  const [studentName, setStudentName] = useState<string>('');
  useEffect(() => {
    if (courseID) {
      // Ensure id is a string before parsing
      setCourseId(parseInt(courseID.toString(), 10));
    }
  }, [courseID]);

  useEffect(()=>{ (async()=>{
    if (!courseId) return;
    try {
      const me = await authFetch('/api/users/me');
      const meData = me.ok ? await me.json() : null;
      if (meData?.fullName) setStudentName(meData.fullName);
      const enr = await authFetch('/api/enrollments');
      const enrollments = enr.ok ? await enr.json() : [];
      const mine = (enrollments || []).find((e:any)=> e.course?.id === courseId);
      if (mine?.course?.title) setCourseTitle(mine.course.title);
      setIssuedOn(new Date().toLocaleDateString());
    } catch {}
  })() }, [courseId])

  const viewCertificate = ()=>{
    window.print();
  }
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6">
          <div className="flex items-center cursor-pointer mt-[-30px]" onClick={()=>router.back()}>
            <img src="/images/arrow-left.png" alt="" />
            <p className="back-btn-text">Back</p>
          </div>
          <div className="flex justify-center items-center mt-3">
              <div className="relative">
                <img src="/images/certificate.png" className="cert-preview" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4" style={{pointerEvents:'none'}}>
                  <p className="text-xl font-semibold text-gray-800">{studentName || 'Student Name'}</p>
                  <p className="text-sm text-gray-700 mt-1">has successfully completed</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">{courseTitle || 'Course Title'}</p>
                  <p className="text-xs text-gray-600 mt-1">Issued on {issuedOn || ''}</p>
                </div>
              </div>
          </div>
          <div className="mt-[70px] flex justify-center items-center">
              <div className="w-full md:w-6/12">
                  <button onClick={viewCertificate} className="auth-btn mt-5 mb-5 cursor-pointer">Download Certificate</button>
              </div>
          </div>
      </div>
    </>
  );
}
