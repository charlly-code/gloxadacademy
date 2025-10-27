"use client"

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authFetch } from "@/lib/auth-client";

export default function SearchResultPage() {
  const router = useRouter();
  const [settingIsToggled, setSettingsToggle] = useState(false);
  const cardRef:any = useRef(null);
  const videoRef:any = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPauseIcon, setShowPauseIcon] = useState(false);
  const [showPauseIcon2, setShowPauseIcon2] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [showQualityOptions, setShowQualityOptions] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState("540p");
  const [showSpeedOptions, setShowSpeedOptions] = useState(false);
  const [selectedSpeed, setSelectedSpeed] = useState(1);
  const [showSubtitlesOptions, setShowSubtitlesOptions] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [videoTab, setVideoTab] = useState("Transcript");
  const [videoSrc, setVideoSrc] = useState<string>("/videos/video-540p.mp4");
  const [modulesData, setModulesData] = useState<any[]>([]);
  const [flatLessons, setFlatLessons] = useState<any[]>([]);
  const [currentLessonIndex, setCurrentLessonIndex] = useState<number>(-1);
  const [resumeOfferSec, setResumeOfferSec] = useState<number | null>(null);
  const [resumePillSec, setResumePillSec] = useState<number | null>(null);

  const params = useParams();
  const user_id:any = params.user_id;
  const [userId, setUserId] = useState<number | null>(null);
  useEffect(() => {
    if (user_id) {
      // Ensure id is a string before parsing
      setUserId(parseInt(user_id.toString(), 10));
    }
  }, [user_id]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setSettingsToggle(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Load modules and lessons for last course and try to restore last progress
    const slug = typeof window !== 'undefined' ? localStorage.getItem('ga_last_course_slug') : null;
    const courseId = typeof window !== 'undefined' ? localStorage.getItem('ga_last_course_id') : null;
    if (!slug) return;
    (async () => {
      try {
        const res = await fetch(`/api/courses/${slug}/lessons`);
        if (!res.ok) return;
        const modules:any[] = await res.json();
        setModulesData(modules || []);
        const lessons = (modules || []).flatMap((m:any) => (m.lessons || []).map((l:any) => ({ ...l, moduleTitle: m.title })));
        setFlatLessons(lessons);
        // restore from local storage snapshot
        let snap:any = null;
        try { snap = courseId ? JSON.parse(localStorage.getItem(`ga_last_progress_${courseId}`) || 'null') : null } catch {}
        if (snap?.lessonId) {
          const idx = lessons.findIndex((l:any) => l.id === snap.lessonId && !!l.videoUrl);
          if (idx >= 0) {
            setCurrentLessonIndex(idx);
            if (lessons[idx]?.videoUrl) setVideoSrc(lessons[idx].videoUrl);
            const seekTo = Math.max(0, Number(snap.position) || 0);
            // Offer resume if > 5s; else auto-start
            if (seekTo > 5) {
              setResumeOfferSec(seekTo);
            } else {
              const applySeek = () => { try { if (videoRef.current) videoRef.current.currentTime = seekTo } catch {} }
              setTimeout(applySeek, 300);
            }
            return;
          }
        }
        // fallback to first lesson with video
        const firstIndex = lessons.findIndex((l:any) => !!l.videoUrl);
        if (firstIndex >= 0) {
          setCurrentLessonIndex(firstIndex);
          if (lessons[firstIndex]?.videoUrl) setVideoSrc(lessons[firstIndex].videoUrl);
        }
      } catch {}
    })();
  }, []);


  const formatTime = (time:any) => {
    const minutes = Math.floor(time / 60)
      .toString()
      .padStart(2, "0");
    const seconds = Math.floor(time % 60)
      .toString()
      .padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  const handleRewind = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(videoRef.current.currentTime - 10, 0); 
    // ✅ Go back 10 seconds, never below 0
  };

  const handleFastForward = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(
      videoRef.current.currentTime + 10,
      videoRef.current.duration
    );
    // ✅ Go forward 10 seconds, never beyond video duration
  };


  // Update current time as video plays
  useEffect(() => {
    if (!videoRef.current) return;

    const videoElement = videoRef.current; // ✅ store it here

    const updateTime = () => setCurrentTime(videoElement.currentTime);
    const updateDuration = () => setDuration(videoElement.duration);

    videoElement.addEventListener("timeupdate", updateTime);
    videoElement.addEventListener("loadedmetadata", updateDuration);

    return () => {
      // ✅ use the stored reference, not videoRef.current
      videoElement.removeEventListener("timeupdate", updateTime);
      videoElement.removeEventListener("loadedmetadata", updateDuration);
    };
  }, []);

  useEffect(() => {
    // periodically persist playhead
    const courseId = typeof window !== 'undefined' ? localStorage.getItem('ga_last_course_id') : null;
    if (!courseId) return;
    const interval = setInterval(async () => {
      try {
        if (!videoRef.current || currentLessonIndex < 0 || currentLessonIndex >= flatLessons.length) return;
        const pos = Math.floor(videoRef.current.currentTime || 0);
        await authFetch('/api/progress', { method: 'POST', body: JSON.stringify({ courseId, currentLessonId: flatLessons[currentLessonIndex]?.id, currentPositionSec: pos }) });
        try { localStorage.setItem(`ga_last_progress_${courseId}`, JSON.stringify({ lessonId: flatLessons[currentLessonIndex]?.id, position: pos })) } catch {}
      } catch {}
    }, 15000);
    return () => clearInterval(interval);
  }, [flatLessons, currentLessonIndex]);

  useEffect(() => {
    if ((showQualityOptions || showSpeedOptions) && videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  }, [showQualityOptions, showSpeedOptions]);

  const toggleSettings = ()=>{
    setSettingsToggle(!settingIsToggled);
  }
  const handlePlayPause = () => {
    if (!videoRef.current) return;

    if (cardRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
      setShowPauseIcon(true);
      setShowPauseIcon2(true);

      return
    }

    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      setShowPauseIcon(false); // hide pause icon when paused
      setShowPauseIcon2(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
      setShowPauseIcon(true);
      setShowPauseIcon2(true);

      // Hide pause icon after 5 seconds of playing
      setTimeout(() => {
        setShowPauseIcon(false);
      }, 1000);
    }
  };
  const handleMuteToggle = () => {
    if (!videoRef.current) return;

    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSpeedToggle = () => {
    if (!videoRef.current) return;

    let newRate;
    if (playbackRate === 1) {
      newRate = 1.5;
    } else if (playbackRate === 1.5) {
      newRate = 2;
    } else {
      newRate = 1; // reset back to normal
    }

    videoRef.current.playbackRate = newRate;
    setPlaybackRate(newRate);
  };
  const handleAutoplayToggle = () => {
    setIsAutoplay((prev) => !prev);
  };
  const handleFullScreen = () => {
    const videoElement = videoRef.current;
    if (!document.fullscreenElement) {
      videoElement?.requestFullscreen(); // Enter fullscreen
    } else {
      document.exitFullscreen(); // Exit fullscreen
    }
  };

  const displayQualityOptions = () => {
    setShowQualityOptions(true);
    videoRef.current.pause();
    setIsPlaying(false);
    setShowPauseIcon(false); // hide pause icon when paused
    setShowPauseIcon2(false);
  };
  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];
  const handleSpeedChange = (speed:any) => {
    setSelectedSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };
  const displaySpeedOptions = ()=>{
    setShowSpeedOptions(true);
  }

  const backToMainSettings = () => {
    setShowQualityOptions(false);
    setShowSpeedOptions(false);
  };

  const qualityOptions = [
    { label: "720p", src: "/videos/video-720p.mp4" },
    { label: "540p", src: "/videos/video-540p.mp4" },
    { label: "360p", src: "/videos/video-360p.mp4" },
    { label: "240p", src: "/videos/video-240p.mp4" },
  ];

  const handleQualityChange = (quality:any) => {
    setSelectedQuality(quality.label);
    if (videoRef.current) {
      const currentTime = videoRef.current.currentTime;
      const isPlaying = !videoRef.current.paused;
      setVideoSrc(quality.src);
      videoRef.current.currentTime = currentTime; // resume from same time
      if (isPlaying) videoRef.current.play();
    }
  };

  const displaySubtitlesOptions = ()=>{
    setShowSubtitlesOptions(true);
  }
  const handleLanguage = (language:any)=>{
    setSelectedLanguage(language);
  }
  const switchVideoTab = (tab:any)=>{
    setVideoTab(tab);
  }
  const goNextStep = ()=>{
    router.push('/dashboard/resume-course/next/'+1);
  }
  const selectLesson = async (idx:number)=>{
    if (idx < 0 || idx >= flatLessons.length) return;
    setCurrentLessonIndex(idx);
    const lesson = flatLessons[idx];
    if (lesson?.videoUrl) setVideoSrc(lesson.videoUrl);
    if (videoRef.current) { videoRef.current.currentTime = 0; }
    // persist progress
    try {
      const courseId = typeof window !== 'undefined' ? localStorage.getItem('ga_last_course_id') : null;
      if (courseId) {
        await authFetch('/api/progress', { method: 'POST', body: JSON.stringify({ courseId, currentLessonId: lesson.id, currentPositionSec: 0 }) });
      }
    } catch {}
  }
  const goPrevLesson = ()=> selectLesson(currentLessonIndex - 1);
  const goNextLesson = ()=> selectLesson(currentLessonIndex + 1);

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
              {modulesData.map((m:any, mIdx:number)=> (
                <div key={m.id || mIdx} className="mt-4">
                  <p className="module-title">{m.title}</p>
                  {(m.lessons || []).map((l:any, lIdx:number)=>{
                    const idx = flatLessons.findIndex((fl:any)=>fl.id === l.id);
                    const isActive = idx === currentLessonIndex;
                    return (
                      <div key={l.id || lIdx} className="flex mt-2 cursor-pointer" onClick={()=>selectLesson(idx)}>
                        <img src={isActive ? "/images/completed.png" : "/images/play.png"} className="" />
                        <p className={`video-durations ${isActive ? 'font-semibold' : ''}`}>{l.title || 'Lesson'}</p>
              </div>
                    )
                  })}
              </div>
              ))}
            </div>
          </div>
          <div className="hidden md:block md:w-1/12 flex justify-center"><div className="separator"></div></div>
          <div className="w-full md:w-7/12">
            <div className="flex">
              <span className="text-limit breadcrumb-text">{flatLessons[currentLessonIndex]?.title || 'Course Lesson'}</span>&nbsp;&nbsp;
              <span className="breadcrumb-text">{flatLessons[currentLessonIndex]?.moduleTitle || 'Module'}</span>&nbsp;&nbsp;
              <img src="/images/arrow-right.png" className="video-nav-icon" />&nbsp;&nbsp;
              <span className="breadcrumb-text">{flatLessons[currentLessonIndex]?.description || 'Lesson Content'}</span>
              <div className="ml-auto gap-4 flex items-center">
                <div className="flex items-center cursor-pointer" onClick={goPrevLesson}>
                  <img src="/images/arrow-left.png" className="video-nav-icon" />
                  &nbsp;&nbsp;
                  <span className="video-nav-btn">Previous </span>
                </div>
                <div className="flex items-center cursor-pointer" onClick={goNextLesson}>
                  <span className="video-nav-btn">Next </span>
                  &nbsp;&nbsp;
                  <img src="/images/arrow-right.png" className="video-nav-icon" />
                </div>
              </div>
            </div>
            <div className="mt-4 relative">
              {resumeOfferSec != null && (
                <div className="resume-banner animate-slide-in-right" style={{
                  position: 'relative',
                  zIndex: 2,
                  marginBottom: '10px',
                  display: 'flex', alignItems: 'center', gap: '10px',
                  background: 'rgba(0,0,0,0.39)',
                  borderTopLeftRadius: '12px', borderTopRightRadius: '12px',
                  padding: '10px 16px'
                }}>
                  <span className="course-video-duration text-white">Resume from {formatTime(resumeOfferSec)}</span>
                  <div className="ml-auto flex gap-2">
                    <button type="button" className="dash-btn" onClick={()=>{
                      try { if (videoRef.current) videoRef.current.currentTime = resumeOfferSec || 0 } catch {}
                      setResumeOfferSec(null);
                    }}>Resume</button>
                    <button type="button" className="watch-btn" onClick={()=>{
                      setResumeOfferSec(null);
                      setResumePillSec(resumeOfferSec);
                    }}>Start over</button>
                  </div>
                </div>
              )}
              <video ref={videoRef} autoPlay={isAutoplay} src={videoSrc} className="course-video"></video>
              {resumePillSec != null && (
                <div style={{ position: 'absolute', top: '10px', right: '10px', zIndex: 2 }}>
                  <button type="button" className="dash-btn" onClick={()=>{
                    try { if (videoRef.current) videoRef.current.currentTime = resumePillSec || 0 } catch {}
                    setResumePillSec(null);
                  }}>Resume {formatTime(resumePillSec)}</button>
                </div>
              )}
              <div className="video-controls" 
                onClick={(e) => {
                  handlePlayPause();
                }}
              >
                {!settingIsToggled && (
                  <>
                    <div className="pause-play flex justify-center items-center course-video-container">
                      {!isPlaying ? (
                        <img
                          src="/images/play-btn.png"
                          onClick={handlePlayPause}
                          className="pause-play-img absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer w-16"
                          alt="Play"
                        />
                      ) : (
                        showPauseIcon && (
                          <img
                            src="/images/pause-btn.png"
                            onClick={handlePlayPause}
                            className="pause-play-img absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer w-16"
                            alt="Pause"
                          />
                        )
                      )}
                      
                    </div>
                  </>
                )}
                {settingIsToggled && (
                  <div className="pause-play flex justify-end items-center course-video-container" 
                   onClick={(event) => {
                    handlePlayPause(); // optional if you want to toggle play/pause
                  }}>
                    <div className="video-settings-card" ref={cardRef}>
                      {/* ✅ MAIN SETTINGS VIEW */}
                      {!showQualityOptions && !showSpeedOptions && !showSubtitlesOptions && (
                        <div>
                          {/* Autoplay */}
                          <div className="flex items-center">
                            <div
                              className="flex items-center cursor-pointer"
                              onClick={handleAutoplayToggle}
                            >
                              <img src="/images/play-sm.png" alt="" />
                              &nbsp;
                              <span className="settings-lable">
                                Autoplay {isAutoplay ? "On" : "Off"}
                              </span>
                            </div>
                            <div className="ml-auto">
                              <img
                                src={
                                  isAutoplay
                                    ? "/images/play-enabled.png"
                                    : "/images/play-disabled.png"
                                }
                                alt=""
                              />
                            </div>
                          </div>

                          {/* Quality */}
                          <div
                            className="flex items-center mt-3 cursor-pointer"
                            onClick={displayQualityOptions}
                          >
                            <div className="flex items-center">
                              <img src="/images/video-quality.png" alt="" />
                              &nbsp;
                              <span className="settings-lable">Quality</span>
                            </div>
                            <div className="ml-auto">
                              <img src="/images/arrow-right.png" alt="" />
                            </div>
                          </div>

                          {/* Playback Speed */}
                          <div
                            className="flex items-center mt-3 cursor-pointer"
                            onClick={displaySpeedOptions}
                          >
                            <div className="flex items-center">
                              <img src="/images/play-back.svg" alt="" />
                              &nbsp;
                              <span className="settings-lable">Playback Speed</span>
                            </div>
                            <div className="ml-auto">
                              <img src="/images/arrow-right.png" alt="" />
                            </div>
                          </div>

                          {/* Subtitles */}
                          <div className="flex items-center mt-3 cursor-pointer" onClick={displaySubtitlesOptions}>
                            <div className="flex items-center">
                              <img src="/images/subtitle.png" alt="" />
                              &nbsp;
                              <span className="settings-lable">Subtitles</span>
                            </div>
                            <div className="ml-auto">
                              <img src="/images/arrow-right.png" alt="" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ✅ QUALITY OPTIONS VIEW */}
                      {showQualityOptions && (
                        <div>
                          {/* Back Button */}
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={backToMainSettings}
                          >
                            <img src="/images/arrow-left.png" alt="" />
                            &nbsp;
                            <span className="settings-lable">Quality</span>
                          </div>

                          {/* Quality Options */}
                          {qualityOptions.map((q) => (
                            <div
                              key={q.label}
                              className="flex items-center mt-3 cursor-pointer"
                              onClick={() => handleQualityChange(q)}
                            >
                              <div className="selected-box">
                                {selectedQuality === q.label && (
                                  <img src="/images/selected.png" alt="selected" />
                                )}
                              </div>
                              <span className="settings-lable ml-2">{q.label}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ✅ SPEED OPTIONS VIEW */}
                      {showSpeedOptions && (
                        <div>
                          {/* Back Button */}
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={backToMainSettings}
                          >
                            <img src="/images/arrow-left.png" alt="" />
                            &nbsp;
                            <span className="settings-lable">Playback Speed</span>
                          </div>

                          {/* Speed Options */}
                          {speedOptions.map((speed) => (
                            <div
                              key={speed}
                              className="flex items-center mt-3 cursor-pointer"
                              onClick={() => handleSpeedChange(speed)}
                            >
                              <div className="selected-box">
                                {selectedSpeed === speed && (
                                  <img src="/images/selected.png" alt="selected" />
                                )}
                              </div>
                              <span className="settings-lable ml-2">{speed}x</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {showSubtitlesOptions && (
                        <div>
                          {/* Back Button */}
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={backToMainSettings}
                          >
                            <img src="/images/arrow-left.png" alt="" />
                            &nbsp;
                            <span className="settings-lable">Subtitles</span>
                          </div>

                          <div
                              className="flex items-center mt-3 cursor-pointer"
                              onClick={() => handleLanguage('English')}
                            >
                              <div className="selected-box">
                                {selectedLanguage === "English" && (
                                  <img src="/images/selected.png" alt="selected" />
                                )}
                              </div>
                              <span className="settings-lable ml-2">English</span>
                          </div>
                          <div
                              className="flex items-center mt-3 cursor-pointer"
                              onClick={() => handleLanguage('Francais')}
                            >
                              <div className="selected-box">
                                {selectedLanguage === "Francais" && (
                                  <img src="/images/selected.png" alt="selected" />
                                )}
                              </div>
                              <span className="settings-lable ml-2">Francais</span>
                          </div>
                          <div
                              className="flex items-center mt-3 cursor-pointer"
                              onClick={() => handleLanguage('Espanol')}
                            >
                              <div className="selected-box">
                                {selectedLanguage === "Espanol" && (
                                  <img src="/images/selected.png" alt="selected" />
                                )}
                              </div>
                              <span className="settings-lable ml-2">Espanol</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="course-video-footer flex items-center" style={{zIndex: '999'}}>
                  {!isPlaying ? (
                    <img  onClick={handlePlayPause} src="/images/video-play.png" className="control-icon" />
                  ) : (
                    showPauseIcon2 && (
                      <img  onClick={handlePlayPause} src="/images/video-pause.png" className="control-icon" />
                    )
                  )}
                  &nbsp;&nbsp;
                  {!isMuted ? (
                    <img
                      src="/images/video-sound.png" // sound (unmuted) icon
                      className="control-icon cursor-pointer"
                      onClick={handleMuteToggle}
                      alt="Mute"
                    />
                  ) : (
                    <img
                      src="/images/video-muted.png" // muted icon
                      className="control-icon cursor-pointer"
                      onClick={handleMuteToggle}
                      alt="Unmute"
                    />
                  )}
                  &nbsp;&nbsp;&nbsp;
                  <img src="/images/video-prev.png" onClick={handleRewind} className="control-icon" />
                  &nbsp;&nbsp;
                  <span className="course-video-duration text-white">{formatTime(currentTime)} / {formatTime(duration)}</span>
                  &nbsp;&nbsp;
                  <img src="/images/video-next.png" onClick={handleFastForward} className="control-icon" />
                  &nbsp;&nbsp;&nbsp;
                  <div className="ml-auto flex justify-end">
                    <span className="course-video-duration cursor-pointer text-white" onClick={handleSpeedToggle}>{playbackRate}X</span>
                    &nbsp;&nbsp;
                    <img src="/images/video-setting.png" onClick={toggleSettings} className="control-icon" />
                    &nbsp;&nbsp;
                    <img src="/images/video-full.png" onClick={handleFullScreen} className="control-icon"/>
                  </div>
                </div>
            </div>
            <div className="mt-3">
              <p className="course-intro-title">{flatLessons[currentLessonIndex]?.title || 'Course Lesson'}</p>
              <div className="video-tabs">
                  <div className="video-tab-buttons">
                    <button type="button" className={`video-tab ${videoTab === 'Transcript' ? 'active-video-tab' : ''}`} onClick={()=>switchVideoTab('Transcript')}>Transcript</button>
                    <button type="button" className={`video-tab ${videoTab === 'Notes' ? 'active-video-tab' : ''}`} onClick={()=>switchVideoTab('Notes')}>Notes</button>
                  </div>
                  <div className="video-tab-contents mt-4">
                    {videoTab == "Transcript" && (
                      <div className="video-transcript">
                        <div className="notes">
                          {flatLessons[currentLessonIndex]?.description || 'No transcript available for this lesson.'}
                        </div>
                      </div>
                    )}
                    {videoTab == "Notes" && (
                      <div className="video-notes">
                        <div className="notes">
                          {flatLessons[currentLessonIndex]?.notes || 'No notes available for this lesson.'}
                        </div>
                      </div>
                    )}
                  </div>
              </div>
            </div>
          </div>
        </div>
    </div>

    </> 
    
  );
}
