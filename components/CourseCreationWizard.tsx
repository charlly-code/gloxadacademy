'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authFetch } from '@/lib/auth-client';

interface CourseData {
  // Basic Information
  title: string;
  subtitle: string;
  description: string;
  category: string;
  subCategory: string;
  language: string;
  level: string;
  durationHours: number;
  priceCents: number;
  currency: string;
  selfPaced?: boolean;
  startDate?: string;
  courseType?: 'FREE' | 'SCHOLARSHIP' | 'PAID' | 'TRIMESTER' | 'OTHER';
  
  // Media
  imageUrl: string;
  videoUrl: string;
  
  // Advanced Information
  skills: string[];
  requirements: string[];
  whatYouWillLearn: string[];
  targetAudience: string;
  
  // Curriculum
  modules: Array<{
    title: string;
    description: string;
    lessons: Array<{
      title: string;
      description: string;
      durationSecs: number;
      isPreview: boolean;
    }>;
  }>;
}

interface StepProps {
  data: CourseData;
  updateData: (updates: Partial<CourseData>) => void;
  onNext: () => void;
  onPrev: () => void;
  isFirst: boolean;
  isLast: boolean;
}

const StepIndicator = ({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) => {
  return (
    <div className="flex items-center justify-center mb-8">
      {Array.from({ length: totalSteps }, (_, i) => (
        <div key={i} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              i < currentStep
                ? 'bg-green-500 text-white'
                : i === currentStep
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            {i + 1}
          </div>
          {i < totalSteps - 1 && (
            <div
              className={`w-16 h-1 mx-2 ${
                i < currentStep ? 'bg-green-500' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

// Media Upload Step Component
const MediaUploadStep = ({ data, updateData, onNext, onPrev, isFirst, isLast }: StepProps) => {
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setError('Image file size must be less than 5MB');
      return;
    }

    try {
      setUploadingImage(true);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'image');

      const res = await fetch('/api/uploads/course-media', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to upload image');
      }

      const result = await res.json();
      updateData({ imageUrl: result.url });
    } catch (e: any) {
      setError(e?.message || 'Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file');
      return;
    }

    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      setError('Video file size must be less than 100MB');
      return;
    }

    try {
      setUploadingVideo(true);
      setError(null);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', 'video');

      const res = await fetch('/api/uploads/course-media', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to upload video');
      }

      const result = await res.json();
      updateData({ videoUrl: result.url });
    } catch (e: any) {
      setError(e?.message || 'Failed to upload video');
    } finally {
      setUploadingVideo(false);
    }
  };

  const removeImage = () => {
    updateData({ imageUrl: '' });
  };

  const removeVideo = () => {
    updateData({ videoUrl: '' });
  };

  const createCourse = async () => {
    // Validate required fields
    if (!data.title || !data.category || !data.level) {
      setError('Please fill in all required fields from the previous step');
      return;
    }

    try {
      setCreatingCourse(true);
      setError(null);
      
      const existingId = typeof window !== 'undefined' ? localStorage.getItem('ga_current_course_id') : null;
      const isEditing = Boolean(existingId);
      const endpoint = isEditing ? `/api/courses/${existingId}` : '/api/courses';
      const method = isEditing ? 'PATCH' : 'POST';
      const res = await authFetch(endpoint, {
        method,
        body: JSON.stringify({
          title: data.title,
          subtitle: data.subtitle,
          description: data.description,
          priceCents: data.priceCents,
          currency: data.currency,
          level: data.level,
          durationHours: data.durationHours,
          imageUrl: data.imageUrl,
          videoUrl: data.videoUrl,
          categoryId: data.category,
          selfPaced: data.selfPaced,
          startDate: data.startDate,
          courseType: data.courseType,
          modules: [],
          skills: data.skills,
        })
      });

      console.log('Course creation response status:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error('Course creation error:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(errorData?.error || 'Failed to create course');
      }

      const courseData = await res.json();
      console.log('Course saved successfully:', courseData);

      // Store course ID for next steps
      if (courseData?.id) {
        localStorage.setItem('ga_current_course_id', courseData.id);
        localStorage.setItem('ga_current_course_slug', courseData.slug || '');
      }
      
      onNext();
    } catch (e: any) {
      setError(e?.message || 'Error saving course');
    } finally {
      setCreatingCourse(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Media</h2>
        <p className="text-gray-600">Upload a thumbnail image and preview video for your course (optional)</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Image Upload */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">
          Course Thumbnail Image
        </label>
        
        {data.imageUrl ? (
          <div className="relative">
            <img 
              src={data.imageUrl} 
              alt="Course thumbnail" 
              className="w-full h-64 object-cover rounded-lg border"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="mt-4">
              <label htmlFor="image-upload" className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  {uploadingImage ? 'Uploading...' : 'Upload thumbnail image'}
                </span>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="sr-only"
                />
              </label>
              <p className="mt-1 text-xs text-gray-500">PNG, JPG, WebP up to 5MB</p>
            </div>
          </div>
        )}
      </div>

      {/* Video Upload */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-gray-700">
          Course Preview Video
        </label>
        
        {data.videoUrl ? (
          <div className="relative">
            <video 
              src={data.videoUrl} 
              controls
              className="w-full h-64 object-cover rounded-lg border"
            />
            <button
              type="button"
              onClick={removeVideo}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M15 10l4 4m0 0l4-4m-4 4v12m-4-4l4 4m0 0l4-4m-4 4V6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="mt-4">
              <label htmlFor="video-upload" className="cursor-pointer">
                <span className="mt-2 block text-sm font-medium text-gray-900">
                  {uploadingVideo ? 'Uploading...' : 'Upload preview video'}
                </span>
                <input
                  id="video-upload"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  disabled={uploadingVideo}
                  className="sr-only"
                />
              </label>
              <p className="mt-1 text-xs text-gray-500">MP4, WebM, OGG up to 100MB</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between pt-6">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={createCourse}
          disabled={creatingCourse}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {creatingCourse ? 'Creating Course...' : 'Next'}
        </button>
      </div>
    </div>
  );
};

const BasicInformationStep = ({ data, updateData, onNext, isFirst, isLast }: StepProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [levels, setLevels] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const courseTypes = ['FREE', 'SCHOLARSHIP', 'PAID', 'TRIMESTER', 'OTHER'];

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        setLoading(true);
        const [catRes, filtersRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/search/filters')
        ]);
        if (!ignore && catRes.ok) {
          const cats = await catRes.json();
          setCategories(Array.isArray(cats) ? cats : []);
        }
        if (!ignore && filtersRes.ok) {
          const filters = await filtersRes.json();
          setLevels(Array.isArray(filters?.levels) ? filters.levels.map((x: any) => x.name) : []);
          setLanguages(Array.isArray(filters?.languages) ? filters.languages.map((x: any) => x.name) : []);
        }
      } catch {}
      finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.title || !data.category || !data.level) {
      setError('Please fill in all required fields');
      return;
    }

    // Just validate and move to next step - course will be created in MediaUploadStep
    onNext();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Basic Information</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Course Title *
          </label>
          <input
            type="text"
            value={data.title}
            onChange={(e) => updateData({ title: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your course title"
            required
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Course Subtitle
          </label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => updateData({ subtitle: e.target.value })}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Brief description of your course"
          />
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Course Description *
          </label>
          <textarea
            value={data.description}
            onChange={(e) => updateData({ description: e.target.value })}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Detailed description of what students will learn"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Category *
            </label>
            <select
              value={data.category}
              onChange={(e) => updateData({ category: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Level *
            </label>
            <select
              value={data.level}
              onChange={(e) => updateData({ level: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Level</option>
              {levels.map((level) => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Duration (Hours)
            </label>
            <input
              type="number"
              value={data.durationHours}
              onChange={(e) => updateData({ durationHours: Number(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              min="0"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Price (Cents)
            </label>
            <input
              type="number"
              value={data.priceCents}
              onChange={(e) => updateData({ priceCents: Number(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              min="0"
            />
          </div>

          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Currency
            </label>
            <select
              value={data.currency}
              onChange={(e) => updateData({ currency: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="NGN">NGN</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Course Type
            </label>
            <select
              value={data.courseType || 'PAID'}
              onChange={(e) => updateData({ courseType: e.target.value as any })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {courseTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="mr-2"
              checked={!!data.selfPaced}
              onChange={(e) => updateData({ selfPaced: e.target.checked })}
            />
            Self-paced course
          </label>
          <div>
            <label className="block text-gray-700 text-sm font-semibold mb-2">
              Start Date (for cohort/trimester)
            </label>
            <input
              type="date"
              value={data.startDate || ''}
              onChange={(e) => updateData({ startDate: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating Course...' : 'Create Course & Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

const AdvancedInformationStep = ({ data, updateData, onNext, onPrev, isFirst, isLast }: StepProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      const courseId = localStorage.getItem('ga_current_course_id');
      if (!courseId) {
        throw new Error('Course ID not found');
      }

      // Update course with advanced information
      const res = await authFetch(`/api/courses/${courseId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          skills: data.skills,
          requirements: data.requirements,
          whatYouWillLearn: data.whatYouWillLearn,
          targetAudience: data.targetAudience,
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to update course');
      }

      onNext();
    } catch (e: any) {
      setError(e?.message || 'Error updating course');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    const newSkill = prompt('Enter a skill:');
    if (newSkill && newSkill.trim()) {
      updateData({ skills: [...data.skills, newSkill.trim()] });
    }
  };

  const removeSkill = (index: number) => {
    updateData({ skills: data.skills.filter((_, i) => i !== index) });
  };

  const addRequirement = () => {
    const newReq = prompt('Enter a requirement:');
    if (newReq && newReq.trim()) {
      updateData({ requirements: [...data.requirements, newReq.trim()] });
    }
  };

  const removeRequirement = (index: number) => {
    updateData({ requirements: data.requirements.filter((_, i) => i !== index) });
  };

  const addLearningOutcome = () => {
    const newOutcome = prompt('Enter what students will learn:');
    if (newOutcome && newOutcome.trim()) {
      updateData({ whatYouWillLearn: [...data.whatYouWillLearn, newOutcome.trim()] });
    }
  };

  const removeLearningOutcome = (index: number) => {
    updateData({ whatYouWillLearn: data.whatYouWillLearn.filter((_, i) => i !== index) });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Advanced Information</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Skills Students Will Learn
          </label>
          <div className="space-y-2">
            {data.skills.map((skill, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => removeSkill(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addSkill}
              className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500"
            >
              + Add Skill
            </button>
          </div>
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Course Requirements
          </label>
          <div className="space-y-2">
            {data.requirements.map((req, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span>{req}</span>
                <button
                  type="button"
                  onClick={() => removeRequirement(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addRequirement}
              className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500"
            >
              + Add Requirement
            </button>
          </div>
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            What Students Will Learn
          </label>
          <div className="space-y-2">
            {data.whatYouWillLearn.map((outcome, index) => (
              <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <span>{outcome}</span>
                <button
                  type="button"
                  onClick={() => removeLearningOutcome(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addLearningOutcome}
              className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500"
            >
              + Add Learning Outcome
            </button>
          </div>
        </div>

        <div>
          <label className="block text-gray-700 text-sm font-semibold mb-2">
            Target Audience
          </label>
          <textarea
            value={data.targetAudience}
            onChange={(e) => updateData({ targetAudience: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Who is this course for?"
          />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex justify-between">
          <button
            type="button"
            onClick={onPrev}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save & Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

const CurriculumStep = ({ data, updateData, onNext, onPrev, isFirst, isLast }: StepProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      const courseId = localStorage.getItem('ga_current_course_id');
      if (!courseId) {
        throw new Error('Course ID not found');
      }

      // Update course with curriculum
      const res = await authFetch(`/api/courses/${courseId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          modules: data.modules,
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to update course curriculum');
      }

      onNext();
    } catch (e: any) {
      setError(e?.message || 'Error updating curriculum');
    } finally {
      setLoading(false);
    }
  };

  const addModule = () => {
    const title = prompt('Module title:');
    if (title && title.trim()) {
      updateData({
        modules: [
          ...data.modules,
          {
            title: title.trim(),
            description: '',
            lessons: []
          }
        ]
      });
    }
  };

  const updateModule = (index: number, field: string, value: string) => {
    const updatedModules = [...data.modules];
    updatedModules[index] = { ...updatedModules[index], [field]: value };
    updateData({ modules: updatedModules });
  };

  const removeModule = (index: number) => {
    updateData({ modules: data.modules.filter((_, i) => i !== index) });
  };

  const addLesson = (moduleIndex: number) => {
    const title = prompt('Lesson title:');
    if (title && title.trim()) {
      const updatedModules = [...data.modules];
      updatedModules[moduleIndex].lessons.push({
        title: title.trim(),
        description: '',
        durationSecs: 0,
        isPreview: false
      });
      updateData({ modules: updatedModules });
    }
  };

  const updateLesson = (moduleIndex: number, lessonIndex: number, field: string, value: any) => {
    const updatedModules = [...data.modules];
    updatedModules[moduleIndex].lessons[lessonIndex] = {
      ...updatedModules[moduleIndex].lessons[lessonIndex],
      [field]: value
    };
    updateData({ modules: updatedModules });
  };

  const removeLesson = (moduleIndex: number, lessonIndex: number) => {
    const updatedModules = [...data.modules];
    updatedModules[moduleIndex].lessons = updatedModules[moduleIndex].lessons.filter((_, i) => i !== lessonIndex);
    updateData({ modules: updatedModules });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Course Curriculum</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {data.modules.map((module, moduleIndex) => (
          <div key={moduleIndex} className="border border-gray-200 rounded-lg p-6">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">Module {moduleIndex + 1}</h3>
              <button
                type="button"
                onClick={() => removeModule(moduleIndex)}
                className="text-red-600 hover:text-red-800"
              >
                Remove Module
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Module Title
                </label>
                <input
                  type="text"
                  value={module.title}
                  onChange={(e) => updateModule(moduleIndex, 'title', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2">
                  Module Description
                </label>
                <textarea
                  value={module.description}
                  onChange={(e) => updateModule(moduleIndex, 'description', e.target.value)}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-gray-700 text-sm font-semibold">
                    Lessons
                  </label>
                  <button
                    type="button"
                    onClick={() => addLesson(moduleIndex)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    + Add Lesson
                  </button>
                </div>

                {module.lessons.map((lesson, lessonIndex) => (
                  <div key={lessonIndex} className="bg-gray-50 p-4 rounded-lg mb-2">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium">Lesson {lessonIndex + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeLesson(moduleIndex, lessonIndex)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="text"
                        value={lesson.title}
                        onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'title', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Lesson title"
                      />
                      <textarea
                        value={lesson.description}
                        onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Lesson description"
                      />
                      <div className="flex items-center space-x-4">
                        <input
                          type="number"
                          value={lesson.durationSecs}
                          onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'durationSecs', Number(e.target.value))}
                          className="w-24 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Duration (secs)"
                        />
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={lesson.isPreview}
                            onChange={(e) => updateLesson(moduleIndex, lessonIndex, 'isPreview', e.target.checked)}
                            className="mr-2"
                          />
                          Preview lesson
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addModule}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500"
        >
          + Add Module
        </button>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex justify-between">
          <button
            type="button"
            onClick={onPrev}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
          >
            Previous
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save & Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};

const PublishStep = ({ data, updateData, onNext, onPrev, isFirst, isLast }: StepProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handlePublish = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const courseId = localStorage.getItem('ga_current_course_id');
      if (!courseId) {
        throw new Error('Course ID not found');
      }

      // Publish the course
      const res = await authFetch(`/api/courses/${courseId}/publish`, {
        method: 'POST',
        body: JSON.stringify({
          published: true
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error || 'Failed to publish course');
      }

      setSuccess(true);
      
      // Redirect to course details after 2 seconds
      setTimeout(() => {
        router.push(`/dashboard/tutor/course-details/${courseId}`);
      }, 2000);

    } catch (e: any) {
      setError(e?.message || 'Error publishing course');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-4xl mx-auto text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Published Successfully!</h2>
          <p className="text-gray-600">Your course is now live and available to students.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Publish Your Course</h2>
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">Ready to Publish?</h3>
        <p className="text-blue-700">
          Your course will be made available to students once you publish it. 
          You can always edit it later from your course dashboard.
        </p>
      </div>

      <div className="space-y-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Course Summary</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <p><strong>Title:</strong> {data.title}</p>
          <p><strong>Category:</strong> {data.category}</p>
          <p><strong>Level:</strong> {data.level}</p>
          <p><strong>Duration:</strong> {data.durationHours} hours</p>
          <p><strong>Price:</strong> {data.currency} {(data.priceCents / 100).toFixed(2)}</p>
          <p><strong>Modules:</strong> {data.modules.length}</p>
          <p><strong>Total Lessons:</strong> {data.modules.reduce((acc, module) => acc + module.lessons.length, 0)}</p>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
        >
          Previous
        </button>
        <button
          onClick={handlePublish}
          disabled={loading}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? 'Publishing...' : 'Publish Course'}
        </button>
      </div>
    </div>
  );
};

export default function CourseCreationWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [courseData, setCourseData] = useState<CourseData>({
    title: '',
    subtitle: '',
    description: '',
    category: '',
    subCategory: '',
    language: 'English',
    level: '',
    durationHours: 0,
    priceCents: 0,
    currency: 'NGN',
    selfPaced: true,
    startDate: '',
    courseType: 'PAID',
    imageUrl: '',
    videoUrl: '',
    skills: [],
    requirements: [],
    whatYouWillLearn: [],
    targetAudience: '',
    modules: []
  });

  // Load edit payload if present
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('ga_edit_course_payload') : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        setCourseData(prev => ({ ...prev, ...parsed }));
      }
    } catch {}
  }, []);

  const steps = [
    { component: BasicInformationStep, title: 'Basic Information' },
    { component: MediaUploadStep, title: 'Course Media' },
    { component: AdvancedInformationStep, title: 'Advanced Information' },
    { component: CurriculumStep, title: 'Curriculum' },
    { component: PublishStep, title: 'Publish' }
  ];

  const updateData = (updates: Partial<CourseData>) => {
    setCourseData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Create Your Course</h1>
          <p className="text-gray-600">Follow these steps to create and publish your course</p>
        </div>

        <StepIndicator currentStep={currentStep} totalSteps={steps.length} />

        <div className="bg-white rounded-lg shadow-sm p-8">
          {/* Prefill sample for demo */}
          {currentStep === 0 && (
            <div className="mb-4 flex justify-end">
              <button
                type="button"
                className="px-3 py-2 bg-gray-100 border rounded text-sm"
                onClick={() => updateData({
                  title: 'Intro to Web Development',
                  subtitle: 'Build and deploy your first website',
                  description: 'Learn HTML, CSS, and JavaScript fundamentals to build responsive websites.',
                  level: 'Beginner',
                  durationHours: 20,
                  priceCents: 0,
                  currency: 'NGN',
                  courseType: 'FREE'
                })}
              >
                Fill Sample Data
              </button>
            </div>
          )}
          <CurrentStepComponent
            data={courseData}
            updateData={updateData}
            onNext={nextStep}
            onPrev={prevStep}
            isFirst={currentStep === 0}
            isLast={currentStep === steps.length - 1}
          />
        </div>
      </div>
    </div>
  );
}
