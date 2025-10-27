"use client"

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import CircularProgress from "@/components/CircularProgress";
import { authFetch } from '@/lib/auth-client';

export default function SearchResultPage() {
  const router = useRouter();

  const params = useParams();
  const courseID:any = params.id;
  const [courseId, setCourseId] = useState<number | null>(null);
  const [percent, setPercent] = useState<number>(70);
  useEffect(() => {
    if (courseID) {
      // Ensure id is a string before parsing
      setCourseId(parseInt(courseID.toString(), 10));
    }
  }, [courseID]);
  useEffect(()=>{ (async()=>{ try{ const cid = Number(courseID); if (!cid) return; const res = await authFetch(`/api/progress?courseId=${cid}`); const data = res.ok ? await res.json() : null; if (data?.percentComplete != null) setPercent(data.percentComplete) } catch{} })() },[courseID])
  
  const goNextStep = ()=>{
    router.push(`/dashboard/resume-course/next/${courseID}`);
  }
  const goNext = ()=>{
    router.push(`/dashboard/resume-course/${courseID}`);
  }

  return (
    <>
    <div className="w-full max-w-6xl mx-auto mt-4 px-6">
      <div className="flex">
          <div className="w-6/12 hidden md:block">
            <div className="flex items-center">
              <img src="/images/menu.png" className="" />&nbsp;&nbsp;
              <p className="menu-toggle-text">Hide Menu</p>
            </div>
            <div className="mt-4">
              <p className="module-title">Module 1: Introduction to UI/UX Design</p>
              <div className="flex mt-2">
                <img src="/images/completed.png" className="" />&nbsp;
                <p className="video-durations">What is UI? What is UX?</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/completed.png" className="" />&nbsp;
                <p className="video-durations">Difference between UI and UX</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/completed.png" className="" />&nbsp;
                <p className="video-durations">Design thinking & user-centered design</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/completed.png" className="" />&nbsp;
                <p className="video-durations">Understanding the product design process</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/quiz.png" className="" />&nbsp;
                <p className="video-durations">Quiz</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="module-title">Module 2: UX Research & Analysis</p>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">What is UI? What is UX?</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Difference between UI and UX</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Design thinking & user-centered design</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Understanding the product design process</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Career paths in UI/UX</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="module-title">Module 3: Information Architecture & Wireframing</p>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">What is UI? What is UX?</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Difference between UI and UX</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Design thinking & user-centered design</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Understanding the product design process</p>
              </div>
              <div className="flex mt-2">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Career paths in UI/UX</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex cursor-pointer mt-4">
                <img src="/images/quiz.png" className="quiz-icon" />&nbsp;
                <p className="video-durations">Summary</p>
              </div>
              <div className="flex cursor-pointer mt-4">
                <img src="/images/quiz.png" className="quiz-icon" />&nbsp;
                <p className="video-durations">Quiz</p>
              </div>
              <div className="flex cursor-pointer mt-4">
                <img src="/images/quiz.png" className="quiz-icon" />&nbsp;
                <p className="video-durations">Design Task</p>
              </div>
            </div>
          </div>
          <div className="hidden md:block md:w-1/12 flex justify-center"><div className="separator"></div></div>
          <div className="w-full md:w-7/12">
            <div className="flex">
              <span className="text-limit breadcrumb-text">What is UI? What is UX?</span>&nbsp;&nbsp;
              <span className="breadcrumb-text">Module 1</span>&nbsp;&nbsp;
              <img src="/images/arrow-right.png" className="video-nav-icon" />&nbsp;&nbsp;
              <span className="breadcrumb-text">Welcome to Module 1</span>
              <div className="ml-auto gap-4 flex items-center">
                <div className="flex items-center cursor-pointer">
                  <img src="/images/arrow-left.png" className="video-nav-icon" />
                  &nbsp;&nbsp;
                  <span className="video-nav-btn">Previous </span>
                </div>
                <div className="flex items-center cursor-pointer" onClick={goNextStep}>
                  <span className="video-nav-btn">Next </span>
                  &nbsp;&nbsp;
                  <img src="/images/arrow-right.png" className="video-nav-icon" />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <p className="result-title">Quiz Results</p>
              <p className="mt-3 module-subtitle">You correctly answered 4 of 5 quiz questions.</p>
              <div className="question-box mt-[60px]">
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Question 1</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">What does UX stand for?</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Your answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Result</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">Correct ✅</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Correct answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience ✅</p>
                  </div>
                </div>
              </div>
              <div className="question-box mt-[60px]">
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Question 2</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">What does UX stand for?</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Your answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Result</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">Correct ✅</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Correct answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience ✅</p>
                  </div>
                </div>
              </div>
              <div className="question-box mt-[60px]">
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Question 2</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">What does UX stand for?</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Your answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Result</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">Wrong  ❌</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Correct answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience </p>
                  </div>
                </div>
              </div>
              <div className="question-box mt-[60px]">
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Question 2</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">What does UX stand for?</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Your answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Result</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">Correct ✅</p>
                  </div>
                </div>
                <div className="flex quiz-questions mt-5">
                  <div className="w-6/12">
                    <p className="quiz-question">Correct answer</p>
                  </div>
                  <div className="w-6/12">
                    <p className="quiz-option">User Experience ✅</p>
                  </div>
                </div>
              </div>

              <div className="mt-[70px] flex justify-center mb-5">
                <CircularProgress size={400} progress={percent} />
              </div>
              <div className="mt-[70px] mb-5">
                <div className="flex gap-5 mt-5">
                  <button type="button" className="next-module-btn cursor-pointer" onClick={goNext}>Next Module</button>
                  <button type="button" className="retake-module-btn cursor-pointer" onClick={()=>router.back()}>Retake Quiz</button>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>

    </> 
    
  );
}
