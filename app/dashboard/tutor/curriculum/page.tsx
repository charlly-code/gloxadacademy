'use client';
import UploadCourseHeader from '@/components/UploadCourseHeader';
import { useRouter } from 'next/navigation';
import React, { useState, useEffect, useRef } from 'react';

export default function Curriculum() {
  const router = useRouter();
  const [isEditModuleSection, setEditModuleSection] = useState(false);
  // A simple SVG for the checkmark icon
  const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );

  interface IconProps {
    path: string;
    className?: string;
  }

  const Icon = ({ path, className = '' }: IconProps) => (
    <svg className={`h-5 w-5 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );

  const ReorderHandle = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400 cursor-grab active:cursor-grabbing" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  );

  // Updated ContentsDropdown component with click-outside functionality
  const ContentsDropdown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isDescOpen, setDescOpen] = useState(false);
    const [descriptionText, setDescriptionText] = useState(false);
    const [isVideoOpen, setVideoOpen] = useState(false);
    const [isAttachFileOpen, setAttachFileOpen] = useState(false);
    const dropdownRef:any = useRef(null);

    const [thumbnailFile, setThumbnailFile] = useState<any>(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    const [attchedFile, setAttachedFile] = useState<any>(null);
    const thumbnailInputRef = useRef(null);
    const [previewCard, setPreviewCard] = useState(false);
    const [isCaptionSet, setCaption] = useState(false);
    const [captionText, setCaptionText] = useState(false);
    const [isNoteOpen, setNoteOpen] = useState(false);
    const [noteText, setNoteText] = useState(false);
    const [noteFile, setNoteFile] = useState<any>(null);
    

    const [trailerFile, setTrailerFile] = useState(null);
    const trailerInputRef = useRef(null);
    const videoPreviewRef = useRef<HTMLVideoElement>(null);

    const handleToggle = () => {
      setIsOpen(!isOpen);
    };
    
    // Close dropdown on outside click
    useEffect(() => {
      function handleClickOutside(event:any) {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      }

      // Add event listener
      document.addEventListener("mousedown", handleClickOutside);
      
      // Clean up the event listener on component unmount
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [dropdownRef]);

    const updateDescription = ()=>{
      setDescOpen(true);
    }
    const closeDescription = ()=>{
      setDescOpen(false);
    }
    const videoCard = ()=>{
      setVideoOpen(true);
    }
    const closeVideoCard = ()=>{
      setVideoOpen(false);
      setThumbnailFile(null);
      setThumbnailPreview(null);
    }
    const replaceVideo = ()=>{
      setThumbnailFile(null);
      setThumbnailPreview(null);
    }
    useEffect(() => {
    if (thumbnailFile) {
      const objectUrl:any = URL.createObjectURL(thumbnailFile);
      setThumbnailPreview(objectUrl);

      // Clean up the object URL when the component unmounts or file changes
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setThumbnailPreview(null);
    }
  }, [thumbnailFile]);
    const attachFile = ()=>{
      setAttachFileOpen(true);
    }
    const closeAttachCard = ()=>{
      setAttachFileOpen(false);
      setAttachedFile(null);
    }
    const handleThumbnailChange = (event:any) => {
      const file = event.target.files[0];
      if (file) {
        setThumbnailFile(file);
      } else {
        setThumbnailFile(null);
      }
    };

    const uploadVideo = async () => {
      if (!thumbnailFile) return;
      const form = new FormData();
      form.append('video', thumbnailFile);
      const res = await fetch('/api/uploads/video', { method: 'POST', body: form });
      const data = await res.json();
      if (res.ok && data?.url) {
        setThumbnailPreview(data.url as any);
        // Persist as a lesson if we have context (last course & first module)
        try {
          const courseId = localStorage.getItem('ga_last_course_id');
          const courseSlug = localStorage.getItem('ga_last_course_slug');
          if (courseId) {
            // Ensure at least one module exists; create one if none
            const ensureModule = async () => {
              const modRes = await fetch(`/api/courses/${courseSlug}/lessons`);
              if (modRes.ok) {
                const modules = await modRes.json();
                if (Array.isArray(modules) && modules.length > 0) return modules[0];
              }
              const createRes = await fetch('/api/modules', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ courseId, title: 'Module 1' }) });
              return await createRes.json();
            }
            const module = await ensureModule();
            if (module?.id) {
              await fetch('/api/lessons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ moduleId: module.id, title: thumbnailFile.name || 'Lesson', videoUrl: data.url }) });
            }
          }
        } catch {}
      } else {
        alert(data?.error || 'Upload failed');
      }
    }
    const handleTrailerChange = (event:any) => {
      const file = event.target.files[0];
      if (file) {
        setTrailerFile(file);
      } else {
        setTrailerFile(null);
      }
    };
    const playPreview = ()=>{
      setPreviewCard(true);
    }
    const closeVideoPreview = ()=>{
      setPreviewCard(false);
      if(videoPreviewRef.current){
        videoPreviewRef.current.pause();
        videoPreviewRef.current.currentTime = 0;
      }
      
    }
    const handleAttachedFileChange = (event:any)=>{
      const file = event.target.files[0];
      if (file) {
        setAttachedFile(file);
      } else {
        setAttachedFile(null);
      }
    }
    const courseCaption = ()=>{
      setCaption(true);
    }
    const closeCaption = ()=>{
      setCaption(false);
    }
    const addCourseNote = ()=>{
      setNoteOpen(true);
    }
    const closeNote = ()=>{
      setNoteOpen(false);
    }
    const handleNoteFileChange = (event:any)=>{
      const file = event.target.files[0];
      if (file) {
        setNoteFile(file);
      } else {
        setNoteFile(null);
      }
    }


    return (
      <div className="relative inline-block text-left" ref={dropdownRef}>
        <button
          type="button"
          className="inline-flex bg-[#3e92cc] justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 text-white text-sm font-medium text-gray-700 focus:outline-none"
          onClick={handleToggle}
        >
          Contents
          <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
        {isOpen && (
          <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 divide-y divide-gray-100 focus:outline-none z-10">
            <div className="py-1">
              <a href="#" onClick={videoCard} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Video</a>
              <a href="#" onClick={attachFile} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Attach File</a>
              <a href="#" onClick={courseCaption} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Captions</a>
              <a href="#" onClick={updateDescription} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Description</a>
              <a href="#" onClick={addCourseNote} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Lecture Notes</a>
            </div>
          </div>
        )}
        
        {isVideoOpen && (
          <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
              <div className="bg-white rounded shadow-lg max-w-md w-full">
                  <div className='flex p-6'>
                    <p className='modal-title'>Lecture Video</p>
                    <div className='ml-auto'>
                        <button type='button' className='curson-pointer' onClick={closeVideoCard}><img src="/images/X.png" alt="" /></button>
                      </div>
                  </div>
                  <div className='divider' style={{marginTop: '-10px'}}></div>
                  {thumbnailPreview ? (
                      <>
                        <div className="relative p-6 flex items-center py-2 mt-3">
                          <video src={thumbnailPreview} onClick={playPreview} className="uploaded-course-video"></video>&nbsp;&nbsp;
                          <div>
                            <div className="flex items-center space-x-2">
                                <span className="text-green-500 text-sm uppercase tracking-wide">
                                    FILE UPLOADED
                                </span>

                                <span className="text-gray-400 text-lg leading-none">&bull;</span>

                                <span className="text-gray-600 text-sm font-medium">
                                    1:55
                                </span>
                            </div>
                            <div className="max-w-md w-full">
                              {thumbnailFile && (
                                <p className="text-gray-800 text-base font-medium leading-relaxed mb-2">
                                    {thumbnailFile.name}
                                </p>
                              )}
                              <a href="javascript:void(0)" onClick={replaceVideo} className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors duration-200">
                                Replace Video
                              </a>
                            </div>
                          </div>
                        </div>
                      </>
                    ):(
                      <>
                        <div className="relative p-6 flex items-center py-2 mt-3">
                          <label htmlFor="upload-course-video" className='w-full'>
                            <div className='w-full flex'>
                              <div className='vide-upload-card'>
                                <p>Upload Files</p>
                              </div>
                              <div>
                                <input type="file" id='upload-course-video' 
                                  style={{display: 'none'}}
                                  ref={thumbnailInputRef}
                                  onChange={handleThumbnailChange}
                                 />
                                <div className='upload-input not-uploaded'>
                                  <p>Upload File</p>
                                </div>
                              </div>
                            </div>
                          </label>
                        </div>
                        <div className='pr-6 pl-6'>
                          <p><span className='form-title'><b>Note:</b></span> &nbsp;&nbsp; <span className='note-value'>All files should be at least 720p and less than 4.0 GB.</span></p>
                        </div>
                      </>
                  ) }
                  <div className="flex justify-between mt-3 p-6">
                    <button
                      onClick={clodeSectionUpdate}
                      className="cancel-upload"
                    >
                      Cancel
                    </button>
                    {thumbnailFile ? (
                      <button
                        className="upload-input uploaded"
                        onClick={uploadVideo}
                      >
                        Upload Video
                      </button>
                    ):(
                      <button
                        disabled
                        className="upload-input not-uploaded-btn"
                      >
                        Upload Video
                      </button>
                    )}
                  </div>
              </div>
          </div>
        )}
        {previewCard && (
          <div className="w-full bg-white fixed inset-0 rounded-lg shadow-lg video-preview-card" style={{zIndex: '9999'}}>
            <div className='flex'>
              <p className='modal-title'>Video preview</p>
              <div className='ml-auto'>
                  <button type='button' className='curson-pointer' onClick={closeVideoPreview}><img src="/images/X.png" alt="" /></button>
                </div>
            </div>
            <video src={thumbnailPreview ?? undefined} controls ref={videoPreviewRef} className="video-preview"></video>
          </div>
        )}
        {isAttachFileOpen && (
          <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg max-w-md w-full">
              <div className='flex p-6'>
                    <p className='modal-title'>Attach File</p>
                    <div className='ml-auto'>
                        <button type='button' className='curson-pointer' onClick={closeAttachCard}><img src="/images/X.png" alt="" /></button>
                      </div>
                  </div>
                  <div className='divider' style={{marginTop: '-10px'}}></div>
                  <div className="relative p-6 flex items-center py-2 mt-3">
                    <label htmlFor="file-attach" className='attach-container'>
                      <div>
                        <div className='text-center'>
                          <p className='modal-title'>Attach File</p>
                          {attchedFile ? (<p className='note-value'>{attchedFile.name}</p>):(<p className='note-value'>Drag an drop a file or <b>browse file</b></p>)}
                        </div>
                      </div>
                    </label>
                    <input type="file" id='file-attach' onChange={handleAttachedFileChange} className='hidden' />
                  </div>
                  <div className="flex justify-between mt-3 p-6">
                    <button
                      onClick={closeAttachCard}
                      className="cancel-upload"
                    >
                      Cancel
                    </button>
                    {attchedFile ? (
                      <button
                        className="upload-input uploaded"
                      >
                        Upload Video
                      </button>
                    ):(
                      <button
                        disabled
                        className="upload-input not-uploaded-btn"
                      >
                        Upload Video
                      </button>
                    )}
                  </div>
            </div>
          </div>
        )}
        {isCaptionSet && (
          <div className="fixed inset-0 modal-overlay-bg mt-5 flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg max-w-md w-full">
              <div className='flex p-6'>
                    <p className='modal-title'>Add Lecture Caption</p>
                    <div className='ml-auto'>
                        <button type='button' className='curson-pointer' onClick={closeCaption}><img src="/images/X.png" alt="" /></button>
                      </div>
                  </div>
                  <div className='divider' style={{marginTop: '-10px'}}></div>
                  <div className="relative p-6 py-2 mt-3">
                    <label htmlFor='caption-input' className='modal-title'>Caption</label>
                    <div className='mt-2'>
                      <textarea name="" id="caption-input" onChange={(event:any)=>setCaptionText(event.target.value)} placeholder='Write your lecture caption here...' className='caption-input'></textarea>
                    </div>
                  </div>
                  <div className="flex justify-between mt-3 p-6">
                    <button
                      onClick={closeCaption}
                      className="cancel-upload"
                    >
                      Cancel
                    </button>
                    {captionText ? (
                      <button
                        className="upload-input uploaded"
                      >
                        Add Caption
                      </button>
                    ):(
                      <button
                        disabled
                        className="upload-input not-uploaded-btn"
                      >
                        Add Caption
                      </button>
                    )}
                  </div>
            </div>
          </div>
        )}
        {isDescOpen && (
          <div className="fixed inset-0 modal-overlay-bg mt-5 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                  <div className='flex'>
                    <p className='modal-title'>Add Lecture Description</p>
                    <div className='ml-auto'>
                      <img src="/images/X.png" onClick={closeDescription} alt="" />
                    </div>
                  </div>
                  <div className='modal-body'>
                    <div className="form-group mt-3">
                      <label htmlFor="exp-brief" className="form-label">Description</label>
                      <div className="mt-3">
                          <textarea className="exp-textarea" onChange={(event:any)=>setDescriptionText(event.target.value)} placeholder="Write your lecture description here..." id="exp-brief"></textarea>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between mt-3 p-6">
                    <button
                      onClick={closeDescription}
                      className="cancel-upload"
                    >
                      Cancel
                    </button>
                    {descriptionText ? (
                      <button
                        className="upload-input uploaded"
                      >
                        Add Description
                      </button>
                    ):(
                      <button
                        disabled
                        className="upload-input not-uploaded-btn"
                      >
                        Add Description
                      </button>
                    )}
                  </div>
              </div>
          </div>
        )}
        {isNoteOpen && (
          <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
            <div className="bg-white rounded shadow-lg max-w-md w-full">
              <div className='flex p-6'>
                    <p className='modal-title'>Add Lecture Notes</p>
                    <div className='ml-auto'>
                        <button type='button' className='curson-pointer' onClick={closeNote}><img src="/images/X.png" alt="" /></button>
                      </div>
                  </div>
                  <div className='divider' style={{marginTop: '-10px'}}></div>
                  <div className="form-group p-6 mt-3">
                    <label htmlFor="course-note" className="form-label">Notes</label>
                    <div className="mt-3">
                        <textarea className="exp-textarea" onChange={(event:any)=>setNoteText(event.target.value)} placeholder="Write your lecture Notes here..." id="course-note"></textarea>
                    </div>
                  </div>
                  <div className="relative p-6 flex items-center py-2">
                    <label htmlFor="note-file" className='attach-container'>
                      <div>
                        <div className='text-center'>
                          <p className='modal-title'>Uploads Notes</p>
                          {noteFile ? (<p className='note-value'>{noteFile.name}</p>):(<p className='note-value'>Drag an drop a file or <b>browse file</b></p>)}
                        </div>
                      </div>
                    </label>
                    <input type="file" id='note-file' onChange={handleNoteFileChange} className='hidden' />
                  </div>
                  <div className="flex justify-between mt-3 p-6">
                    <button
                      onClick={closeNote}
                      className="cancel-upload"
                    >
                      Cancel
                    </button>
                    {noteFile ? (
                      <button
                        className="upload-input uploaded"
                      >
                        Upload Note
                      </button>
                    ):(
                      <button
                        disabled
                        className="upload-input not-uploaded-btn"
                      >
                        Upload Note
                      </button>
                    )}
                  </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const [curriculum, setCurriculum] = useState([
    {
      id: 1,
      name: "Module 01: Section name",
      lectures: [
        { id: 101, name: "Lecture name" },
        { id: 102, name: "Lecture name" },
      ]
    }
  ]);
  const [isModuleOpen, setModuleOpen] = useState(false);
  const [isLectureOpen, setLectureOpen] = useState(false);
  const [moduleName, setModuleName] = useState('');
  const [editModuleNameValue, setEditModuleNameValue] = useState('');
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editingLectureId, setEditingLectureId] = useState(null);
  const [isEditLectureOpen, setEditLectureOpen] = useState(false);
  const [lentureName, setLectureName] = useState('');
  const [editLectureName, setEditLectureName] = useState('');

  const handleAddSection = () => {
    setModuleOpen(true);
  };

  const handleSaveAndNext = () => {
    console.log('Saving curriculum and moving to next step...');
    // Logic to save data and navigate
  };

  const handlePrevious = () => {
    console.log('Navigating to previous page...');
    // Logic to navigate back
  };
  const editModuleName = (module_id:any)=>{
    setEditModuleSection(true);
    setEditingModuleId(module_id);
  }
  const updateModuleName = ()=>{
    // setEditModuleSection(false);
    if (!editModuleNameValue.trim() || !editingModuleId) {
      alert("Module name or ID is missing.");
      return;
    }

    setCurriculum(prevCurriculum => {
      return prevCurriculum.map(module => {
        if (module.id === editingModuleId) {
          return {
            ...module,
            name: editModuleNameValue.trim(),
          };
        }
        return module;
      });
    });
    clodeSectionUpdate();
  }
  const clodeSectionUpdate = ()=>{
    setEditModuleSection(false);
  }
  const addLecture = (module_id:any)=>{
    setLectureOpen(true);
  }
  const closeAddSection = ()=>{
    setLectureOpen(false);
  }
  const closeModule = ()=>{
    setModuleOpen(false);
  }
  const saveLectureName = (module_id:any)=>{
    if (!lentureName.trim() || !module_id) {
      alert("Lecture name or module ID is missing.");
      return;
    }

    const newLecture = {
  // Hydration-safe: generate ID on client only
  id: `lecture-${Math.random().toString(36).substr(2, 9)}`,
      name: lentureName.trim(),
    };

    setCurriculum((prevCurriculum:any) => {
      return prevCurriculum.map((module:any) => {
        if (module.id === module_id) {
          return {
            ...module,
            lectures: [...module.lectures, newLecture], // Add the new lecture
          };
        }
        return module;
      });
    });

    closeAddSection();
  }
  const saveModuleName = () => {
    if (!moduleName.trim()) {
      alert("Module name is required!");
      return;
    }

    const newModule = {
  // Hydration-safe: generate ID on client only
  id: `module-${Math.random().toString(36).substr(2, 9)}`,
      name: moduleName.trim(),
      lectures: [],
    };

    setCurriculum((prevCurriculum:any) => [...prevCurriculum, newModule]);
    closeModule();
  };
  const deleteModule = (moduleIdToDelete:any) => {
    setCurriculum(prevCurriculum => {
      // Filter out the module with the matching ID
      return prevCurriculum.filter(module => module.id !== moduleIdToDelete);
    });
  };
  const editLecture = (lecture_id:any, lectureName:any)=>{
    setEditLectureOpen(true);
    setEditingLectureId(lecture_id);
    setLectureName(lectureName);
  }
  const closeEditLecture = ()=>{
    setEditLectureOpen(false);
  }
  const updateLectureName = (module_id:any) => {
    if (!editLectureName.trim() || !editingLectureId) {
      alert("Lecture name is required!");
      return;
    }

    setCurriculum(prevCurriculum => {
      return prevCurriculum.map(module => {
        if (module.id === module_id) {
          return {
            ...module,
            lectures: module.lectures.map(lecture => {
              if (lecture.id === editingLectureId) {
                return {
                  ...lecture,
                  name: editLectureName.trim(),
                };
              }
              return lecture;
            }),
          };
        }
        return module;
      });
    });
    closeEditLecture();
  };
  
  return (
    <>
      <div className="w-full max-w-6xl mx-auto mb-4 antialiased">
        <div className="w-full max-w-5xl mx-auto bg-white pr-5">
          {/* Top Navigation Bar */}          
          <UploadCourseHeader/>
          
          {/* Page Title */}
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Course Curriculum</h1>
        
          {/* Curriculum List */}
          <div className="space-y-4">
            {curriculum.map((module:any) => (
              <div key={module.id} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                {/* Module Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ReorderHandle />
                    <span className="font-semibold text-gray-800">{module.name}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-500">
                    <button type='button' onClick={()=>addLecture(module.id)}><Icon path="M12 2v20M2 12h20" /></button>
                    <button type='button' onClick={()=>editModuleName(module.id)}><img src="/images/PencilLine.png" alt="" /></button>
                    <button type='button' onClick={()=>deleteModule(module.id)}><img src="/images/Trash.png" alt="" /></button>
                  </div>
                </div>
              
                {/* Lectures List */}
                <div className="mt-4 pl-8 border-l-2 border-gray-200 space-y-2">
                  {module.lectures.map((lecture:any) => (
                    <div key={lecture.id} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50">
                      <div className="flex items-center space-x-2">
                        <ReorderHandle />
                        <span className="text-gray-700">{lecture.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-gray-500">
                        <ContentsDropdown />
                        <button type='button' onClick={()=>editLecture(lecture.id, lecture.name)}><img src="/images/PencilLine.png" alt="" /></button>
                        <button><img src="/images/Trash.png" alt="" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Modal */}
                {isEditModuleSection && (
                  <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
                      <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                          <div className='flex'>
                            <p className='modal-title'>Edit Module Name</p>
                            <div className='ml-auto'>
                                <button type='button' className='curson-pointer' onClick={clodeSectionUpdate}><img src="/images/X.png" alt="" /></button>
                              </div>
                          </div>
                          <div className="relative flex items-center py-2">
                            <div className='w-full'>
                              <span className="advance-number mr-4 w-8">Name</span><br />
                              <input
                                type="text"
                                className="advance-placeholder"
                                placeholder='Write your section name here..'
                                value={editModuleNameValue} 
                                onChange={(e) => setEditModuleNameValue(e.target.value)}
                              />
                            </div>
                            <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                            </span>
                          </div>
                          <div className="flex justify-between mt-8">
                            <button
                              onClick={clodeSectionUpdate}
                              className="modal-cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={updateModuleName}
                              className="modal-save-btn"
                            >
                              Save
                            </button>
                          </div>
                      </div>
                  </div>
                )}
                {isLectureOpen && (
                  <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
                      <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                          <div className='flex'>
                            <p className='modal-title'>Add New Lecture</p>
                            <div className='ml-auto'>
                                <button type='button' className='curson-pointer' onClick={closeAddSection}><img src="/images/X.png" alt="" /></button>
                              </div>
                          </div>
                          <div className="relative flex items-center py-2">
                            <div className='w-full'>
                              <span className="advance-number mr-4 w-8">Lecture Name</span><br />
                              <input
                                type="text"
                                className="advance-placeholder"
                                placeholder='Write your lecture name here..'
                                onChange={(event:any)=>setLectureName(event.target.value)}
                              />
                            </div>
                            <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                            </span>
                          </div>
                          <div className="flex justify-between mt-8">
                            <button
                              onClick={closeAddSection}
                              className="modal-cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                            type='button'
                              onClick={()=>saveLectureName(module.id)}
                              className="modal-save-btn"
                            >
                              Save
                            </button>
                          </div>
                      </div>
                  </div>
                )}
                {isEditLectureOpen && (
                  <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
                      <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                          <div className='flex'>
                            <p className='modal-title'>Edit Lecture</p>
                            <div className='ml-auto'>
                                <button type='button' className='curson-pointer' onClick={closeEditLecture}><img src="/images/X.png" alt="" /></button>
                              </div>
                          </div>
                          <div className="relative flex items-center py-2">
                            <div className='w-full'>
                              <span className="advance-number mr-4 w-8">Lecture Name</span><br />
                              <input
                                type="text"
                                className="advance-placeholder"
                                placeholder='Write your lecture name here..'
                                onChange={(event:any)=>setEditLectureName(event.target.value)}
                              />
                            </div>
                            <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                            </span>
                          </div>
                          <div className="flex justify-between mt-8">
                            <button
                              onClick={closeEditLecture}
                              className="modal-cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                            type='button'
                              onClick={()=>updateLectureName(module.id)}
                              className="modal-save-btn"
                            >
                              Save
                            </button>
                          </div>
                      </div>
                  </div>
                )}
              </div>
            ))}
            {isModuleOpen && (
              <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                      <div className='flex'>
                        <p className='modal-title'>Add New Module</p>
                        <div className='ml-auto'>
                            <button type='button' className='curson-pointer' onClick={closeModule}><img src="/images/X.png" alt="" /></button>
                          </div>
                      </div>
                      <div className="relative flex items-center py-2">
                        <div className='w-full'>
                          <span className="advance-number mr-4 w-8">Module Name</span><br />
                          <input
                            type="text"
                            className="advance-placeholder"
                            placeholder='Write your module name here..'
                            onChange={(event:any)=>setModuleName(event.target.value)}
                          />
                        </div>
                        <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                        </span>
                      </div>
                      <div className="flex justify-between mt-8">
                        <button
                          onClick={closeModule}
                          className="modal-cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                        type='button'
                          onClick={()=>saveModuleName()}
                          className="modal-save-btn"
                        >
                          Save
                        </button>
                      </div>
                  </div>
              </div>
            )}
          </div>
        
          {/* Add Sections Button */}
          <div className="flex justify-center mt-8">
            <button
              onClick={handleAddSection}
              className="add-section-btn"
            >
              Add Sections
            </button>
          </div>
        
          {/* Bottom Action Buttons */}
          <div className="flex justify-between mt-8">
            <button
              onClick={handlePrevious}
              className="px-6 py-3 cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={handleSaveAndNext}
              className="save-btn"
            >
              Save & Next
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
