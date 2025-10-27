"use client"

import { useRouter, useSearchParams } from "next/navigation"; 
import { useEffect, useState } from "react";
import { useSiteContent } from '@/lib/useSiteContent';

export default function CourseDetails() {
  const { content } = useSiteContent();
  const router = useRouter();
  const params = useSearchParams();
  const slug = params.get('slug') || ''
  const [course, setCourse] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(()=>{ (async()=>{ if(!slug) return; const res = await fetch(`/api/courses/${slug}`); const data = await res.json(); if (res.ok) setCourse(data); setLoading(false) })() },[slug])
  const [recommended, setRecommended] = useState<any[]>([])
  const [testimonials, setTestimonials] = useState<any[]>([])
  useEffect(()=>{ (async()=>{
    try{
      // fetch related courses by category
      if(!course?.category?.id && !slug) return;
      const list = await fetch('/api/courses').then(r=> r.ok ? r.json(): [])
      const rec = (list||[]).filter((c:any)=> c.id !== course?.id && (course?.categoryId ? c.categoryId === course.categoryId : true)).slice(0,4)
      setRecommended(rec)
    } catch {}
    try{
      const rev = course?.reviews || []
      const t = rev.slice(0,4).map((r:any)=> ({ id: r.id, name: r.user?.fullName || 'Learner', title: 'Student', message: r.comment || 'Great course!' }))
      setTestimonials(t)
    } catch {}
  })() },[course?.id, course?.categoryId, slug])
  const applyForCourse = ()=>{
    const price = course?.currency === 'NGN' ? (course.priceCents/100) : 0
    router.push(`/apply-for-course?courseId=${course?.id}&amount=${price}`);
  }
  return (
    <>
      <div className="home-header-section" style={{ backgroundImage: 'url("/images/course-overlay.png")' }}>
        <div className="w-full max-w-6xl flex flex-wrap mx-auto px-6">
          <div className="w-full md:w-6/12">
            <div>
              <h1 className="gloxad-academy">{content.hero_title || 'Gloxad Academy'}</h1>
              <h1 className="header-text mt-3">{course?.title || 'Loading...'}</h1>
              <h1 className="desc-text mt-3">
                  {course?.subtitle || content.hero_description || 'Upgrade your skills with expert-led courses in design, coding, data analysis, and more.'}
              </h1>
              <div className="flex items-center mt-3">
                  <img src="/images/tutor.png" className="course-tutor-img" /> &nbsp;&nbsp;
                  <span className="tutor-note">Instructor:</span>&nbsp;
                  <span className="underline course-tutor-name">{course?.instructor?.user?.fullName || 'Gloxad Academy'}</span>
              </div>
              <div className="mt-4">
                <button type="button" className="course-btn-lg cursor-pointer" onClick={applyForCourse}>
                  <p className="btn-enroll-text-lg">{course?.priceCents > 0 ? `Enroll - ${course?.currency === 'NGN' ? '₦'+(course.priceCents/100) : '$'+(course.priceCents/100)}` : 'Enroll for Free'}</p>
                  <p className="btn-enroll-text-sm">{course?.selfPaced ? 'Self-paced' : 'Cohort-based'}</p>
                </button>
              </div>
            </div>
          </div>
          <div className="w-full flex justify-end md:w-6/12 move-up">
            <img
              src="/images/view-course-img.png"
              alt="Student Banner Section"
              className="view-course-img"
            />
          </div>
        </div>
      </div>
      <div className="w-full max-w-6xl mx-auto px-6">
        <div className="flex gap-3 justify-center items-center course-overview-section w-full section-up">
          <div className="w-3/12">
            <p className="section-title">{course?.modules?.length || 0} modules</p>
            <p className="section-text">Gain insight into a topic and learn the fundamentals.</p>
          </div>
          <div className="w-3/12">
            <div className="flex items-center">
              <span className="section-title flex">{course?.rating?.toFixed(1) || '4.9'} </span> &nbsp;
              <img src="/images/dark-star.png" alt="" />
            </div>
            <p className="section-text">({course?.reviewsCount || 0} reviews)</p>
          </div>
          <div className="w-3/12">
            <p className="section-title">{course?.level || 'Entry Level'}</p>
            <p className="section-text">No prior experience required</p>
          </div>
          <div className="w-3/12">
            <p className="section-title">{course?.selfPaced ? 'Self-paced Learning' : 'Cohort-based Learning'}</p>
            <p className="section-text">Approx. {course?.durationHours || 14} hours Learn at your own pace</p>
          </div>
          <div className="w-3/12">
            <div className="flex items-center">
              <img src="/images/thumbs-up.png" alt="" />&nbsp;
              <span className="section-title">99%</span>
            </div>
            <p className="section-text">Most learners liked this course</p>
          </div>
        </div>
      </div>
      <div className="w-full max-w-6xl mx-auto px-6 mt-[70]">
        <div className="w-full flex gap-5">
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-active-tab">About</button>
          </div>
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-inactive-tab">Modules</button>
          </div>
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-inactive-tab">Recommendations</button>
          </div>
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-inactive-tab">Trusted by Others</button>
          </div>
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-inactive-tab">Reviews</button>
          </div>
          <div className="w-2/12">
            <button type="button" className="course-tab-button course-inactive-tab">Entry Level</button>
          </div>
        </div>
      </div>
      <div className="w-full max-w-6xl mx-auto px-6 mt-[20] mt-3">
        <hr style={{color: '#DCDCDC'}} />
        <div className="mt-3">
          <p className="course-area-title">What you'll learn</p>
          <ul className="list-none flex flex-wrap gap-4 mt-3">
            {course?.skillsJson ? JSON.parse(course.skillsJson).map((skill: string, index: number) => (
              <li key={index} className="md:w-4/12 sm:w-6/12">
                <div className="flex items-center gap-2">
                  <img src="/images/check-mark.png" />
                  <span className="learn-note">{skill}</span>
                </div>
              </li>
            )) : (
              <>
            <li className="md:w-4/12 sm:w-6/12">
              <div className="flex items-center gap-2">
                <img src="/images/check-mark.png" />
                    <span className="learn-note">Master the fundamentals of this subject</span>
              </div>
            </li>
            <li className="md:w-4/12 sm:w-6/12">
              <div className="flex items-center gap-2">
                <img src="/images/check-mark.png" />
                    <span className="learn-note">Apply practical knowledge in real-world scenarios</span>
              </div>
            </li>
            <li className="w-full flex">
                <div className="w-full md:w-4/12">
                  <div className="flex items-center gap-2">
                      <img src="/images/check-mark.png" />
                      <span className="learn-note">Build a strong foundation for advanced learning</span>
                    </div>
                </div>
            </li>
              </>
            )}
          </ul>
        </div>
        <div className="mt-3">
          <p className="course-area-title">Skills you'll gain</p>
          <div className="flex">
            <div className="w-full md:w-6/12">
              <ul className="list-none flex flex-wrap gap-4 mt-3">
                {course?.skillsJson ? JSON.parse(course.skillsJson).map((skill: string, index: number) => (
                  <li key={index}>
                    <p className="skill-list">{skill}</p>
                </li>
                )) : (
                  <>
                    <li><p className="skill-list">Course-specific skills</p></li>
                    <li><p className="skill-list">Practical knowledge</p></li>
                    <li><p className="skill-list">Industry insights</p></li>
                  </>
                )}
                <li className="flex items-center">
                  <a href="javascript:void(0)" className="view-list-btn">View all skills</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <p className="course-area-title">Details to know</p>
          <div className="flex">
            <div className="w-full md:w-6/12">
              <ul className="list-none flex flex-wrap mt-3">
                <li className="w-4/12">
                    <img src="/images/linkedin.png" alt="" />
                    <p className="learn-note">Shareable certificate</p>
                </li>
                <li className="w-4/12">
                  <img src="/images/assessment.png" alt="" />
                    <p className="learn-note">Assessments</p>
                </li>
                <li className="w-4/12">
                  <img src="/images/tought.png" alt="" />
                    <p className="learn-note">Taught in English</p>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-5">
          <div className="flex">
            <div className="w-full md:w-6/12">
              <p className="module-title">There are {course?.modules?.length || 0} modules in this course</p>
              <p className="module-desc mt-2">{course?.description || 'This course provides comprehensive learning materials and practical exercises to help you master the subject matter.'}</p>
              <div className="mt-3">
                 <a href="javascript:void(0)" className="view-list-btn">View all skills</a>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5">
          <div className="flex gap-4">
            <div className="w-full md:w-8/12">
              <div className="benefit-table">
                <ul className="list-none">
                  {course?.modules?.map((module: any, index: number) => (
                    <div key={module.id}>
                  <li className="flex">
                    <div className="w-10/12">
                          <p className="benefit-title">{module.title}</p>
                          <span className="benefit-desc">Module {index + 1}</span> &nbsp;&nbsp; • &nbsp;&nbsp; <span className="benefit-desc">{module.hours || 1} hour{module.hours !== 1 ? 's' : ''} to complete</span>
                    </div>
                    <div className="w-2/12 flex justify-end items-center">
                      <img src="/images/arrow-down.png" alt="" />
                    </div>
                  </li>
                      {index < (course?.modules?.length || 0) - 1 && <hr className="mt-5" style={{color: '#e8eef7'}} />}
                    </div>
                  )) || (
                    <li className="flex">
                    <div className="w-10/12">
                        <p className="benefit-title">Course modules will be available soon</p>
                        <span className="benefit-desc">Module content is being prepared</span>
                    </div>
                  </li>
                  )}
                  <hr className="mt-5" style={{color: '#e8eef7'}} />
                   <li className="flex mt-5">
                    <div className="w-2/12 flex items-center">
                      <img src="/images/cert-icon.png" alt="" />
                    </div>
                    <div className="w-10/12 flex items-center">
                      <div>
                        <p className="benefit-title">Earn a career certificate</p>
                        <span className="benefit-desc">Add this credential to your LinkedIn profile, resume, or CV. Share it on social media and in your performance review.</span>
                      </div>
                    </div>
                   </li>
                </ul>
              </div>
            </div>
            <div className="w-full md:w-4/12">
              <div className="benefit-table">
                <p className="benefit-title">Instructor</p>
                <div className="flex items-center">
                  <span className="instructor-rt">Instructor ratings</span>&nbsp;&nbsp;
                  <img src="/images/detail.png" alt="" />&nbsp;&nbsp;&nbsp;&nbsp;
                  <span className="instructor-rc">{course?.instructor?.rating?.toFixed(1) || '4.8'}</span>&nbsp;&nbsp;
                  <img src="/images/blue-star.png" alt="" />&nbsp;&nbsp;
                  <span className="benefit-desc">({course?.instructor?.totalLearners || 0} learners)</span>
                </div>
                <div className="mt-4 flex">
                  <img src="/images/tutor.png" className="course-tutor-img-sm" />&nbsp;&nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="underline course-tutor-name">{course?.instructor?.user?.fullName || 'Gloxad Academy'}</p>
                    <p className="course-school">GLOXAD ACADEMY</p>
                    <span className="instructor-tc">{course?.instructor?.totalCourses || 0} Courses</span>&nbsp;&nbsp; • &nbsp;&nbsp;
                    <span className="instructor-tc">{course?.instructor?.totalLearners || 0} learners</span>
                  </div>
                </div>
                <hr className="mt-5" style={{color: '#e8eef7'}} />
                <div className="mt-5">
                  <p className="benefit-title">Offered by</p>
                  <div className="mt-4 flex">
                  <img src="/images/logo.png" className="course-tutor-img-sm" />&nbsp;&nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="underline course-tutor-name">GLOXAD ACADEMY</p>
                    <div>
                      <a href="javascript:void(0)" className="instructor-lm-btn">Learn more</a>
                    </div>
                  </div>
                </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="explore-section mt-[70px]">
          <h2 className="page-subtitle">{content.courses_heading || 'Explore more from Education'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 mt-4 gap-4">
            {(recommended.length ? recommended : []).map((c:any, i:number) => (
              <div key={c.id || i} onClick={()=> router.push(`/course-details?slug=${encodeURIComponent(c.slug || c.id)}`)} className="p-2 cursor-pointer bg-[#fcfcff] rounded relative inline-block border border-[#e5e1e2] h-full">
                <img src={c.imageUrl || "/images/course-img.png"} className="w-full h-auto rounded" alt={c.title || "Course"} />
                <div className="mt-2">
                  <div className="flex items-center">
                    <img src="/images/school-logo.png" alt="" /> &nbsp;&nbsp;
                    <div>
                      <span className="school-name">{c?.instructor?.user?.fullName || 'Gloxad Academy'}</span>
                    </div>
                  </div>
                  <p className="course-title mt-2 truncate">{c.title}</p>
                  <div className="text-yellow-500 text-sm mt-2">
                    <span className="course-duration">{c.courseType || (c.selfPaced ? 'Self-paced' : 'Cohort-based')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="testimonials-section mt-[70px]">
          <h2 className="page-subtitle">{content.testimonials_heading || 'Why people choose Gloxad Academy for their career'}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 mt-4 gap-4">
            {(testimonials.length ? testimonials : []).slice(0,4).map((t:any, i:number) => (
              <div key={t.id || i} className="p-4 cursor-pointer rounded relative inline-block border border-[#e5e1e2] h-full">
                <div className="flex">
                  <img src={t.image || "/images/tutor.png"} className="course-tutor-img-sm" />&nbsp;&nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="client-test-name">{t.name}</p>
                    <span className="instructor-tc">{t.title || 'Learner'}</span>
                  </div>
                </div>
                <div className="mt-2">
                  <p className="client-testimonial mt-2">"{t.message}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="explore-section mt-[70px]">
          <div className="flex">
              <div className="w-full md:w-4/12">
                <p className="review-title">Learner reviews</p>
                <div className="flex items-center mt-2">
                  <img src="/images/dark-star.png" className="review-star" />
                  <span className="review-rating">{course?.rating?.toFixed(1) || '4.9'}</span>&nbsp;&nbsp;&nbsp;
                  <span className="review-count">{course?.reviewsCount || 0} reviews</span>
                </div>
                <div className="review-progress-card">
                  {[5, 4, 3, 2, 1].map((stars) => {
                    const count = course?.reviews?.filter((r: any) => r.rating === stars).length || 0;
                    const percentage = course?.reviewsCount ? (count / course.reviewsCount) * 100 : 0;
                    return (
                      <div key={stars} className="progress-box flex items-center mt-2">
                    <p className="progress-label">
                          {stars} star{stars !== 1 ? 's' : ''}
                    </p> &nbsp;&nbsp;
                    <div className="w-[50%] bg-[#e8eef7] rounded-full h-[6px]">
                          <div 
                            className="bg-[#030069] h-[6px] rounded-full" 
                            style={{ width: `${Math.max(5, percentage)}%` }}
                          ></div>
                    </div>&nbsp;&nbsp;
                    <p className="progress-label">
                          {percentage.toFixed(1)}%
                    </p>
                  </div>
                    );
                  })}
                </div>
              </div>
              <div className="w-full md:w-8/12">
                <p className="review-title-2">Showing {Math.min(3, course?.reviews?.length || 0)} of {course?.reviewsCount || 0}</p>
                {course?.reviews?.slice(0, 3).map((review: any, index: number) => (
                  <div key={review.id || index} className="review-box flex p-4 mt-4">
                  <div className="reviewer-img text-white">
                      {(review?.user?.fullName || 'A').charAt(0).toUpperCase()}
                  </div>&nbsp;&nbsp;&nbsp;&nbsp;
                  <div className="reviewer-details">
                      <p className="course-tutor-name">{review?.user?.fullName || 'Anonymous'}</p>
                    <div className="flex items-center">
                      <img src="/images/blue-star.png" alt="" />&nbsp;&nbsp;
                        <span className="instructor-rc">{review?.rating || 5}</span>&nbsp;&nbsp;
                        <span className="benefit-desc">Reviewed on {new Date(review?.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                      <p className="reviewer-review">{review?.comment || 'Great course!'}</p>
                    </div>
                  </div>
                )) || (
                <div className="review-box flex p-4 mt-4">
                  <div className="reviewer-details">
                      <p className="course-tutor-name">No reviews yet</p>
                      <p className="reviewer-review">Be the first to review this course!</p>
                    </div>
                  </div>
                )}
                {(course?.reviewsCount || 0) > 3 && (
                <div className="mt-4">
                  <a href="javascript:void(0)" className="underline instructor-lm-btn">View more reviews</a>
                </div>
                )}
              </div>
          </div>
        </div>
      </div>
    </>
    
  );
}
