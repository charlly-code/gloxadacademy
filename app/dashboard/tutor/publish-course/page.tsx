'use client';
import UploadCourseHeader from '@/components/UploadCourseHeader';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react'; 
import { authFetch } from '@/lib/auth-client';

export default function publishCourse() {
  const router = useRouter();  
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [congratulationsMessage, setCongratulationsMessage] = useState('');
  const [instructorSearch, setInstructorSearch] = useState('');
  const [allInstructors, setAllInstructors] = useState<any[]>([]);
  const [displayedInstructors, setDisplayedInstructors] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<any>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/site-content/fallback-data');
        if (res.ok) {
          const data = await res.json();
          setContent(data);
        }
      } catch (error) {
        console.error('Error fetching content:', error);
      }
    })();
  }, []);

  useEffect(()=>{ (async()=>{ try { setLoading(true); const res = await authFetch('/api/tutors'); const list = res.ok ? await res.json() : []; const mapped = (list || []).map((t:any)=>({ id: t.id, username: t?.user?.fullName || (content?.unknownText || 'Unknown'), role: 'Tutor', avatar: (()=>{ try{ const prefs = t?.user?.preferencesJson ? (typeof t.user.preferencesJson === 'string' ? JSON.parse(t.user.preferencesJson) : t.user.preferencesJson) : null; if (prefs?.avatar) return prefs.avatar }catch{} return `https://placehold.co/40x40/E5E7EB/6B7280?text=${(t?.user?.fullName || 'T').substring(0,1).toUpperCase()}` })() })); setAllInstructors(mapped); } finally { setLoading(false) } })() },[content])

  useEffect(() => {
    setDisplayedInstructors(allInstructors);
  }, [allInstructors]);

  // Filter instructors based on search input
  useEffect(() => {
    const filtered = allInstructors.filter(instructor =>
      instructor.username.toLowerCase().includes(instructorSearch.toLowerCase()) ||
      instructor.role.toLowerCase().includes(instructorSearch.toLowerCase())
    );
    setDisplayedInstructors(filtered);
  }, [instructorSearch, allInstructors]); // Re-run when search input or allInstructors change

  const handleRemoveInstructor = (id:any) => {
    // Remove from allInstructors to ensure it's gone permanently
    setAllInstructors(allInstructors.filter(instructor => instructor.id !== id));
    // The useEffect above will automatically re-filter displayedInstructors
  };
  
  return (
    <>
      <div className="w-full max-w-6xl mx-auto mb-4 antialiased">
        <div className="w-full max-w-5xl mx-auto bg-white pr-5">
          {/* Top Navigation Bar */}          
          <UploadCourseHeader/>
          
          <div className="bg-white px-5 py-3 rounded-xl shadow-lg w-full max-w-4xl">
            {/* Page Title */}
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Publish Curriculum</h1>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">Message</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="welcomeMessage" className="block text-sm font-medium text-gray-700 mb-2">
                    Welcome Message
                  </label>
                  <textarea
                    id="welcomeMessage"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out resize-y"
                    placeholder="Enter course starting message..."
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                  ></textarea>
                </div>
                <div>
                  <label htmlFor="congratulationsMessage" className="block text-sm font-medium text-gray-700 mb-2">
                    Congratulations Message
                  </label>
                  <textarea
                    id="congratulationsMessage"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out resize-y"
                    placeholder="Enter your course completed message here..."
                    value={congratulationsMessage}
                    onChange={(e) => setCongratulationsMessage(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Add Instructor Section */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                Add Instructor <span className="ml-2 text-gray-500 text-base">({loading ? 'Loading...' : displayedInstructors.length})</span>
              </h2>
              <div className="relative mb-4">
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
                  placeholder="Search by username or role"
                  value={instructorSearch}
                  onChange={(e) => setInstructorSearch(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              </div>

              <div className="flex flex-wrap gap-4">
                {displayedInstructors.length > 0 ? (
                  displayedInstructors.map((instructor:any) => (
                    <div
                      key={instructor.id}
                      className="flex items-center bg-gray-100 rounded-full pr-3 py-1 pl-1 shadow-sm border border-gray-200"
                    >
                      <img
                        src={instructor.avatar}
                        alt={instructor.username}
                        className="w-8 h-8 rounded-full mr-2 object-cover"
                      />
                      <div className="flex flex-col text-sm">
                        <span className="font-medium text-gray-800">{instructor.username}</span>
                        <span className="text-gray-500 text-xs">{instructor.role}</span>
                      </div>
                      <button
                        onClick={() => handleRemoveInstructor(instructor.id)}
                        className="ml-3 p-1 rounded-full hover:bg-gray-200 transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500"
                        aria-label={`Remove ${instructor.username}`}
                      >
                        <X className="text-gray-500" size={16} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No instructors found matching your search.</p>
                )}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center mt-10 space-y-4 sm:space-y-0">
              <button className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition duration-150 ease-in-out w-full sm:w-auto">
                Previous
              </button>
              <button className="px-8 py-3 bg-blue-700 text-white font-medium rounded-lg shadow-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-150 ease-in-out w-full sm:w-auto">
                Submit For Review
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
