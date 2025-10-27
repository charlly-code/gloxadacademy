"use client";
import React, { useEffect, useState } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { useParams } from 'next/navigation';
import { authFetch } from '@/lib/auth-client';

type Tutor = { id: string; user: { id: string; fullName: string; email: string }; courses: Array<{ id: string; title: string; priceCents: number; currency: string }>; };
const formatPrice = (priceCents:number, currency:string)=>{
  const amount = (priceCents || 0)/100; return currency === 'NGN' ? `₦${amount}` : `$${amount}`
}


// Main App component that renders the entire dashboard
export default function App() {
  const [message, setMessage] = useState('');
  const params = useParams();
  const unique_id = (params?.unique_id as string) || '';
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [loading, setLoading] = useState(false);
  const [cashFlowData, setCashFlowData] = useState<any[]>([]);
  
  useEffect(() => { (async ()=>{
    setLoading(true);
    try {
      const res = await authFetch('/api/tutors');
      const list: Tutor[] = res.ok ? await res.json() : [] as any;
      const found = (list || []).find((t)=> t.user?.id === unique_id || t.id === unique_id) || null;
      setTutor(found);
      
      // Load tutor's earnings data for cash flow chart
      const earningsRes = await authFetch(`/api/tutor/earnings?tutorId=${unique_id}`);
      const earnings = earningsRes.ok ? await earningsRes.json() : [];
      
      // Transform earnings data into cash flow format
      const flowData = earnings.map((e: any, index: number) => ({
        week: `Week ${index + 1}`,
        month: new Date(e.createdAt).toLocaleDateString('en-US', { month: 'short' }),
        income: e.amountCents / 100,
        withdraw: 0 // Would need withdrawal data
      }));
      setCashFlowData(flowData.length > 0 ? flowData : [
        { week: 'Week 1', month: 'Oct', income: 0, withdraw: 0 },
        { week: 'Week 2', month: 'Oct', income: 0, withdraw: 0 },
        { week: 'Week 3', month: 'Oct', income: 0, withdraw: 0 },
        { week: 'Week 4', month: 'Oct', income: 0, withdraw: 0 },
        { week: 'Week 5', month: 'Oct', income: 0, withdraw: 0 },
      ]);
    } catch { setTutor(null) }
    finally { setLoading(false) }
  })() }, [unique_id]);
  const maxChartValue = 5000;

  return (
    <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8 font-sans">
      <div className="container mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: User Information */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">User Information</h2>
              <div className="flex items-center space-x-4 mb-6">
                <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200">
                  <img src="https://placehold.co/64x64/E5E7EB/6B7280?text=Profile" alt="Profile" className="w-full h-full object-cover" />
                  {/* Small green dot for online status */}
                  <span className="absolute bottom-1 right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Name: <span className="text-gray-900 font-semibold">{tutor?.user?.fullName || (loading ? 'Loading...' : (fallbackData?.unknownText || 'Unknown'))}</span></p>
                  <p className="text-sm text-gray-500">Email: <span className="text-gray-900 font-semibold">{tutor?.user?.email || (loading ? 'Loading...' : (fallbackData?.unknownText || 'Unknown'))}</span></p>
                </div>
              </div>

              {/* User details list */}
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Date of Birth:</span>
                  <span className="text-gray-900">July 20th</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Gender:</span>
                  <span className="text-gray-900">Female</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Country:</span>
                  <span className="text-gray-900">Nigeria</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Account Number:</span>
                  <span className="text-gray-900">31610430606</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Bank:</span>
                  <span className="text-gray-900">First Bank</span>
                </div>
              </div>

              {/* Bank connection status */}
              <div className="mt-6 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span role="img" aria-label="bank" className="text-xl">💳</span>
                  <span className="text-gray-900 font-semibold">****7334</span>
                </div>
                <span className="text-green-600 font-semibold text-sm">Connected</span>
              </div>
            </div>
          </div>

          {/* Right Column: Dashboard content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Biography Section */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Biography</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                Omowumi Silearon is an experienced digital tutor with a passion for making programming
                and web skills simple to learn and assimilate. Her innovative approach, with clear
                development roadmaps, provides students with a structured learning path. Omowumi is
                dedicated to empowering students to reach their full potential and provides
                personalized support to help them gain confidence and apply their skills to real-world
                situations.
              </p>
            </div>

            {/* Cash Flow Stat Section (Bar Chart) */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-2">Cash Flow stat</h2>
              <div className="flex items-center space-x-4 text-sm font-medium mb-4">
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                  <span>Income</span>
                </div>
                <div className="flex items-center">
                  <span className="w-2 h-2 bg-red-500 rounded-full mr-1"></span>
                  <span>Withdraw</span>
                </div>
              </div>

              <div className="relative h-64 w-full">
                {/* Y-axis labels and grid lines */}
                <div className="absolute inset-y-0 left-0 w-8 flex flex-col justify-between text-xs text-gray-500 py-2">
                  <span>#5k</span>
                  <span>#4k</span>
                  <span>#3k</span>
                  <span>#2k</span>
                  <span>#1k</span>
                  <span>#0</span>
                </div>
                <div className="absolute inset-y-0 left-8 right-0 flex flex-col justify-between py-2">
                  <div className="border-b border-gray-200"></div>
                  <div className="border-b border-gray-200"></div>
                  <div className="border-b border-gray-200"></div>
                  <div className="border-b border-gray-200"></div>
                  <div className="border-b border-gray-200"></div>
                  <div className="border-b border-gray-200"></div>
                </div>

                {/* Chart bars */}
                <div className="absolute inset-y-0 left-8 right-0 flex items-end justify-around pb-2">
                  {cashFlowData.map((data, index) => (
                    <div key={index} className="flex flex-col items-center h-full">
                      <div className="flex items-end h-full">
                        {/* Income Bar */}
                        <div
                          className="w-4 rounded-t-sm bg-green-500"
                          style={{ height: `${(data.income / maxChartValue) * 100}%` }}
                        ></div>
                        {/* Withdraw Bar */}
                        <div
                          className="w-4 rounded-t-sm ml-1 bg-red-500"
                          style={{ height: `${(data.withdraw / maxChartValue) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-500 mt-2 text-center w-full">
                        {data.week}
                        <br />
                        {data.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
        {/* Courses Sections - uploaded and sold */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Courses Uploaded */}
            <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Courses uploaded</h2>
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 rounded-lg">
                <tr>
                    <th scope="col" className="px-6 py-3">Courses</th>
                    <th scope="col" className="px-6 py-3">Tutors</th>
                    <th scope="col" className="px-6 py-3">Price</th>
                </tr>
                </thead>
                <tbody>
                {(tutor?.courses || []).map((course) => (
                    <tr key={course.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{course.title}</td>
                    <td className="px-6 py-4 flex items-center space-x-2">
                        <img
                        src={"https://placehold.co/32x32/d1d5db/ffffff"}
                        alt={tutor?.user?.fullName || 'Tutor'}
                        className="w-8 h-8 rounded-full"
                        />
                        <span>{tutor?.user?.fullName || 'Tutor'}</span>
                    </td>
                    <td className="px-6 py-4">{formatPrice(course.priceCents, course.currency)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>

            {/* Courses Sold */}
            <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Courses sold</h2>
            <table className="w-full text-sm text-left text-gray-500">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 rounded-lg">
                <tr>
                    <th scope="col" className="px-6 py-3">Courses</th>
                    <th scope="col" className="px-6 py-3">Price</th>
                    <th scope="col" className="px-6 py-3">Qty</th>
                </tr>
                </thead>
                <tbody>
                {(tutor?.courses || []).map((course) => (
                    <tr key={course.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{course.title}</td>
                    <td className="px-6 py-4">{formatPrice(course.priceCents, course.currency)}</td>
                    <td className="px-6 py-4">—</td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        </div>

        {/* Bottom Row: Monthly Income & Notifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 mt-5 gap-6">
            {/* Monthly Income Section */}
            <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0 md:space-x-6">
            <h2 className="text-xl font-bold text-gray-800 md:hidden">Monthly Income</h2>
            <div className="relative w-36 h-36">
                {/* Donut chart SVG */}
                <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                    className="text-blue-200"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.8"
                />
                <path
                    className="text-blue-500"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.8"
                    strokeDasharray="75, 100"
                />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <span className="text-2xl font-bold text-gray-800">$100</span>
                    <p className="text-sm text-gray-500">Total</p>
                </div>
                </div>
            </div>
            {/* Legend for donut chart */}
            <div className="flex flex-col space-y-2 text-sm">
                <div className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                <span className="text-gray-900">Courses Sold</span>
                </div>
                <div className="flex items-center">
                <span className="w-3 h-3 bg-blue-200 rounded-full mr-2"></span>
                <span className="text-gray-900">Courses not sold</span>
                </div>
            </div>
            </div>

            {/* Notifications Section */}
            <div className="bg-white rounded-2xl shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Notifications</h2>
                <a href="#" className="text-sm text-blue-600 font-medium">View All</a>
            </div>
            <div className="space-y-4 text-sm">
                <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-semibold text-gray-900">New Course Uploaded</h4>
                    <p className="text-gray-500">This is to notify you on a new course.</p>
                    <a href="#" className="text-blue-600 font-medium">Here</a>
                </div>
                <span className="text-gray-400 text-xs mt-1">9:20 PM</span>
                </div>
                <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-semibold text-gray-900">Request to withdraw fund</h4>
                    <p className="text-gray-500">This is to notify you that you can withdraw fund.</p>
                    <a href="#" className="text-blue-600 font-medium">Here</a>
                </div>
                <span className="text-gray-400 text-xs mt-1">9:20 PM</span>
                </div>
                <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-semibold text-gray-900">New Course</h4>
                    <p className="text-gray-500">This is to notify you that you will be attending.</p>
                    <a href="#" className="text-blue-600 font-medium">Here</a>
                </div>
                <span className="text-gray-400 text-xs mt-1">9:20 PM</span>
                </div>
                <div className="flex justify-between items-start">
                <div>
                    <h4 className="font-semibold text-gray-900">New course</h4>
                    <p className="text-gray-500">This is to notify you that you will be attending.</p>
                    <a href="#" className="text-blue-600 font-medium">Here</a>
                </div>
                <span className="text-gray-400 text-xs mt-1">9:20 PM</span>
                </div>
            </div>
            </div>
        </div>

        {/* Message and Notification Section */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-lg font-bold mb-4">Send Message or notification to all Tutors</h2>
          <div className="border border-gray-300 rounded-md overflow-hidden">
            <Editor
              apiKey='kys9ym58e6clb5mqyo12frgzeymi75ytzzk5d07ad6d49xzm'
              init={{
                height: 200,
                menubar: false,
                plugins: [
                  'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview', 'anchor',
                  'insertdatetime', 'media', 'table', 'paste', 'help', 'wordcount'
                ],
                toolbar:
                  'undo redo | formatselect | bold italic backcolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat | help',
              }}
              onEditorChange={(content) => setMessage(content)}
              value={message}
            />
          </div>
          <div className="flex justify-center mt-5">
            <button
              type="button"
              className="bg-[#030069] w-[50%] rounded-[24px] text-white font-semibold py-2 px-6 rounded shadow"
              onClick={() => alert('Message sent!')}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}