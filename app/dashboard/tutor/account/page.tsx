"use client";
import { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth-client';

// Inline SVG components to replace react-icons and avoid compilation issues.
const Eye = (props:any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M2.08 15.01A11.93 11.93 0 0 1 12 5c5 0 9.27 3.33 11.93 8" />
    <path d="M16 16.14A11.93 11.93 0 0 1 12 19.5c-5 0-9.27-3.33-11.93-8" />
  </svg>
);

const EyeOff = (props:any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-4.78 0-8.5-3.3-11.93-8 2.87-3.8 6.5-6 10.93-6a10.07 10.07 0 0 1 5.94 2.06M15 14a3 3 0 1 1-6-6M1 1l22 22" />
  </svg>
);

const CheckSquare = (props:any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 11l3 3l6 -6" />
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
  </svg>
);

const Square = (props:any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
  </svg>
);

const Image = (props:any) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

// Main App component
export default function App() {
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [fullName, setFullName] = useState<string>("");
  const [password, setPassword] = useState<any>({
    current: '',
    new: '',
    confirm: '',
  });

  const [showPassword, setShowPassword] = useState<any>({
    current: false,
    new: false,
    confirm: false,
  });

  const [notifications, setNotifications] = useState<any>({
    buyMyCourse: false,
    likedMyCourse: false,
    connectedOnLecture: false,
    downloadedMyLecture: false,
    repliedOnMyComment: false,
    followedMyProfile: false,
    downloadedMyLectureProfile: false,
  });


  // Handle profile image upload and preview
  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Load current user
  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch('/api/users/me');
        if (!res.ok) return;
        const me = await res.json();
        setFullName(me?.fullName || '');
      } catch {}
    })();
  }, []);

  // Save handlers
  const handleSave = async (section:any) => {
    if (section === 'account-settings') {
      try {
        const res = await authFetch('/api/users', { method: 'PATCH', body: JSON.stringify({ fullName }) });
        if (!res.ok) throw new Error('Failed to save');
        // Optional: toast/alert
      } catch (e) {
        // Optional: error toast
      }
    }
  };

  const handlePasswordChange = (e:any) => {
    const { name, value } = e.target;
    setPassword((prev:any) => ({ ...prev, [name]: value }));
  };

  const togglePasswordVisibility = (field:any) => {
    setShowPassword((prev:any) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleNotificationChange = (key:any) => {
    setNotifications((prev:any) => ({ ...prev, [key]: !prev[key] }));
  };
  
  // Account Settings section component
  const AccountSettings = () => (
    <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Account Settings</h2>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label htmlFor="fullName" className="text-xs text-gray-500 mb-1">Full name</label>
              <input 
                type="text" 
                id="fullName" 
                  className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                placeholder="Full name" 
                value={fullName}
                onChange={(e)=>setFullName(e.target.value)}
              />
            </div>
            <div className="flex flex-col mt-4 sm:mt-0">
              <label htmlFor="lastName" className="text-xs text-gray-500 mb-1 invisible">Last name</label>
              <input 
                type="text" 
                id="lastName" 
                  className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                placeholder="Last name" 
              />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="username" className="text-xs text-gray-500 mb-1">Username</label>
            <input 
              type="text" 
              id="username" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
              placeholder="Enter your username" 
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="phone" className="text-xs text-gray-500 mb-1">Phone Number</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">+1</span>
              <input 
                type="tel" 
                id="phone" 
                  className="p-3 pl-8 border border-[#bab8ff] rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                placeholder="Your phone number..." 
              />
            </div>
          </div>
          <div className="flex flex-col">
            <label htmlFor="title" className="text-xs text-gray-500 mb-1 flex justify-between">
              Title <span className="text-gray-400">0/50</span>
            </label>
            <input 
              type="text" 
              id="title" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
              placeholder="Your title, profession or short biography" 
            />
          </div>
          <div className="flex flex-col">
            <label htmlFor="biography" className="text-xs text-gray-500 mb-1">Biography</label>
            <textarea 
              id="biography" 
                className="p-3 border border-[#bab8ff] rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
              placeholder="Your title, profession or short biography" 
            ></textarea>
          </div>
        </div>
        
        {/* Profile Picture and Description */}
        <div className="md:col-span-1 flex flex-col items-center">
          <div className="relative w-40 h-40 bg-gray-200 rounded-xl mb-4 overflow-hidden flex items-center justify-center">
            <img
              src={profileImage || "https://placehold.co/160x160/2563EB/ffffff?text=User"}
              alt="Profile"
              className="w-full h-full object-cover"
            />
            <label htmlFor="profile-upload" className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-white/80 text-xs rounded cursor-pointer border border-[#bab8ff] shadow">
              Upload
              <input
                id="profile-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleProfileImageChange}
              />
            </label>
            <div className="absolute top-2 right-2 p-1 rounded-full bg-white/50 cursor-pointer">
              <Image className="text-gray-800" size={16} />
            </div>
          </div>
          <p className="text-xs text-gray-500 text-center">
            Your image must be less than 150kb in size.
          </p>
        </div>
      </div>
      <button 
        onClick={() => handleSave('account-settings')} 
  className="px-6 py-3 bg-[#030069] text-white rounded-lg font-semibold hover:bg-[#23238c] transition-colors"
      >
        Save Changes
      </button>
    </div>
  );
  
  // Social Profile section component
  const SocialProfile = () => (
    <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Social Profile</h2>
      <p className="text-sm text-gray-500">
        Personal website or portfolio URL
      </p>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        <div className="flex flex-col">
          <label htmlFor="facebook" className="text-xs text-gray-500 mb-1">Facebook</label>
          <input 
            type="text" 
            id="facebook" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="@your.name" 
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="instagram" className="text-xs text-gray-500 mb-1">Instagram</label>
          <input 
            type="text" 
            id="instagram" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="@your.name" 
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="linkedin" className="text-xs text-gray-500 mb-1">LinkedIn</label>
          <input 
            type="text" 
            id="linkedin" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="@your.name" 
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="twitter" className="text-xs text-gray-500 mb-1">Twitter</label>
          <input 
            type="text" 
            id="twitter" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="@your.name" 
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="pinterest" className="text-xs text-gray-500 mb-1">Pinterest</label>
          <input 
            type="text" 
            id="pinterest" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="Phone number" 
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="youtube" className="text-xs text-gray-500 mb-1">Youtube</label>
          <input 
            type="text" 
            id="youtube" 
                className="p-3 border border-[#bab8ff] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
            placeholder="@your.name" 
          />
        </div>
      </div>
      <button 
        onClick={() => handleSave('social-profile')} 
        className="px-6 py-3 bg-[#030069] text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
      >
        Save Changes
      </button>
    </div>
  );

  // Notifications section component
  const Notifications = () => (
    <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Notifications</h2>
      <div className="space-y-3">
        {Object.entries(notifications).map(([key, value]) => (
          <div 
            key={key} 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => handleNotificationChange(key)}
          >
            {value ? <CheckSquare className="text-blue-600" /> : <Square className="text-gray-400" />}
            <span className="text-sm text-gray-700">
              {key === 'buyMyCourse' && 'I want to know who buy my course'}
              {key === 'likedMyCourse' && 'I want to know who liked a course on my lecture'}
              {key === 'connectedOnLecture' && 'I want to know who connected on my lecture'}
              {key === 'downloadedMyLecture' && 'I want to know who download my lecture notes'}
              {key === 'repliedOnMyComment' && 'I want to know who replied on my comment'}
              {key === 'followedMyProfile' && 'I want to know how many people followed my profile'}
              {key === 'downloadedMyLectureProfile' && 'I want to know who downloaded my lecture on my profile'}
            </span>
          </div>
        ))}
      </div>
      <button 
        onClick={() => handleSave('notifications')} 
        className="px-6 py-3 bg-[#030069] text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
      >
        Save Changes
      </button>
    </div>
  );

  // Change Password section component
  const ChangePassword = () => (
    <div className="bg-white p-6 rounded-xl shadow-md space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Change password</h2>
      <div className="space-y-4">
        {['current', 'new', 'confirm'].map(field => (
          <div className="flex flex-col" key={field}>
            <label htmlFor={field} className="text-xs text-gray-500 mb-1">
              {field === 'current' ? 'Current Password' : field === 'new' ? 'New Password' : 'Confirm Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword[field] ? 'text' : 'password'}
                id={field}
                name={field}
                value={password[field]}
                onChange={handlePasswordChange}
                className="p-3 border rounded-lg w-full pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              <span
                onClick={() => togglePasswordVisibility(field)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
              >
                {showPassword[field] ? <Eye /> : <EyeOff />}
              </span>
            </div>
          </div>
        ))}
      </div>
      <button 
        onClick={() => handleSave('change-password')} 
        className="px-6 py-3 bg-[#030069] text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
      >
        Save Changes
      </button>
    </div>
  );
  
  // Main page layout
  return (
    <div className="min-h-screen bg-gray-100 p-8 flex justify-center items-center font-sans">
      <div className="w-full max-w-4xl space-y-6">
        {/* Account Settings & Social Profile block */}
        <div className="grid lg:grid-cols-1 gap-6">
          <div className="lg:col-span-1">
            <AccountSettings />
          </div>
          <div className="lg:col-span-1">
            <SocialProfile />
          </div>
        </div>

        {/* Notifications & Change Password block */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="md:col-span-1">
            <Notifications />
          </div>
          <div className="md:col-span-1">
            <ChangePassword />
          </div>
        </div>
      </div>
    </div>
  );
}
