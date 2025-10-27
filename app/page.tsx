"use client";
import Image from "next/image";
import ParnerSwiper from "@/components/ParnerSwiper";
import CourseOneSwiper from "@/components/CourseOneSwiper";
import Link from "next/link";
import FAQ from "@/components/FAQ";
import { useEffect, useState } from 'react';
import { useSiteContent } from '@/lib/useSiteContent';

type Course = { id:number; title:string; priceCents:number; currency:string; instructor?: { user?: { fullName?: string } } };
type Scholarship = { id:number; title:string; description?:string };
type Testimonial = { id:string; name:string; title:string; message:string; rating:number; image:string };

export default function Home() {
  const { content } = useSiteContent();
  const [featured, setFeatured] = useState<Course[]>([]);
  const [trimester, setTrimester] = useState<Course[]>([]);
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  useEffect(()=>{ (async()=>{ try{ const [c, s, t] = await Promise.all([
    fetch('/api/courses'),
    fetch('/api/scholarships'),
    fetch('/api/testimonials')
  ]); const courses = c.ok ? await c.json() : []; setFeatured(courses.slice(0,8)); setTrimester(courses.filter((x:any)=> x.courseType === 'TRIMESTER').slice(0,8)); const sch = s.ok ? await s.json() : []; setScholarships(sch.slice(0,8)); const test = t.ok ? await t.json() : []; setTestimonials(test.slice(0,3)); } catch{} })() },[])
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 md:mt-[70px]">
      <div>
        <div>
          <div className="home-header-section flex flex-wrap">
            <div className="w-full md:w-5/12">
                <div>
                  <h1 className="gloxad-academy">{content.hero_title || 'Gloxad Academy'}</h1>
                  <h1 className="header-text mt-3">
                    {content.hero_subtitle || 'Learn. Grow. Get Certified.'}
                  </h1>
                  <h1 className="desc-text mt-3">
                      {content.hero_description || 'Upgrade your skills with expert-led courses in design, coding, data analysis, and more. Study at your own pace and earn industry-recognized certifications.'}
                  </h1>
                  <div className="auth-actions-2 mt-[60px] justify-center md:justify-start">
                      <Link href="/our-courses" className="active-action-btn-2 btn-text text-white flex items-center justify-center">Get Started</Link>
                      <Link href="/search" className="auth-action-btn-2 btn-text text-primary flex items-center justify-center">Explore Courses</Link>
                  </div>
                </div>
            </div>
            <div className="w-full md:w-7/12 move-up flex justify-center md:justify-end relative">
              {/* Background decorative image */}
              <img
                src="/images/student-hero.png"
                alt="Student Banner Section"
                className="absolute left-1/2 -translate-x-1/2 top-0 h-full object-contain animate-spin rotating-image z-0 md:left-auto md:right-0 md:translate-x-0"
              />

              {/* Foreground student image */}
              <div className="relative w-[300px] h-[300px] mt-4 md:mt-[-60px] md:w-[415px] md:h-[500px] md:mr-[50px] overflow-hidden rounded-b-full z-10">
                <img
                  src="/images/student-img.png"
                  alt="Student Banner Section"
                  className="md:h-[420px] h-[300px]"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-center mx-auto px-4 sm:px-6 pt-3 mt-16">
            <div className="w-full max-w-2xl">
              <h2 className="partners-heading">{content.partners_heading || 'Our Valued Partners Together We Thrive'}</h2>
              <div className="mt-[60px]">
                <ParnerSwiper />
              </div>
              <h2 className="sub-heading text-3xl mt-5">{content.courses_heading || 'Explore a Wide Range of Courses'}</h2>
              <p className="norm-text">{content.courses_description || 'Whether you\'re starting fresh or upskilling, we have courses designed for you. Choose from various fields and kickstart your journey.'}</p>
            </div>
          </div>
          <div className="course-section mt-5">
            <CourseOneSwiper />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
              {featured.length > 0 ? featured.map((c, i) => (
                  <div
                    key={c.id || i}
                    className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4 cursor-pointer"
                    onClick={()=> window.location.assign(`/course-details?slug=${encodeURIComponent((c as any).slug || '')}`)}
                  >
                    <img
                      src={c.imageUrl || "/images/course-img.png"}
                      className="w-full h-48 rounded object-cover"
                      alt={c.title || "Course"}
                    />
                    <div className="mt-2">
                      <p className="text-lg font-semibold truncate">{c.title}</p>
                      <p className="text-sm text-gray-500">{c?.instructor?.user?.fullName || 'Gloxad Academy'}</p>
                      <div className="text-xl flex items-center gap-1">
                        <span className="font-medium text-dark">{(c as any)?.rating?.toFixed ? (c as any).rating.toFixed(1) : ((c as any)?.rating ?? 0).toString()}</span>
                        {(() => {
                          const r = Number((c as any)?.rating ?? 0);
                          const filled = Math.max(0, Math.min(5, Math.round(r)));
                          const empty = 5 - filled;
                          return (
                            <span className="text-yellow-500" aria-label={`Rating ${r} out of 5`}>
                              {"★".repeat(filled)}{"☆".repeat(empty)}
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-lg font-bold mt-3">{c.currency === 'NGN' ? `₦${(c.priceCents||0)/100}` : `$${(c.priceCents||0)/100}`}</p>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Featured Courses Yet</h3>
                    <p className="text-gray-500 mb-4">We're working on adding amazing courses for you. Check back soon!</p>
                    <Link href="/search" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">Browse All Courses</Link>
                  </div>
                )}
            </div>


            <div className="flex justify-center mt-5">
              <div>
                <Link href="/search" className="all-courses-btn">Browse All Courses</Link>
              </div>
            </div>
          </div>
          <div className="trismeter-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-3xl mt-5">{content.trimester_heading || 'Upcoming Trimester Courses'}</h2>
                  <p className="norm-text">{content.trimester_description || 'Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {trimester.length > 0 ? trimester.map((c, i) => (
                  <div
                    key={c.id || i}
                    className="bg-[#fcfcff] rounded border border-[#e5e1e2] p-4"
                  >
                    <img src="/images/course-img.png" className="w-full h-auto rounded" alt="Course" />
                    <div className="mt-2">
                      <p className="text-lg font-semibold">{c.title}</p>
                      <p className="text-sm text-gray-500">Join our next cohort.</p>
                      <div className="text-yellow-500 text-xl mt-2">
                        <span className="enrollment-text">Enrollment open</span>
                      </div>
                      <p className="text-sm text-gray-500">Beginner Friendly</p>
                      <button type="button" className="view-course-btn mt-3" onClick={()=> window.location.assign(`/course-details?slug=${encodeURIComponent((c as any).slug || '')}`)}>Enroll Now</button>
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
                    <Link href="/trimester-courses" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">Get Notified</Link>
                  </div>
                )}
              </div>


              <div className="flex justify-center mt-5">
                <div>
                  <Link href="/trimester-courses" className="all-courses-btn">View All Trimester Courses</Link>
                </div>
              </div>
          </div>
          <div className="scholarship-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-3xl mt-5">{content.scholarship_heading || 'Apply for Scholarships'}</h2>
                  <p className="norm-text">{content.scholarship_description || 'We believe education should be accessible to all. Apply for our scholarships and gain free access to premium courses.'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mt-4 gap-4">
                {scholarships.length > 0 ? scholarships.map((s, i) => (
                  <div key={s.id || i} className="p-4 bg-[#fcfcff] rounded border border-[#e5e1e2] h-full">
                    <img src="/images/blog.png" className="w-full h-auto rounded" alt="Scholarship" />
                    <div className="mt-2">
                      <p className="text-lg font-semibold">{s.title}</p>
                      <p className="text-sm text-gray-500">{s.description || 'Scholarship opportunity'}</p>
                      <p className="text-sm text-gray-500">
                        Eligibility: Open to anyone passionate about tech, with a strong motivation to learn.
                      </p>
                      <div className="text-yellow-500 text-sm mt-2">
                        <span className="enrollment-text">Application Open</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">Fully Funded</p>
                      <Link href="/scholarships" className="view-course-btn mt-3 inline-block">Apply Now</Link>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Scholarships Available</h3>
                    <p className="text-gray-500 mb-4">New scholarship opportunities will be announced soon. Check back regularly for updates!</p>
                    <Link href="/scholarships" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">Get Notified</Link>
                  </div>
                )}
              </div>

              <div className="flex justify-center mt-5">
                <div>
                  <Link href="/scholarships" className="all-courses-btn">View All Scholarships</Link>
                </div>
              </div>
          </div>
          <div className="free-learning-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-3xl mt-5">{content.free_courses_heading || 'Start Learning for Free!'}</h2>
                  <p className="norm-text">{content.free_courses_description || 'Explore our free courses and upgrade anytime to get a certificate!'}</p>
                </div> 
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                {featured.filter(c => (c as any).courseType === 'FREE' || (c.priceCents || 0) === 0).length > 0 ? featured.filter(c => (c as any).courseType === 'FREE' || (c.priceCents || 0) === 0).map((c, i) => (
                  <div
                    key={c.id || i}
                    className="p-4 bg-[#fcfcff] rounded border border-[#e5e1e2]"
                  >
                    <img src="/images/learning.png" className="w-full h-auto rounded" alt="Course" />
                    <div className="mt-2">
                      <p className="text-lg font-semibold">{c.title || 'Free Course'}</p>
                      <p className="text-sm text-gray-500">
                        {c.subtitle || 'Learn at your own pace.'}
                      </p>
                      <p className="text-sm text-yellow-500">
                        Duration: {c.durationHours || 0} hours
                      </p>
                      <p className="text-sm text-gray-500 mt-1">Level: {c.level || 'Beginner'}</p>
                      <button type="button" className="view-course-btn mt-3" onClick={()=> window.location.assign(`/course-details?slug=${encodeURIComponent((c as any).slug || '')}`)}>Start Learning</button>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Free Courses Available</h3>
                    <p className="text-gray-500 mb-4">We're working on adding free courses for you. Check back soon for updates!</p>
                    <Link href="/free-courses" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block">Get Notified</Link>
                  </div>
                )}
              </div>

              <div className="flex justify-center mt-5">
                <div>
                  <Link href="/free-courses" className="all-courses-btn">View All Free Courses</Link>
                </div>
              </div>
          </div>
          <div className="how-it-works-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-3xl mt-5">{content.how_it_works_heading || 'How It Works: Your Learning Journey'}</h2>
                  <p className="norm-text">{content.how_it_works_description || 'Our platform makes learning simple and flexible. Follow these easy steps to start today!'}</p>
                </div> 
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div className="how-it-works-card p-4">
                  <img src="/images/search-icon.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Find a Course</p>
                    <p className="text-sm text-gray-500">Browse and select a course that fits your goals.</p>
                  </div>
                </div>

                <div className="how-it-works-card p-4">
                  <img src="/images/enroll-icon.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Enroll & Learn</p>
                    <p className="text-sm text-gray-500">Study at your own pace with expert instructors.</p>
                  </div>
                </div>

                <div className="how-it-works-card p-4">
                  <img src="/images/chat-icon.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Join Discussions</p>
                    <p className="text-sm text-gray-500">Engage in Q&A and collaborate with peers.</p>
                  </div>
                </div>

                <div className="how-it-works-card p-4">
                  <img src="/images/award-icon.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Complete & Get Certified</p>
                    <p className="text-sm text-gray-500">Earn certificates to boost your career.</p>
                  </div>
                </div>
              </div>

          </div>        
          <div className="testimonial-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-3xl mt-5">{content.testimonials_heading || 'What Our Students Say'}</h2>
                  <p className="norm-text">{content.testimonials_description || 'Hear from our students who have transformed their careers through our expert-led courses.'}</p>
                </div> 
              </div>
              <div className="flex flex-col gap-6 sm:gap-4 mt-4">
                {testimonials.length > 0 ? testimonials.map((testimonial, index) => (
                  <div key={testimonial.id} className={`flex flex-col sm:grid sm:grid-cols-[120px_1fr] gap-4 items-center sm:items-start ${
                    index % 2 === 1 ? 'sm:grid-cols-[1fr_120px]' : ''
                  }`}>
                    <img 
                      src={testimonial.image} 
                      className={`testimonial-img mb-2 sm:mb-0 mx-auto sm:mx-0 ${
                        index % 2 === 1 ? 'order-1 sm:order-2' : ''
                      }`} 
                      alt="Testimonial Image" 
                    />
                    <div className={`testimonial-area p-3 w-full ${
                      index % 2 === 1 ? 'order-2 sm:order-1' : ''
                    }`}>
                      <p className="client-name">{testimonial.name}</p>
                      <p className="client-title mt-2">{testimonial.title}</p>
                      <p className="mt-3 client-message">
                        "{testimonial.message}"
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Testimonials Yet</h3>
                    <p className="text-gray-500 mb-4">Student testimonials will appear here once students start completing courses and sharing their experiences.</p>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                      Be the First to Share
                    </button>
                  </div>
                )}
              </div>
          </div>
          <div className="faq-section w-full px-4 sm:px-6 mt-[70px]">
            <div className="max-w-6xl mx-auto flex flex-col items-center">
              <div className="w-full sm:w-4/5 md:w-3/5 text-center">
                <h2 className="sub-heading text-3xl mt-5 text-lg sm:text-2xl md:text-3xl">{content.faq_heading || 'Frequently Asked Questions (FAQs)'}</h2>
                <p className="norm-text text-sm md:text-base">{content.faq_description || 'Find answers to the most common questions about Gloxad Academy'}</p>
              </div>
              <div className="w-full sm:w-4/5 md:w-4/5 mt-8">
                <FAQ />
              </div>
            </div>
          </div>
        </div>
        <div className="advert-section p-[10px] md:p-[50px] w-full mt-[80px] border-t border-t-[#DCDCDC] bg-white relative overflow-hidden">
          <img
            src="/images/advert.png"
            alt="Advertisement"
            className="advert-banner absolute top-0 left-0 w-full h-full object-cover z-0"
          />
          <div className="relative z-10 w-full mx-auto flex flex-col items-center justify-center py-10 min-h-[180px] md:min-h-[220px] lg:min-h-[260px]">
            <div className="w-full md:w-3/5 flex flex-col items-center text-center">
              <h2 className="advert-heading text-white text-base xs:text-lg sm:text-2xl md:text-3xl leading-tight">{content.advert_heading || 'Your Future Starts Here!!'}</h2>
              <p className="advert-text text-white text-xs xs:text-sm md:text-base mt-2">{content.advert_description || 'Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.'}</p>
              <div className="flex justify-center w-full mt-6 sm:mt-8">
                <button type="button" className="advert-btn w-full sm:w-auto px-4 py-2 text-xs sm:text-sm md:text-base">
                  {content.advert_button_text || 'Get Started Now'}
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
