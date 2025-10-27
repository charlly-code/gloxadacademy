"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Editor } from '@tinymce/tinymce-react';
import { authFetch } from '@/lib/auth-client';
const ChevronLeftIcon = () => (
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
    className="lucide lucide-chevron-left"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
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
    className="lucide lucide-chevron-right"
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="lucide lucide-trash"
  >
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </svg>
);

// Rich text editor icons (simplified)
const BoldIcon = () => (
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
    <path d="M14 12a4 4 0 0 0 0-8H6v8h8z" />
    <path d="M15 20a4 4 0 0 0 0-8H6v8h9z" />
  </svg>
);

const ItalicIcon = () => (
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
);

const UnderlineIcon = () => (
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
    <path d="M6 3v7a6 6 0 0 0 6 6h0a6 6 0 0 0 6-6V3" />
    <line x1="4" x2="20" y1="21" y2="21" />
  </svg>
);

const PaletteIcon = () => (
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
    className="lucide lucide-palette"
  >
    <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
    <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
    <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
    <path d="M2 12.55a8 8 0 1 1 9.95 9.95V12H2z" />
  </svg>
);



const ListIcon = () => (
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
);

const ListOrderedIcon = () => (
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
    className="lucide lucide-list-ordered"
  >
    <line x1="10" x2="21" y1="6" y2="6" />
    <line x1="10" x2="21" y1="12" y2="12" />
    <line x1="10" x2="21" y1="18" y2="18" />
    <path d="M4 6h1v4" />
    <path d="M4 10h2" />
    <path d="M4 14h1v6" />
    <path d="M4 18h2" />
  </svg>
);


import { useState } from 'react';
import { AlignLeftIcon, AlignCenterIcon, AlignRightIcon } from 'lucide-react';
type StudentRow = {
  id: string;
  unique_id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  location: string;
  avatar: string;
};

// Dynamic data loaded from API

// The main App component
const App = () => {
  // Pagination state for tutors table
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [recentCourses, setRecentCourses] = useState<any[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const totalPages = Math.max(1, Math.ceil(totalRows / rowsPerPage));
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('STUDENT');

  const [message, setMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    email: '',
    phone: '',
    dob: '',
    location: '',
    password: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const maxChartValue = 5000;

  // Load students and recent courses
  const loadStudents = async (page: number) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('pageSize', String(rowsPerPage));
      if (query) params.set('q', query);
      if (roleFilter) params.set('role', roleFilter);
      const usersRes = await authFetch(`/api/users?${params.toString()}`);
      const usersData = usersRes.ok ? await usersRes.json() : { items: [], total: 0 } as any;
      const rows: StudentRow[] = (usersData.items || []).map((u: any) => ({
        id: u.id,
        unique_id: u.id,
        name: u.fullName || u.email,
        email: u.email,
        phone: u.phone || '-',
        dob: u.dob ? new Date(u.dob).toDateString() : '-',
        location: u.location || '-',
        avatar: (() => { try { const prefs = u?.preferencesJson ? (typeof u.preferencesJson === 'string' ? JSON.parse(u.preferencesJson) : u.preferencesJson) : null; if (prefs?.avatar) return prefs.avatar } catch {} return `https://placehold.co/40x40/f3f4f6/000000?text=${(u.fullName || u.email || 'U').substring(0,1).toUpperCase()}` })(),
      }));
      setStudents(rows);
      setTotalRows(usersData.total || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const coursesRes = await authFetch('/api/courses');
        const coursesData = coursesRes.ok ? await coursesRes.json() : [];
        setRecentCourses(coursesData.slice(0, 5));
      } catch {
        setRecentCourses([]);
      }
    })();
  }, []);

  useEffect(() => { loadStudents(currentPage) }, [currentPage]);

  // Router for navigation
  const router = useRouter();

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(newStudent)
      });
      if (res.ok) {
        // Refresh students list
        const res = await authFetch('/api/users');
        const data = res.ok ? await res.json() : [];
        const rows: StudentRow[] = (data || []).map((u: any) => ({
          id: u.id,
          unique_id: u.id,
          name: u.fullName || u.email,
          email: u.email,
          phone: u.phone || '-',
          dob: u.dob ? new Date(u.dob).toDateString() : '-',
          location: u.location || '-',
          avatar: (() => { try { const prefs = u?.preferencesJson ? (typeof u.preferencesJson === 'string' ? JSON.parse(u.preferencesJson) : u.preferencesJson) : null; if (prefs?.avatar) return prefs.avatar } catch {} return `https://placehold.co/40x40/f3f4f6/000000?text=${(u.fullName || u.email || 'U').substring(0,1).toUpperCase()}` })(),
        }));
        setStudents(rows);
        setNewStudent({ fullName: '', email: '', phone: '', dob: '', location: '', password: '' });
        setShowAddForm(false);
        alert('Student added successfully!');
      } else {
        alert('Error adding student');
      }
    } catch (error) {
      alert('Error adding student');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    // Main container with a light gray background and padding
    <div className="min-h-screen bg-gray-100 p-6 font-sans antialiased text-gray-800">
      <style>{`
        body {
          font-family: 'Inter', sans-serif;
        }
      `}</style>

      <div className="max-w-6xl mx-auto">
        {/* Add Student Form */}
        {showAddForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-lg font-bold mb-4">Add New Student</h2>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <input
                    type="text"
                    value={newStudent.fullName}
                    onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    type="email"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <input
                    type="tel"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                  <input
                    type="date"
                    value={newStudent.dob}
                    onChange={(e) => setNewStudent({ ...newStudent, dob: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <input
                    type="text"
                    value={newStudent.location}
                    onChange={(e) => setNewStudent({ ...newStudent, location: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    type="password"
                    value={newStudent.password}
                    onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Students Table Section */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Students List</h2>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              {showAddForm ? 'Cancel' : 'Add Student'}
            </button>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-2 text-sm font-medium text-gray-500">
            <div className="flex items-center gap-2">
              <input value={query} onChange={(e)=> setQuery(e.target.value)} placeholder="Search name or email" className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
              <select value={roleFilter} onChange={(e)=> setRoleFilter(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
                <option value="">All Roles</option>
                <option value="STUDENT">Students</option>
                <option value="TUTOR">Tutors</option>
                <option value="ADMIN">Admins</option>
              </select>
              <button onClick={()=> { setCurrentPage(1); loadStudents(1) }} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" disabled={loading}>Filter</button>
            </div>
            <span>{(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}</span>
            <div className="flex space-x-1">
              <button
                className="p-1 rounded-full hover:bg-gray-200 disabled:opacity-50"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <ChevronLeftIcon />
              </button>
              <button
                className="p-1 rounded-full hover:bg-gray-200 disabled:opacity-50"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <ChevronRightIcon />
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-full divide-y divide-gray-200 table-auto">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone number</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date of birth</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((tutor) => (
                  <tr key={tutor.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full" src={tutor.avatar} alt="" onError={(e:any) => e.target.src = 'https://placehold.co/40x40/cccccc/000000?text=T'} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{tutor.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tutor.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tutor.phone}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tutor.dob}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{tutor.location}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        <button
                          className="px-3 py-1 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-md"
                          onClick={() => router.push(`/dashboard/admin/students/${tutor.unique_id}`)}
                        >
                          View more
                        </button>
                        <button className="text-gray-400 hover:text-red-500">
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Courses Sold Table */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-lg font-bold mb-4">Recent Courses bought</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courses</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Students</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentCourses.map((course, index) => (
                  <tr key={course.id || index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.title}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full" src={`https://placehold.co/40x40/f3f4f6/000000?text=${(course.instructor?.user?.fullName || 'T').substring(0,1).toUpperCase()}`} alt="" onError={(e:any) => e.target.src = 'https://placehold.co/40x40/cccccc/000000?text=T'} />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{course.instructor?.user?.fullName || 'Instructor'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {course.currency === 'NGN' ? `₦${(course.priceCents / 100).toLocaleString()}` : `$${(course.priceCents / 100).toFixed(2)}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.enrollments?.length || 0}</td>
                  </tr>
                ))}
                {recentCourses.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">No recent courses found</td>
                  </tr>
                )}
              </tbody>
            </table>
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
                  'advlist autolink lists link image charmap preview anchor',
                  'insertdatetime media table paste help wordcount'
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
};

export default App;
