import Image from "next/image";
import ParnerSwiper from "@/components/ParnerSwiper";
import CourseOneSwiper from "@/components/CourseOneSwiper";
import Link from "next/link";
import FAQ from "@/components/FAQ";
import { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth-client';

export default function Home() {
  const [stats, setStats] = useState<any>(null);
  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/tutor/dashboard/stats'); const data = res.ok ? await res.json() : null; setStats(data) } catch{} })() },[])
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 md:mt-[70px]">
      <div>
        <div>
          <div className="home-header-section flex flex-wrap">
            <div className="w-full md:w-5/12">
                <div>
                  <h1 className="gloxad-academy">Gloxad Academy</h1>
                  <h1 className="header-text mt-3">
                    Got skills? Share them with eager learners worldwide
                  </h1>
                  <h1 className="desc-text mt-3">
                      Upgrade your skills with expert-led courses in design, coding, data analysis, and more. Study at your own pace and earn industry-recognized certifications.
                  </h1>
                  <div className="auth-actions-2 mt-[60px] justify-center md:justify-start">
                      <button className="active-action-btn-2 btn-text text-white">Get Started</button>
                      <button className="auth-action-btn-2 btn-text text-primary">Explore Courses</button>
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

              {/* Foreground tutor image */}
              <div className="relative w-[250px] h-[300px] mt-4 md:w-[300px] md:h-[350px] md:mr-[115px] overflow-hidden rounded-b-full z-10">
                <img
                  src="/images/tutor.png"
                  alt="Tutor Banner Section"
                  className="md:h-[350px] h-[400px] md:w-[300px] w-full"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-center mx-auto px-6 pt-3 mt-6">
            <div className="w-full sm:w-4/5 md:w-3/5 text-center">
              <div className="grid grid-cols-3 gap-4">
                <div className="how-it-works-card p-4">
                  <p className="text-sm text-gray-500">Courses Uploaded</p>
                  <p className="text-xl font-semibold">{stats?.coursesUploaded ?? 0}</p>
                </div>
                <div className="how-it-works-card p-4">
                  <p className="text-sm text-gray-500">Active Courses</p>
                  <p className="text-xl font-semibold">{stats?.activeCourses ?? 0}</p>
                </div>
                <div className="how-it-works-card p-4">
                  <p className="text-sm text-gray-500">Total Earning</p>
                  <p className="text-xl font-semibold">₦{stats?.totalEarning ?? 0}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-center mx-auto px-6 pt-3 mt-[160px]">
            <div className="w-full sm:w-4/5 md:w-3/5 text-center">
              <h2 className="sub-heading text-lg sm:text-2xl md:text-3xl">Why Teach on Gloxad</h2>
              <p className="norm-text text-sm md:text-base">Join thousands of tutors who are making an impact while earning on their own schedule.</p>
            </div>
          </div>
          <div className="why-tech-section">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
                <div className="how-it-works-card p-4">
                  <img src="/images/globe.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Global Reach</p>
                    <p className="text-sm text-gray-500">No geographical limits, reach students worldwide from the comfort of your home.</p>
                  </div>
                </div>
                
                <div className="how-it-works-card p-4">
                  <img src="/images/loader-2.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Flexiblilty</p>
                    <p className="text-sm text-gray-500">Create and manage courses at your pace, teach when it’s convenient for you</p>
                  </div>
                </div>

                <div className="how-it-works-card p-4">
                  <img src="/images/earn.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Earnings</p>
                    <p className="text-sm text-gray-500">Get paid for every student who enrolls in your course—turn knowledge into income.</p>
                  </div>
                </div>

                <div className="how-it-works-card p-4">
                  <img src="/images/people.png" className="how-it-works-img" alt="Course" />
                  <div className="mt-2 text-center">
                    <p className="text-lg font-semibold">Global Audience</p>
                    <p className="text-sm text-gray-500">Your courses are available to thousands of learners worldwide.</p>
                  </div>
                </div>
              </div>

            <div className="flex justify-center mt-5">
              <div>
                <button type="button" className="all-courses-btn bg-[#030069] !text-white">
                  Start Teaching Now
                </button>
              </div>
            </div>
          </div>
          <div className="how-it-works-section">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1 */}
                <div className="p-4">
                  <img src="/images/how-it-works.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded">
                  <div className="signup-form">
                    <h4 className="auth-page-title mt-4">How It Works</h4>
                    <p className="section-desc">We make it easy for you to create, publish, and profit from your courses.</p>
                    <ul className="list-none mt-4">
                        <li>
                            <img src="/images/create.png" alt="" />
                            <p className="section-title mt-3">Create Your Course</p>
                            <p className="section-desc">We make it easy for you to create, publish, and profit from your courses.</p>
                        </li>
                        <li className="mt-4">
                            <img src="/images/publish.png" alt="" />
                            <p className="section-title mt-3">Publish & Promote</p>
                            <p className="section-desc">Make your course live and let our platform feature it. Share on social media to attract more students.</p>
                        </li>
                        <li className="mt-4">
                            <img src="/images/enroll.png" alt="" />
                            <p className="section-title mt-3">Students Enroll</p>
                            <p className="section-desc">Watch learners sign up for your course and start engaging with your content.</p>
                        </li>
                        <li className="mt-4">
                            <img src="/images/earn.png" alt="" />
                            <p className="section-title mt-3">Earn Money</p>
                            <p className="section-desc">Receive payments every month based on student enrollments and engagement.</p>
                        </li>
                    </ul>
                  </div>
                </div>
            </div>
          </div>
          <div className="faq-section w-full px-4 sm:px-6 mt-[70px]">
            <div className="max-w-6xl mx-auto flex flex-col items-center">
              <div className="w-full sm:w-4/5 md:w-3/5 text-center">
                <h2 className="sub-heading text-3xl mt-5 text-lg sm:text-2xl md:text-3xl">Frequently Asked Questions (FAQs)</h2>
                <p className="norm-text text-sm md:text-base">Find answers to the most common questions about Gloxad Academy</p>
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
              <h2 className="advert-heading text-white text-base xs:text-lg sm:text-2xl md:text-3xl leading-tight">Your Future Starts Here!!</h2>
              <p className="advert-text text-white text-xs xs:text-sm md:text-base mt-2">Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.</p>
              <div className="flex justify-center w-full mt-6 sm:mt-8">
                <button type="button" className="advert-btn w-full sm:w-auto px-4 py-2 text-xs sm:text-sm md:text-base">
                  Become a tutor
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
