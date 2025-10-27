"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { authFetch } from '@/lib/auth-client';
import RoleGuard from '@/components/RoleGuard';

export default function ShowcaseExpertise() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [certFiles, setCertFiles] = useState<File[]>([]);
  const [expFiles, setExpFiles] = useState<File[]>([]);
  const [teachingExperience, setTeachingExperience] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle file selection for Certifications
  const handleCertChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setCertFiles(Array.from(e.target.files));
    }
  };

  // Handle file selection for Experience Proof
  const handleExpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setExpFiles(Array.from(e.target.files));
    }
  };

  const deleteCert = (index: number) => {
    setCertFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const deleteExp = (index: number) => {
    setExpFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const proceed = () => {
      router.push('/dashboard/tutor')
  }
  const skip = ()=>{
    router.push('/dashboard/tutor')
  }
  const finishUp = async ()=>{
    try {
      setSubmitting(true);
      setError(null);
      
      // Validate that at least one field is filled
      if (certFiles.length === 0 && expFiles.length === 0 && !teachingExperience.trim()) {
        setError('Please fill in at least one field before submitting');
        return;
      }

      // Upload files first
      const uploadedCertUrls: string[] = [];
      const uploadedExpUrls: string[] = [];
      
      const upload = async (f: File): Promise<string> => {
        const fd = new FormData();
        fd.append('video', f);
        try {
          const res = await fetch('/api/uploads/video', { method: 'POST', body: fd });
          if (res.ok) {
            const data = await res.json();
            return data.url || data.path || f.name; // Return URL or fallback to filename
          }
          return f.name; // Fallback to filename if upload fails
        } catch {
          return f.name; // Fallback to filename if upload fails
        }
      };

      // Upload certification files
      for (const f of certFiles) {
        const url = await upload(f);
        uploadedCertUrls.push(url);
      }

      // Upload experience proof files
      for (const f of expFiles) {
        const url = await upload(f);
        uploadedExpUrls.push(url);
      }

      // Prepare the data to send
      const qualificationsData = {
        teachingExperience: teachingExperience.trim() || "",
        certifications: uploadedCertUrls.length > 0 ? uploadedCertUrls : [],
        experienceProof: uploadedExpUrls.length > 0 ? uploadedExpUrls : [],
      };

      console.log('Sending qualifications data:', qualificationsData);

      // Save qualifications to database
      const res = await authFetch('/api/tutor/qualifications', {
        method: 'POST',
        body: JSON.stringify(qualificationsData)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to save qualifications');
      }

      // Only show modal after successful database save
      setIsOpen(true);
    } catch (e: any) {
      setError(e?.message || 'Failed to save qualifications');
    } finally { 
      setSubmitting(false); 
    }
  }
  return (
    <RoleGuard allowedRoles={['TUTOR']} fallbackPath="/signin">
      <div className="w-full max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
              {/* Column 1: Hidden on mobile, visible on md+ */}
              <div className="p-4 hidden md:block">
                <img src="/images/sign-up/image-2.png" className="auth-page-banner" alt="Gloxad signup banner" />
              </div>

              {/* Column 2 */}
              <div className="p-4 rounded">
                <div className="signup-form">
                  <h4 className="auth-page-title text-center mt-4">Showcase Your Expertise</h4>
                  <p className="auth-desc">Upload certifications or relevant experience proof to enhance your credibility. You can skip this step and complete it later from your dashboard.</p>
                  <form className="auth-form mt-4">
                    <div className="form-group mt-3">
                      <label className="form-label">Upload Certifications</label>
                      <label htmlFor="cert-upload" className="mt-3">
                          <div className="drop-box">
                              <div className="text-center">
                                  <img src="/images/upload.png" className="drop-box-icon" />
                                  <p className="drag-box-text text-grey mt-2">Drag and drop files or browse</p> 
                                  <p className="drag-box-text mt-2">Click or drag and drop your files to upload. Supported formats : PDF, DOC.</p>
                              </div>
                              <input type="file" id="cert-upload" onChange={handleCertChange} style={{display: 'none'}} />
                          </div>
                      </label>
                      {/* Display selected file names */}
                      {certFiles.length > 0 && (
                      <ul className="mt-2 text-sm text-gray-700">
                          {certFiles.map((file, index) => (
                          <li key={index} className="preview-item flex gap-4 items-center pl-2 pr-2 mt-2">
                              <img src="/images/preview.png" className="preview-icon" /> 
                              {file.name} 
                              <div className="ml-auto">
                                  <img src="/images/delete.png" onClick={()=>deleteCert(index)} className="preview-icon cursor-pointer" />
                              </div>
                          </li>
                          ))}
                      </ul>
                      )}
                    </div>
                    <div className="form-group mt-3">
                      <label className="form-label">Upload Teaching Experience Proof</label>
                      <label htmlFor="exp-proof" className="mt-3">
                          <div className="drop-box">
                              <div className="text-center">
                                  <img src="/images/upload.png" className="drop-box-icon" />
                                  <p className="drag-box-text text-grey mt-2">Drag and drop files or browse</p> 
                                  <p className="drag-box-text mt-2">Click or drag and drop your files to upload. Supported formats : PDF, DOC.</p>
                              </div>
                              <input type="file" id="exp-proof"  onChange={handleExpChange} style={{display: 'none'}} />
                          </div>
                      </label>
                      {/* Display selected file names */}
                      {expFiles.length > 0 && (
                      <ul className="mt-2 text-sm text-gray-700">
                          {expFiles.map((file, index) => (
                          <li key={index} className="preview-item flex gap-4 items-center pl-2 pr-2 mt-2">
                              <img src="/images/preview.png" className="preview-icon" /> 
                              {file.name} 
                              <div className="ml-auto">
                                  <img src="/images/delete.png" onClick={()=>deleteExp(index)} className="preview-icon cursor-pointer" />
                              </div>
                          </li>
                          ))}
                      </ul>
                      )}
                    </div>
                    <div className="form-group mt-3">
                      <label htmlFor="exp-brief" className="form-label">Brief About Your Teaching Experience</label>
                      <div className="mt-3">
                          <textarea 
                            className="exp-textarea" 
                            placeholder="Enter your message" 
                            id="exp-brief"
                            value={teachingExperience}
                            onChange={(e) => setTeachingExperience(e.target.value)}
                          ></textarea>
                      </div>
                    </div>
                    {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                    <div className="form-group mt-3">
                      <div className="grid grid-cols-2 gap-4 w-full">
                          <button
                              type="button"
                              className="w-full auth-action-btn-2 btn-text text-primary"
                              onClick={skip}
                          >
                              Skip for now
                          </button>

                          <button type="button"
                              className="w-full active-action-btn-2 btn-text text-white"
                              onClick={finishUp}
                          >
                              {submitting ? 'Submitting...' : 'Finish Sign-Up'}
                          </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>

          </div>
      </div>
      {/* Modal */}
      {isOpen && (
          <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                  <img src="/images/loader.png" className="loader-icon" />
                  <h2 className="text-lg text-center font-bold mb-4 mt-3">Your Qualifications Are Under Review!</h2>
                  <p className="text-gray-700 mb-4">
                      Thank you for providing your certifications and experience proof. Our team will review your submission shortly. Meanwhile, you can start exploring your dashboard.
                  </p>
                  <div className="mt-3">
                      <button type="button"
                          className="active-action-btn-2 btn-text text-white" style={{width: '100%'}}
                          onClick={proceed}
                      >
                          Proceed to dashboard
                      </button>
                  </div>
              </div>
          </div>
      )}
    </RoleGuard>
  );
}
