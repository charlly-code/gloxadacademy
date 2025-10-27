'use client';

import UploadCourseHeader from '@/components/UploadCourseHeader';
import { useState } from 'react';
import { authFetch } from '@/lib/auth-client';

export default function AdvanceInfo() {
  const [content, setContent] = useState('');

  const handleContentChange = (e: any) => {
    setContent(e.target.value);
  };
  const MAX_CHAR_LIMIT = 120;
  const [teachingPoints, setTeachingPoints] = useState([{ id: 1, text: '' }]);
  // State to manage the list of "Target Audience" items.
  const [targetAudiences, setTargetAudiences] = useState([{ id: 1, text: '' }]);

  // Handler for adding a new "What you will teach" input field.
  const handleAddTeachingPoint = () => {
    setTeachingPoints(prevPoints => [
      ...prevPoints,
      { id: prevPoints.length + 1, text: '' },
    ]);
  };

  // Handler for adding a new "Target Audience" input field.
  const handleAddTargetAudience = () => {
    setTargetAudiences(prevAudiences => [
      ...prevAudiences,
      { id: prevAudiences.length + 1, text: '' },
    ]);
  };

  // Handler for updating the text of a "What you will teach" input field.
  const handleTeachingPointChange = (id:any, newText:any) => {
    setTeachingPoints(prevPoints =>
      prevPoints.map(point =>
        point.id === id ? { ...point, text: newText.slice(0, MAX_CHAR_LIMIT) } : point
      )
    );
  };

  // Handler for updating the text of a "Target Audience" input field.
  const handleTargetAudienceChange = (id:any, newText:any) => {
    setTargetAudiences(prevAudiences =>
      prevAudiences.map(audience =>
        audience.id === id ? { ...audience, text: newText.slice(0, MAX_CHAR_LIMIT) } : audience
      )
    );
  };
  const renderInputList = (list:any, placeholder:any, handleChange:any) => {
    return list.map((item:any) => (
      <div key={item.id} className="relative flex items-center py-2">
        <div className='w-full'>
          <span className="advance-number mr-4 w-8">{String(item.id).padStart(2, '0')}</span><br />
          <input
            type="text"
            className="advance-placeholder"
            placeholder={placeholder}
            value={item.text}
            onChange={e => handleChange(item.id, e.target.value)}
            maxLength={MAX_CHAR_LIMIT}
          />
        </div>
        <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
          {item.text.length}/{MAX_CHAR_LIMIT}
        </span>
      </div>
    ));
  };
  const handleCancel = () => {
    // Logic to handle cancellation, e.g., clear form or navigate back
    console.log('Form cancelled.');
    // router.back();
  };
  const handleSave = async ()=>{
    try {
      const courseId = typeof window !== 'undefined' ? localStorage.getItem('ga_last_course_id') : null;
      if (!courseId) {
        console.error('No course ID found');
        return;
      }
      
      const skills = teachingPoints.map(t=> t.text).filter(Boolean);
      const audience = targetAudiences.map(a=> a.text).filter(Boolean);
      const body:any = { 
        description: content, 
        skillsJson: JSON.stringify(skills), 
        requirementsJson: JSON.stringify(audience),
        targetAudience: audience.join(', ')
      };
      
      const res = await authFetch(`/api/courses/${courseId}`, { 
        method: 'PATCH', 
        body: JSON.stringify(body) 
      });
      
      if (res.ok) {
        console.log('Course advanced info saved successfully');
      } else {
        console.error('Failed to save course info');
      }
    } catch (error) {
      console.error('Error saving course info:', error);
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto mb-4 antialiased">
      <div className="w-full p-6 max-w-5xl">
        {/* Top Navigation Bar */}
        <UploadCourseHeader />

        {/* Form Title */}
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Advance Informations</h1>

        {/* Thumbnail & Trailer Uploads */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* Thumbnail Upload */}
          <div className="w-full md:w-6/12">
            <p className="advance-title">Course Thumbnail</p>
            <div className="flex items-start mt-3">
              <img src="/images/image-hold.png" className="upload-icon" />
              <div className="ml-4">
                <p className="detail-course-desc">
                  Upload your course Thumbnail here. Important guidelines: 1200x800 pixels or 12:8
                  Ratio. Supported format: .jpg, .jpeg, or .png
                </p>
                <button
                  type="button"
                  className="upload-btn mt-3 flex items-center justify-center"
                >
                  Upload image&nbsp;&nbsp;
                  <img src="/images/UploadSimple.png" />
                </button>
              </div>
            </div>
          </div>

          {/* Trailer Upload */}
          <div className="w-full md:w-6/12">
            <p className="advance-title">Course Trailer</p>
            <div className="flex items-start mt-3">
              <img src="/images/image-hold.png" className="upload-icon" />
              <div className="ml-4">
                <p className="detail-course-desc">
                  Students who watch a well-made promo video are 5X more likely to enroll in your
                  course. We've seen that statistic go up to 10X for exceptionally awesome videos.
                </p>
                <button
                  type="button"
                  className="upload-btn mt-3 flex items-center justify-center"
                >
                  Upload Video&nbsp;&nbsp;
                  <img src="/images/UploadSimple.png" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Course Description Section */}
        <div className="mt-8">
          <h2 className="advance-title">Course Descriptions</h2>

          <div className="mt-3 border border-gray-300 rounded-md">
            {/* Textarea */}
            <textarea
              id="course-description-editor"
              className="w-full p-4 text-sm text-gray-800 rounded-t-md focus:outline-none resize-none h-40"
              placeholder="Enter your course descriptions"
              value={content}
              onChange={handleContentChange}
            />

            {/* Toolbar */}
            <div className="border-t border-gray-200 flex items-center space-x-2 p-2 bg-gray-50 rounded-b-md">
              {/* Bold Button */}
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-bold"
                >
                  <path d="M14 12a4 4 0 0 0 0-8H6v16h6a4 4 0 0 0 0-8z" />
                </svg>
              </button>
              {/* Italic Button */}
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-italic"
                >
                  <line x1="19" x2="10" y1="4" y2="4" />
                  <line x1="14" x2="5" y1="20" y2="20" />
                  <line x1="15" x2="9" y1="4" y2="20" />
                </svg>
              </button>
              {/* Underline Button */}
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-underline"
                >
                  <path d="M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3" />
                  <line x1="4" x2="20" y1="21" y2="21" />
                </svg>
              </button>
              {/* Link Button */}
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-link"
                >
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07L13 7" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07L11 17" />
                </svg>
              </button>
              {/* List Button */}
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-list"
                >
                  <line x1="8" x2="21" y1="6" y2="6" />
                  <line x1="8" x2="21" y1="12" y2="12" />
                  <line x1="8" x2="21" y1="18" y2="18" />
                  <line x1="3" x2="3.01" y1="6" y2="6" />
                  <line x1="3" x2="3.01" y1="12" y2="12" />
                  <line x1="3" x2="3.01" y1="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="w-full max-w-4xl mx-auto mt-4">
          {/* What you will teach section */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h2 className="advance-title">What you will teach in this course</h2>
              <button
                onClick={handleAddTeachingPoint}
                className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-plus-circle mr-1"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                <span>Add new</span>
              </button>
            </div>
            {renderInputList(
              teachingPoints,
              'What you will teach in this course...',
              handleTeachingPointChange
            )}
          </div>

          {/* Target Audience section */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">Target Audience</h2>
              <button
                onClick={handleAddTargetAudience}
                className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-plus-circle mr-1"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                <span>Add new</span>
              </button>
            </div>
            {renderInputList(
              targetAudiences,
              'Who this course is for...',
              handleTargetAudienceChange
            )}
          </div>
          {/* Action Buttons */}
          <div className="flex space-x-4 mt-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 cancel-btn text-gray-700"
            >
              Cancel
            </button>
            <div className='ml-auto'>
              <button
                type="submit"
                className="save-btn"
                onClick={handleSave}
              >
                Save & Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
