"use client"

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authFetch } from '@/lib/auth-client';


interface QuizQuestion {
    id: string; // Unique ID for the question, used as radio group name
    question: string;
    options: string[];
  }

  const quizQuestions: QuizQuestion[] = [
    {
      id: 'option1', // Changed from 'option' to 'option1' for consistency with other IDs
      question: '1. What does UX stand for?',
      options: ['User Extra', 'Ultimate Experience', 'User Exposure', 'User Experience'], // Added User Experience as a more common option
    },
    {
      id: 'option2',
      question: '2. Which of these is a UI design tool?',
      options: ['User Extra', 'Ultimate Experience', 'User Exposure', 'Figma'], // Added Figma as a common UI tool
    },
    {
      id: 'option3',
      question: '3. What is the primary goal of user research?',
      options: ['User Extra', 'Ultimate Experience', 'User Exposure', 'To understand user needs and behaviors'], // Added a more accurate option
    },
    {
      id: 'option4',
      question: '4. Which principle is MOST important for accessible design?',
      options: ['User Extra', 'Ultimate Experience', 'User Exposure', 'Perceivable, Operable, Understandable, Robust (POUR)'], // Added a more accurate option
    },
  ];

export default function SearchResultPage() {
  const router = useRouter();
 
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [isSubmitEnabled, setIsSubmitEnabled] = useState(false);

  const params = useParams();
  const courseID:any = params.id;
  const [courseId, setCourseId] = useState<number | null>(null);
  useEffect(() => {
    if (courseID) {
      // Ensure id is a string before parsing
      setCourseId(parseInt(courseID.toString(), 10));
    }
  }, [courseID]);

  useEffect(() => {
    const allQuestionsAnswered = quizQuestions.every(question =>
      selectedAnswers.hasOwnProperty(question.id) && selectedAnswers[question.id] !== ''
    );
    setIsSubmitEnabled(allQuestionsAnswered);
  }, [selectedAnswers]);

  const handleRadioChange = (questionId: string, value: string) => {
    setSelectedAnswers(prevAnswers => ({
      ...prevAnswers,
      [questionId]: value,
    }));
  };

  // Handler for the submit button click
  const handleSubmit = async () => {
    if (!isSubmitEnabled) return;
    const cid = courseId || (typeof window !== 'undefined' ? Number(localStorage.getItem('ga_last_course_id') || 0) : 0);
    try {
      if (cid) {
        await authFetch('/api/progress', { method: 'POST', body: JSON.stringify({ courseId: cid, completedModules: 1, totalModules: 1 }) });
      }
    } catch {}
    router.push(`/dashboard/resume-course/next/${courseID}/result`);
  };

  const goNextStep = ()=>{
    router.push(`/dashboard/resume-course/next/${courseID}`);
  }

  return (
    <>
    <div className="w-full max-w-6xl mx-auto mt-4 px-6">
      <div className="flex">
          <div className="w-4/12 hidden md:block">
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
                <p className="video-durations">Instructions: Please provide an answer for all questions. Each question is one point. Click on the Submit button to register your answers. After submitting your answers, the correct answer to each question will be displayed. Navigational links to the next module will also be provided.
              </p>
              <p className="mt-3 module-subtitle">All quiz questions count towards your score. You should answer all questions.</p>
              {quizQuestions.map(question => (
                <div key={question.id} className="quiz-questions mt-5">
                  <p className="quiz-question">
                    {question.question}
                  </p>
                  <ul className="list-none space-y-2">
                    {question.options.map(option => (
                      <li key={`${question.id}-${option}`} className="flex items-center mt-3">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name={question.id} // Use question.id as the group name
                            value={option}
                            className="hidden custom-radio-input"
                            checked={selectedAnswers[question.id] === option}
                            onChange={() => handleRadioChange(question.id, option)}
                          />
                          {/* Custom radio indicator */}
                          <div
                            className={`
                              custom-radio-indicator w-5 h-5 rounded-full border-2 mr-3 transition-all duration-200 ease-in-out
                              ${selectedAnswers[question.id] === option ? 'border-[#030069] bg-[#030069]' : 'border-gray-400'}
                              flex items-center justify-center
                            `}
                          >
                            <div
                              className={`
                                w-2.5 h-2.5 rounded-full bg-white transition-transform duration-200 ease-in-out
                                ${selectedAnswers[question.id] === option ? 'scale-100' : 'scale-0'}
                              `}
                            ></div>
                          </div>
                          <span className="quiz-option">{option}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Submit Button */}
              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!isSubmitEnabled}
                  className={`
                    quiz-submit-btn
                    ${isSubmitEnabled
                      ? 'bg-[#030069] text-white cursor-pointer hover:bg-[#020050]'
                      : 'bg-[#e4e1ec] cursor-not-allowed'
                    }
                  `}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        </div>
    </div>

    </> 
    
  );
}
