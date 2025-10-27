"use client"

import { useRouter } from "next/navigation"; 
import { useEffect, useState } from "react";
import { authFetch } from "@/lib/auth-client";

export default function CourseDetails() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [fallbackData, setFallbackData] = useState<any>(null)

  useEffect(()=>{ (async()=>{ const res = await authFetch('/api/enrollments'); const data = await res.json(); if (res.ok) setEnrollments(data) })() },[])

  // Fetch fallback data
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
  const resumeCourse = (courseId: string)=>{
    router.push(`/dashboard/resume-course/${courseId}`);
  }
  const completedCourse = ()=>{
    router.push("/dashboard/completed-course");
  }
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mt-[20] mt-3">
        <h2 className="section-title !text-start">{fallbackData?.myCoursesHeading || 'My Courses'}</h2>
        <div className="flex gap-5 mt-4">
          <button type="button" className="progress-btn text-white cursor-pointer">{fallbackData?.inProgressButton || 'In Progress'}</button>
          <button type="button" className="completed-btn text-primary cursor-pointer" onClick={completedCourse}>{fallbackData?.completedButton || 'Completed'}</button>
        </div>
        <div className="mt-5">
          <div className="flex gap-5">
            <div className="w-full md:w-8/12">
            {enrollments.length > 0 ? enrollments.map((e) => (
                  <div key={e.id} className="w-full course-progress-table mt-5">
                    <p className="course-instructor">{e.course?.instructor?.user?.fullName || 'Gloxad Academy'}</p>
                    <p className="benefit-title">{e.course?.title}</p>
                    <p className="benefit-desc mt-3">Course. {e.status === 'COMPLETED' ? '100%' : 'In progress'}</p>
                    <div className="w-full bg-[#e8eef7] rounded-full h-[6px]">
                      <div className="bg-[#3a6900] h-[6px] rounded-full w-6/12"></div>
                    </div>
                    <div className="duration-wrapper flex p-4 mt-5 w-full">
                      <div className="w-full md:w-10/12">
                        <p className="course-instructor pl-2">Resume your next lesson</p>
                        <div className="flex">
                          <img src="/images/play.png" className="" />
                          <p className="video-durations">Video</p>
                        </div>
                      </div>
                      <div className="w-full md:w-2/12 flex justify-center items-center">
                        <button type="button" onClick={()=>resumeCourse(e.courseId)} className="resume-btn text-white">Resume</button>
                      </div>
                    </div>
                  </div>
                )) : (fallbackData?.sampleCourses || []).map((course: any, i: number) => (
                  <div key={i} className="w-full course-progress-table mt-5">
                    <p className="course-instructor">{course.instructor}</p>
                    <p className="benefit-title">{course.title}</p>
                    <p className="benefit-desc mt-3">Course. {course.progress}%</p>
                    <div className="w-full bg-[#e8eef7] rounded-full h-[6px]">
                      <div 
                        className="bg-[#3a6900] h-[6px] rounded-full" 
                        style={{ width: `${course.progress}%` }}
                      ></div>
                    </div>
                    <div className="duration-wrapper flex p-4 mt-5 w-full">
                      <div className="w-full md:w-10/12">
                        <p className="course-instructor pl-2">{course.lessonTitle}</p>
                        <div className="flex">
                          <img src="/images/play.png" className="" />
                          <p className="video-durations">{course.duration}</p>
                        </div>
                      </div>
                      <div className="w-full md:w-2/12 flex justify-center items-center">
                        <button type="button" onClick={()=>resumeCourse(course.id)} className="resume-btn text-white">Resume</button>
                      </div>
                    </div>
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
                       <span className="bot-name">{fallbackData?.aiAssistant?.name || 'AI Assistant'}</span>
                  </div>
                </div>
                <p className="bot-message mt-4">{fallbackData?.aiAssistant?.message || 'Ready to help with your learning journey!'}</p>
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
                <p className="learn-msg mt-4 text-center">Set your weekly learning goals to stay on track.</p>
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
