
"use client";
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { authFetch } from '@/lib/auth-client';

// Define the main App component that will render the dashboard.
export default function App() {
  // Mock data to populate the components.
  const [view, setView] = useState<'progress' | 'completed'>('progress');
  const params = useParams();
  const unique_id = (params?.unique_id as string) || '';
  const [user, setUser] = useState<any>({ profileImage: "https://placehold.co/100x100/A5B4FC/ffffff?text=User" });
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [completed, setCompleted] = useState<any[]>([]);

  useEffect(()=>{ (async()=>{ 
    try{ 
      setLoading(true); 
      const res = await authFetch('/api/users'); 
      const list = res.ok ? await res.json() : []; 
      const found = (list || []).find((u:any)=> u.id === unique_id) || null; 
      if(found) setUser((prev:any)=>({ ...prev, name: found.fullName, email: found.email })); 
      
      // Load user's enrollments for courses
      const enrollRes = await authFetch(`/api/enrollments?userId=${unique_id}`);
      const enrollments = enrollRes.ok ? await enrollRes.json() : [];
      
      // Load user's course progress
      const progressRes = await authFetch(`/api/course-progress?userId=${unique_id}`);
      const progressData = progressRes.ok ? await progressRes.json() : [];
      
      setCourses(enrollments.map((e: any) => ({
        name: e.course?.title || 'Course',
        tutor: e.course?.instructor?.user?.fullName || 'Tutor',
        price: e.course?.currency === 'NGN' ? `₦${(e.course?.priceCents / 100).toLocaleString()}` : `$${(e.course?.priceCents / 100).toFixed(2)}`
      })));
      
      setProgress(progressData.filter((p: any) => p.progress < 100).map((p: any) => ({
        tutor: p.course?.instructor?.user?.fullName || 'Tutor',
        title: p.course?.title || 'Course',
        progress: p.progress || 0,
        description: p.course?.description || 'Course content',
        duration: p.course?.durationHours ? `${p.course.durationHours} hours` : '15 minutes'
      })));
      setCompleted(progressData.filter((p: any) => p.progress >= 100).map((p: any) => ({
        tutor: p.course?.instructor?.user?.fullName || 'Tutor',
        title: p.course?.title || 'Course',
        progress: p.progress || 100,
        description: p.course?.description || 'Course content',
        duration: p.course?.durationHours ? `${p.course.durationHours} hours` : '15 minutes'
      })));
      
      // Load notifications (placeholder - would need notifications API)
      setNotifications([]);
    } finally { setLoading(false) } 
  })() },[unique_id])


  // Course progress type definition
  type CourseProgress = {
    tutor: string;
    title: string;
    progress: number;
    description: string;
    videoTime: string;
  };

  const UserInfoCard = ({ user }:any) => (
    <div className="bg-white p-6 rounded-xl shadow-md flex-grow">
      <h2 className="text-xl font-bold mb-4">User Information</h2>
      <div className="flex items-center space-x-4 mb-4">
        <img
          src={user.profileImage}
          alt="Profile"
          className="w-16 h-16 rounded-full"
        />
        <p className="font-semibold">Profile Image</p>
      </div>
      <div className="space-y-2 text-gray-700">
        <p>
          <span className="font-medium">Name:</span> {user.name || (loading ? 'Loading...' : (fallbackData?.unknownText || 'Unknown'))}
        </p>
        <p>
          <span className="font-medium">Email:</span> {user.email || (loading ? 'Loading...' : (fallbackData?.unknownText || 'Unknown'))}
        </p>
        <p>
          <span className="font-medium">Date of birth:</span> {user.dateOfBirth}
        </p>
        <p>
          <span className="font-medium">Gender:</span> {user.gender}
        </p>
        <p>
          <span className="font-medium">Country:</span> {user.country}
        </p>
        <div className="flex items-center justify-between border-t mt-4 pt-4">
          <p className="text-gray-500">{user.phone}</p>
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
            {user.status}
          </span>
        </div>
      </div>
    </div>
  );

  const CoursesBought = ({ courses }:any) => (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">{fallbackData?.allCoursesBoughtHeading || 'All Courses Bought'}</h2>
      <div className="flex items-center justify-between font-semibold border-b pb-2 mb-2">
        <span>Courses</span>
        <span>Tutors</span>
        <span>Price</span>
      </div>
      {courses.map((course:any, index:any) => (
        <div
          key={index}
          className="flex items-center justify-between py-2 border-b border-gray-200"
        >
          <span className="flex-grow">{course.name}</span>
          <div className="flex items-center space-x-2 flex-grow">
            <img
              src="https://placehold.co/32x32/d1d5db/ffffff"
              alt="Tutor"
              className="w-8 h-8 rounded-full"
            />
            <span className="text-gray-600">{course.tutor}</span>
          </div>
          <span className="text-gray-600">{course.price}</span>
        </div>
      ))}
    </div>
  );

  const Notifications = ({ notifications }:any) => (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Notifications</h2>
        <a href="#" className="text-blue-500 text-sm">
          View All
        </a>
      </div>
      <div className="space-y-4">
        {notifications.map((notification:any, index:any) => (
          <div key={index} className="border-b pb-4 last:border-b-0">
            <div className="flex items-start">
              <div
                className={`w-2 h-2 rounded-full ${
                  notification.new ? "bg-red-500" : "bg-gray-400"
                } mr-3 mt-1`}
              ></div>
              <div className="flex-grow">
                <p className="text-sm">{notification.text}</p>
                <p className="text-xs text-gray-500">
                  You can now enroll in your new open course.
                </p>
                <a href={notification.link} className="text-blue-500 text-sm">
                  View
                </a>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0">
                {notification.time}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const CourseCard = ({ course }:any) => (
    <div className="w-full bg-white course-progress-table mt-5">
        <p className="course-instructor">{course.tutor || 'Tutor'}</p>
        <p className="benefit-title">{course.title || 'Course'}</p>
        <p className="benefit-desc mt-3">Course. {course.progress || 0}%</p>
        <div className="w-full bg-[#e8eef7] rounded-full h-[6px]">
            <div className="bg-[#3a6900] h-[6px] rounded-full" style={{width: `${course.progress || 0}%`}}></div>
        </div>
        <div className="duration-wrapper flex p-4 mt-5 w-full">
            <div className="w-full">
            <p className="course-instructor pl-2">{course.description || 'Course content'}</p>
            <div className="flex">
                <img src="/images/play.png" className="" />
                <p className="video-durations">Video ({course.duration || '15 minutes'})</p>
            </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="col-span-1 md:col-span-1">
            <UserInfoCard user={user} />
          </div>
          <div className="col-span-1 md:col-span-2">
            <CoursesBought courses={courses} />
          </div>
        </div>

        <div className="grid bg-white p-2 grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-1 md:col-span-2">
            <div className="flex gap-5 mt-4">
              <button
                type="button"
                className={`progress-btn px-4 py-2 rounded ${view === 'progress' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                onClick={() => setView('progress')}
              >
                In Progress
              </button>
              <button
                type="button"
                className={`completed-btn px-4 py-2 rounded ${view === 'completed' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                onClick={() => setView('completed')}
              >
                Completed
              </button>
            </div>
            <div className="space-y-6">
              {(view === 'progress' ? progress : completed).map((item, index) => (
                <CourseCard key={index} course={item} />
              ))}
            </div>
          </div>
          <div className="col-span-1 md:col-span-1">
            <Notifications notifications={notifications} />
          </div>
        </div>
      </div>
    </div>
  );
}
