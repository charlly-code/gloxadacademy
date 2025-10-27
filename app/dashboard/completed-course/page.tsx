"use client"

import { useRouter } from "next/navigation"; 
import { useState, useEffect } from "react";
import { authFetch } from '@/lib/auth-client';

export default function CourseDetails() {
  const router = useRouter();
   const [isOpen, setIsOpen] = useState(false);
  const [completed, setCompleted] = useState<any[]>([]);
  const [fallbackData, setFallbackData] = useState<any>(null);
  
  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/enrollments'); const list = res.ok ? await res.json() : []; const done = (list || []).filter((e:any)=> e.status === 'COMPLETED' || e.percentComplete === 100); setCompleted(done); } catch{} })() },[])

  // Fetch fallback data for AI assistant
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/site-content/fallback-data');
        if (res.ok) {
          const data = await res.json();
          setFallbackData(data);
        }
      } catch (error) {
        console.error('Error fetching fallback data:', error);
      }
    })();
  }, []);
  const editGoal = ()=>{
    setIsOpen(true);
  }
  const closeModal = ()=>{
    setIsOpen(false);
  }
  const watchVideo = ()=>{
    const first = completed?.[0];
    if (first?.courseId) router.push(`/dashboard/resume-course/${first.courseId}`);
  }
  const inProgress = ()=>{
    router.push("/dashboard/my-courses");
  }
  const completedCourse = ()=>{
    router.push("/dashboard/completed-course");
  }
  const certViewBtn = ()=>{
    const first = completed?.[0];
    if (first?.courseId) router.push(`/dashboard/certificate-view/${first.courseId}`);
  }
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mt-[20] mt-3">
        <h2 className="section-title !text-start">{fallbackData?.completedCoursesHeading || 'Completed Courses'}</h2>
        <div className="flex gap-5 mt-4">
          <button type="button" className="completed-btn text-primary cursor-pointer" onClick={inProgress}>{fallbackData?.inProgressButton || 'In Progress'}</button>
          <button type="button" className="progress-btn text-white cursor-pointer" onClick={completedCourse}>{fallbackData?.completedButton || 'Completed'}</button>
        </div>
        <div className="mt-5">
          <div className="flex gap-5">
            <div className="w-full md:w-8/12">
            {(completed || []).map((e:any) => (
                  <div key={e.id} className="w-full course-progress-table mt-5">
                    <p className="course-instructor">{e.course?.instructor?.user?.fullName || 'Instructor'}</p>
                    <p className="benefit-title">{e.course?.title || 'Course'}</p>
                    <p className="benefit-desc mt-3">100%</p>
                    <div className="w-full bg-[#e8eef7] rounded-full h-[6px]">
                      <div className="bg-[#3a6900] h-[6px] rounded-full w-full"></div>
                    </div>
                    <button type="button" onClick={()=>router.push(`/dashboard/resume-course/${e.courseId}`)} className="watch-btn mt-3">Watch Video</button>
                    <button type="button" onClick={()=>router.push(`/dashboard/certificate-view/${e.courseId}`)} className="cert-view-btn mt-3">View and Download Certificate</button>
                  </div>
                ))}
            </div>
            <div className="w-full md:w-4/12">
              <div className="course-progress-table mt-5">
                <p className="benefit-title text-center">AI Assistant</p>
                <div>
                  <div className="divider"></div>
                </div>
                <div className="flex items-center items-center mt-3">
                  <img src="/images/bot.png" alt="" /> &nbsp;&nbsp;
                  <div>
                    <span className="bot-name">{fallbackData?.aiAssistant?.name || 'GloxadBot'}</span>
                  </div>
                </div>
                <p className="bot-message mt-4">{fallbackData?.aiAssistant?.message || 'Hello! What would you like to do today?'}</p>
                <ul className="list-none mt-4">
                  {(fallbackData?.aiAssistant?.recommendations || []).map((rec: any, index: number) => (
                    <li key={index} className="flex items-center mt-3">
                      <img src={rec.icon} alt="" /> &nbsp;&nbsp;
                      <p className="bot-recommendation">{rec.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="course-progress-table mt-[70px]">
                <p className="benefit-title text-center">Weekly goal progress tracker</p>
                <div>
                  <div className="divider"></div>
                </div>
                <p className="learn-msg mt-4 text-center">I'm committed to learning 5 days a week on Gloxad.</p>
                <div className="flex justify-center gap-4 mt-4">
                  <div className="week-icon active-week">
                    M
                  </div>
                  <div className="week-icon inactive-week">
                    T
                  </div>
                  <div className="week-icon inactive-week">
                    W
                  </div>
                  <div className="week-icon inactive-week">
                    T
                  </div>
                  <div className="week-icon inactive-week">
                    F
                  </div>
                </div>
                <div className="text-center mt-5">
                  <button type="button" onClick={editGoal} className="edit-goal-btn">Edit my goal</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Modal */}
        {isOpen && (
          <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-lg max-w-md w-full 
                            max-h-[90vh] overflow-y-auto">
              <div className="flex justify-end">
                <img src="/images/close.png" onClick={closeModal} className="cursor-pointer" />
              </div>
              <p className="text-lg font-bold mb-4 mt-3">{fallbackData?.weeklyGoalModalTitle || 'Set your weekly learning goal'}</p>
              <p className="update-desc">
                Consistency is key to success! Choose your learning days so we can estimate your course completion dates and schedule your assignment deadlines, helping you stay on track. Choose your learning days
              </p>
              <p className="course-instructor mb-4 mt-5">Choose your learning days</p>
              <p className="update-desc">
                The days you select will apply to all your courses on Gloxad
              </p>
              <ul className="list-none">
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
                  <li className="flex items-center mt-3" key={day}>
                    <input type="checkbox" className="w-5 h-5 border-gray-300 rounded checked:bg-[#030069] checked:border-[#030069] focus:ring-[#030069]" />&nbsp;&nbsp;
                    <p>{day}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex gap-5">
                <button
                  type="button"
                   onClick={closeModal}
                  className="active-action-btn-2 btn-text text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                   onClick={closeModal}
                  className="inactive-action-btn-2 btn-text text-primary"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

    </>
    
  );
}
