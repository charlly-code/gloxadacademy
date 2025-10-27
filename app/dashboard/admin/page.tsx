'use client'
import { useRouter } from "next/navigation";
import React from 'react';
import { authFetch } from '@/lib/auth-client';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from 'recharts';
import {
    DocumentDuplicateIcon,
    ArrowUpOnSquareStackIcon,
    CreditCardIcon,
    UserGroupIcon,
    CurrencyDollarIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline'; // Using different icons for demonstration

export default function Home() {
    const router = useRouter()

    type RegistrationRow = { id: string; name: string; email: string; phone: string; dob: string; gender: string; profession: string };
    const [userRegistrationData, setUserRegistrationData] = React.useState<RegistrationRow[]>([]);
    React.useEffect(() => { (async () => {
        try {
            const res = await authFetch('/api/users');
            const users = res.ok ? await res.json() : [];
            const rows: RegistrationRow[] = (users || []).map((u: any) => ({
                id: u.id,
                name: u.fullName || u.email,
                email: u.email,
                phone: u.phone || '-',
                dob: u.dob ? new Date(u.dob).toDateString() : '-',
                gender: u.gender || '-',
                profession: u.profession || '-',
            }));
            setUserRegistrationData(rows);
        } catch { setUserRegistrationData([]) }
    })() }, []);

    // Pagination state for user registrations
    const [currentPage, setCurrentPage] = React.useState(1);
    const rowsPerPage = 20;
    const totalRows = userRegistrationData.length;
    const totalPages = Math.ceil(totalRows / rowsPerPage);
    const paginatedData = userRegistrationData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

    interface ChartData {
        name: string;
        full_date: string;
        date: string;
        revenue: number;
    }

    // Revenue series: use admin stats if provided, otherwise empty
    const [data, setData] = React.useState<ChartData[]>([]);
    React.useEffect(() => {
        // If backend later provides a revenue time series, map it here
        if ((adminStats as any).revenueSeries) {
            setData((adminStats as any).revenueSeries);
        } else {
            setData([]);
        }
    }, [adminStats]);

    interface CustomTooltipProps {
        active?: boolean;
        payload?: any[];
        label?: string | number;
    }

    const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const value = payload[0].value;
            const date = data.find(item => item.full_date === label)?.date;
            const formattedValue = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
            }).format(value);

            return (
                <div className="bg-gray-900 text-white p-3 rounded-lg shadow-xl text-center border-2 border-gray-700">
                    <p className="text-lg font-bold">{formattedValue}</p>
                    <p className="text-xs text-gray-400">{date}</p>
                </div>
            );
        }
        return null;
    };

    const formatYAxisTick = (tick: number): string => {
        if (tick === 0) return '0';
        if (tick >= 1000000) return `${(tick / 1000000).toFixed(0)}m`;
        if (tick >= 1000) return `${(tick / 1000).toFixed(0)}k`;
        return String(tick);
    };

    // Dynamic reference line based on data
    const referenceXAxisTick = data.length > 0 ? data[Math.floor(data.length / 2)]?.full_date : null;

    // Data for Student Statistics donut chart
    const [studentStatsData, setStudentStatsData] = React.useState({
        total: 0,
        male: 0,
        female: 0,
    });

    const [userStatsData, setUserStatsData] = React.useState([
        { label: 'Active Students', value: 0, color: '#3b82f6' },
        { label: 'Active Tutors', value: 0, color: '#10b981' },
        { label: 'Passive Students', value: 0, color: '#6366f1' },
        { label: 'Passive Teachers', value: 0, color: '#f59e0b' },
    ]);

    const [topTutorsData, setTopTutorsData] = React.useState([
        { name: 'No tutors yet', courses: 0, image: '/images/tutor.png' },
    ]);

    const [adminStats, setAdminStats] = React.useState({
        totalStudents: 0,
        totalTutors: 0,
        totalCourses: 0,
        totalEnrollments: 0,
        totalRevenue: 0,
        completedCourses: 0
    });

    // Fetch admin statistics
    React.useEffect(() => {
        (async () => {
            try {
                const res = await authFetch('/api/admin/stats');
                if (res.ok) {
                    const stats = await res.json();
                    setAdminStats(stats);
                    setTopTutorsData(stats.topTutors);
                    
                    // Update student stats if backend provides gender split; else default totals
                    const totalStudents = stats.totalStudents;
                    const male = Number(stats.maleStudents || 0);
                    const female = Number(stats.femaleStudents || 0);
                    setStudentStatsData({
                        total: totalStudents,
                        male: male || Math.floor(totalStudents * 0.5),
                        female: female || Math.ceil(totalStudents * 0.5),
                    });

                    // Update user stats
                    setUserStatsData([
                        { label: 'Active Students', value: Number(stats.activeStudents || 0), color: '#3b82f6' },
                        { label: 'Active Tutors', value: Number(stats.activeTutors || 0), color: '#10b981' },
                        { label: 'Passive Students', value: Math.max(totalStudents - Number(stats.activeStudents || 0), 0), color: '#6366f1' },
                        { label: 'Passive Teachers', value: Math.max(Number(stats.totalTutors || 0) - Number(stats.activeTutors || 0), 0), color: '#f59e0b' },
                    ]);
                }
            } catch (error) {
                console.error('Error fetching admin stats:', error);
            }
        })();
    }, []);


    const browsecourses = () => {
        router.push('/dashboard/browse-courses');
    }

    // New components
    const StatCard = ({ title, value, icon: Icon, viewDetails, bgColor, contentWhite }: { title: string, value: number | string, icon: React.ElementType, viewDetails?: boolean, bgColor?: string, contentWhite?: boolean }) => (
        <div className={`${bgColor ? bgColor : 'bg-white'} p-4 rounded-lg shadow-sm flex items-center justify-between border border-gray-200`}>
            <div>
                <h3 className={`text-sm font-medium ${contentWhite ? 'text-white' : 'text-gray-500'}`}>{title}</h3>
                <p className={`mt-1 text-2xl font-semibold ${contentWhite ? 'text-white' : 'text-gray-900'}`}>{value}</p>
                {viewDetails && (
                    <p className={`mt-1 text-xs ${contentWhite ? 'text-white/80' : 'text-gray-400'}`}>View details →</p>
                )}
            </div>
            <div className={contentWhite ? 'text-white/80' : 'text-gray-400'}>
                <Icon className="h-6 w-6" />
            </div>
        </div>
    );

    const UserStatsBar = ({ label, value, color }: { label: string, value: number, color: string }) => (
        <div className="mb-4">
            <div className="flex justify-between items-center text-sm font-medium text-gray-700">
                <span>{label}</span>
                <span>{value}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div className="h-2 rounded-full" style={{ width: `${value * 10}%`, backgroundColor: color }}></div>
            </div>
        </div>
    );

    const TopTutorCard = ({ name, courses, image }: { name: string, courses: number, image: string }) => (
        <div className="flex items-center space-x-4 mb-4">
            <img src={image} alt={name} className="w-10 h-10 rounded-full object-cover" />
            <div>
                <p className="font-medium text-gray-900">{name}</p>
                <p className="text-sm text-gray-500">{courses} Courses</p>
            </div>
        </div>
    );

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 mb-6">
                <StatCard title={adminStats?.studentsCardTitle || "Total Number of Students"} value={adminStats.totalStudents} icon={UserGroupIcon} viewDetails={true} bgColor="!bg-[#3E92CC]" contentWhite />
                <StatCard title={adminStats?.tutorsCardTitle || "Total Number of Tutors"} value={adminStats.totalTutors} icon={DocumentDuplicateIcon} viewDetails={true} />
                <StatCard title={adminStats?.coursesCardTitle || "Total Number of Courses"} value={adminStats.totalCourses} icon={ArrowUpOnSquareStackIcon} viewDetails={true} />
                <StatCard title={adminStats?.enrollmentsCardTitle || "Total Number of Enrollments"} value={adminStats.totalEnrollments} icon={CreditCardIcon} viewDetails={true} />
                <StatCard title={adminStats?.revenueCardTitle || "Total Revenue"} value={`$${adminStats.totalRevenue.toLocaleString()}`} icon={CurrencyDollarIcon} viewDetails={true} />
                <StatCard title={adminStats?.completedCoursesCardTitle || "Number of Courses Completed"} value={adminStats.completedCourses} icon={CheckCircleIcon} viewDetails={true} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Revenue</h2>
                        <span className="text-sm text-gray-500">This Month ▼</span>
                    </div>
                    <div className="w-full h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={data}
                                margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                            >
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e0e0e0" />
                                <XAxis
                                    dataKey="full_date"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#a0a0a0', fontSize: 12 }}
                                    interval={6}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={formatYAxisTick}
                                    tick={{ fill: '#a0a0a0', fontSize: 12 }}
                                    domain={[0, 'auto']}
                                    type="number"
                                />
                                <Tooltip
                                    content={<CustomTooltip />}
                                    cursor={{ stroke: '#9ca3af', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    wrapperStyle={{ outline: 'none' }}
                                />
                                {referenceXAxisTick && (
                                    <ReferenceLine
                                        x={referenceXAxisTick}
                                        stroke="#4f46e5"
                                        strokeDasharray="4 4"
                                    />
                                )}
                                <Line
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#4f46e5"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex flex-col items-center justify-center">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">{adminStats?.studentStatisticsHeading || 'Student Statistics'}</h2>
                    <p className="text-sm text-gray-500 text-center mb-6">
                        Detailed statistics provide valuable insights into the number of pupils based on gender.
                    </p>
                    <div className="relative w-48 h-48 flex items-center justify-center">
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                            <circle
                                className="text-gray-200"
                                strokeWidth="8"
                                stroke="currentColor"
                                fill="transparent"
                                r="45"
                                cx="50"
                                cy="50"
                            />
                            <circle
                                className="text-blue-600"
                                strokeWidth="8"
                                stroke="currentColor"
                                strokeLinecap="round"
                                fill="transparent"
                                r="45"
                                cx="50"
                                cy="50"
                                style={{
                                    strokeDasharray: '282.7',
                                    strokeDashoffset: `${282.7 - (282.7 * (studentStatsData.male / studentStatsData.total))}`,
                                    transform: 'rotate(-90deg)',
                                    transformOrigin: '50% 50%',
                                }}
                            />
                        </svg>
                        <div className="absolute text-center">
                            <p className="text-4xl font-bold text-gray-900">{studentStatsData.total}</p>
                        </div>
                    </div>
                    <div className="flex justify-center mt-4 space-x-6 text-sm font-medium">
                        <div className="flex items-center">
                            <span className="h-2 w-2 rounded-full bg-blue-600 mr-2"></span>
                            <span>Male</span>
                        </div>
                        <div className="flex items-center">
                            <span className="h-2 w-2 rounded-full bg-gray-200 mr-2"></span>
                            <span>Female</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">{adminStats?.usersHeading || 'Users'}</h2>
                    {userStatsData.map(stat => (
                        <UserStatsBar key={stat.label} label={stat.label} value={stat.value} color={stat.color} />
                    ))}
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">{adminStats?.topTutorsHeading || 'Top Tutors'}</h2>
                    {topTutorsData.map(tutor => (
                        <TopTutorCard key={tutor.name} name={tutor.name} courses={tutor.courses} image={tutor.image} />
                    ))}
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">{adminStats?.userRegistrationsHeading || 'Data on user registrations'}</h2>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <span>{(currentPage - 1) * rowsPerPage + 1}-{Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}</span>
                        <div className="flex space-x-1">
                            <button
                                className="p-1 rounded-full border border-gray-300 disabled:opacity-50"
                                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                                aria-label="Previous page"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>
                            <button
                                className="p-1 rounded-full border border-gray-300 disabled:opacity-50"
                                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                                disabled={currentPage === totalPages}
                                aria-label="Next page"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone number</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code of Birth</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Profession</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {paginatedData.map((user, index) => (
                                <tr key={index + (currentPage - 1) * rowsPerPage}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.phone}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.dob}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.gender}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.profession}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
