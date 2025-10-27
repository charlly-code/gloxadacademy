'use client'
import { useRouter } from "next/navigation";
import React from 'react';
import { authFetch } from '@/lib/auth-client';
import { useAuth } from '@/lib/useAuth';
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
import { StarIcon } from '@heroicons/react/20/solid'; // Assumes you have @heroicons/react installed
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline'; 

export default function Home() {
  const router = useRouter()

  interface ChartData {
    name: string;
    full_date: string;
    date: string;
    revenue: number;
  }
  const generateMockData = (): ChartData[] => [];


  const [data, setData] = React.useState<ChartData[]>([]);
  const [stats, setStats] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const { user: authUser, loading: authLoading } = useAuth();
  
  React.useEffect(() => {
    // Use dynamic data from API; no mock fallback
    if (stats?.revenueData) {
      setData(stats.revenueData);
    } else {
      setData([]);
    }
  }, [stats]);

  interface CustomTooltipProps {
    active?: boolean;
    payload?: any[];
    label?: string | number;
  }

  const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const value = payload[0].value;
      const date = data.find(item => item.name === label)?.date;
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


  const [todayFormatted, setTodayFormatted] = React.useState<string | null>(null);
  const [referenceXAxisTick, setReferenceXAxisTick] = React.useState<string | null>(null);
  React.useEffect(() => {
    const today = new Date();
    const formatted = today.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    setTodayFormatted(formatted);
    if (data.length > 0) {
      const referenceDataPoint = data.find(item => item.date === formatted);
      setReferenceXAxisTick(referenceDataPoint?.full_date || null);
    }
  }, [data]);


  //For chart 2 - Use dynamic data from API
  const ratingTrendData = stats?.ratingData?.ratingTrend || [];

  // Use dynamic star rating breakdown from API
  const starRatings = stats?.ratingData?.starRatings || [];

  // Function to render stars based on a rating value
  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(rating)) {
        stars.push(<StarIcon key={i} className="h-5 w-5 text-blue-500" />);
      } else if (i === Math.floor(rating) && rating % 1 !== 0) {
        // For fractional ratings, you might use a half-star or a fill mask.
        // Here, we'll use a filled star for simplicity.
        stars.push(<StarIcon key={i} className="h-5 w-5 text-blue-500" />);
      } else {
        stars.push(<StarIconOutline key={i} className="h-5 w-5 text-blue-500" />);
      }
    }
    return stars;
  };

  // Component for the star rating breakdown bars
  const StarRatingBar = ({ stars, percent }: { stars: number, percent: number }) => (
    <div className="flex items-center space-x-2">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => (
          i < stars
            ? <StarIcon key={i} className="h-4 w-4 text-blue-500" />
            : <StarIconOutline key={i} className="h-4 w-4 text-blue-500" />
        ))}
        <span className="ml-2 text-sm text-gray-700">{stars} Star</span>
      </div>
      <div className="flex-grow bg-gray-200 rounded-full h-2.5">
        <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${percent}%` }}></div>
      </div>
      <span className="text-sm font-medium text-gray-700 w-8 text-right">{percent}%</span>
    </div>
  );
  const overallRating = stats?.ratingData?.overallRating || 0;

  

  const browsecourses = ()=>{
    router.push('/dashboard/browse-courses');
  }
  
  React.useEffect(() => { 
    (async()=>{ 
      try { 
        setLoading(true);
        console.log('Fetching tutor dashboard stats...');
        const res = await authFetch('/api/tutor/dashboard/stats'); 
        console.log('API response status:', res.status);
        if (res.ok) {
          const data = await res.json();
          console.log('Stats data received:', data);
          setStats(data);
        } else {
          console.error('API error:', res.status, await res.text());
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    })() 
  },[])

  // Debug information
  console.log('Current state:', { loading, stats, authUser });

  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-5">
        <div className="overview-card bg-white flex items-center">
          <img src="/images/total-videos.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">{loading ? '...' : (stats?.coursesUploaded ?? 0)}</p>
            <p className="overview-text mt-[-5px]">Courses uploaded</p>
          </div>
        </div>  
        <div className="overview-card bg-white flex items-center">
          <img src="/images/active.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">{loading ? '...' : (stats?.activeCourses ?? 0)}</p>
            <p className="overview-text mt-[-5px]">Active Courses</p>
          </div>
        </div>
        <div className="overview-card bg-white flex items-center">
          <img src="/images/completed2.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">{loading ? '...' : (stats?.completedCourses ?? 0)}</p>
            <p className="overview-text mt-[-5px]">Completed Courses</p>
          </div>
        </div>  
        <div className="overview-card bg-white flex items-center">
          <img src="/images/usd.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">{loading ? '...' : `$${((stats?.totalEarning ?? 0) / 100).toLocaleString()}`}</p>
            <p className="overview-text mt-[-5px]">USD Total Earning</p>
          </div>
        </div>
        <div className="overview-card bg-white flex items-center">
          <img src="/images/sold.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">{loading ? '...' : (stats?.courseSold ?? 0)}</p>
            <p className="overview-text mt-[-5px]">Course Sold</p>
          </div>
        </div>
      </div>
      <div className="dashboard-progress-bar mt-4 flex flex-col md:flex-row items-center">
        <div className="flex w-full md:w-3/12">
          <img src="/images/signin/image.png" className="dashboard-tutor-img" />
          &nbsp;&nbsp;&nbsp;
          <div> 
            <p className="dashboard-tutor-name">
              {loading ? 'Loading...' : (stats?.tutorInfo?.name || authUser?.fullName || 'No name')}
            </p>
            <p className="dashboard-tutor-email">
              {loading ? 'Loading...' : (stats?.tutorInfo?.email || authUser?.email || 'No email')}
            </p>
            {(stats?.tutorInfo?.bio || authUser?.role) && (
              <p className="text-xs text-gray-500 mt-1 max-w-[200px] truncate" title={stats?.tutorInfo?.bio || 'Tutor Profile'}>
                {stats?.tutorInfo?.bio || 'Complete your profile to get started'}
              </p>
            )}
            {(stats?.tutorInfo?.expertise || authUser?.role === 'TUTOR') && (
              <p className="text-xs text-blue-600 mt-1">
                Expertise: {stats?.tutorInfo?.expertise || 'Not specified'}
              </p>
            )}
            {stats?.tutorInfo?.rating > 0 && (
              <div className="flex items-center mt-1">
                <span className="text-xs text-yellow-600">★</span>
                <span className="text-xs text-gray-600 ml-1">{stats.tutorInfo.rating.toFixed(1)}</span>
                <span className="text-xs text-gray-500 ml-1">({stats.tutorInfo.totalLearners} learners)</span>
              </div>
            )}
            {!stats?.tutorInfo?.rating && authUser?.role === 'TUTOR' && (
              <div className="flex items-center mt-1">
                <span className="text-xs text-gray-500">No ratings yet</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center md:w-6/12">
          <p className="progress-text">{stats?.profileSetupText || 'Profile Setup'}</p>&nbsp;&nbsp;&nbsp;
          <div className="progress-width bg-[#e8eef7] rounded-full h-[6px]">
            <div 
              className="line-width bg-[#3a6900] h-[6px] rounded-full transition-all duration-300" 
              style={{ width: `${stats?.profileCompletion || 0}%` }}
            ></div>
          </div>&nbsp;&nbsp;&nbsp;
          <p className="progress-text">
            {loading ? 'Loading...' : `${stats?.profileCompletion || 0}% Completed`}
          </p>
          {stats?.profileCompletion < 100 && (
            <p className="text-xs text-gray-500 ml-2">
              Complete your profile to unlock more features
            </p>
          )}
        </div>
        {/* <div className="flex items-center md:w-3/12">
          <button type="button" className="dash-btn">{stats?.editBiographyButton || 'Edit Biography'}</button>&nbsp;&nbsp;
          <img src="/images/down.png" className="down-icon" />
        </div> */}
      </div>
      <div className="flex flex-col md:flex-row gap-2">
        <div className="w-full md:w-7/12">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 font-sans max-w-4xl mx-auto my-10 h-screen">
            {/* Chart Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Revenue</h2>
              <div className="flex items-center space-x-2 text-gray-500 text-sm">
                <span className="font-semibold">This month</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Responsive Chart Container */}
            <div className="w-full h-80">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-gray-500">{stats?.loadingChartText || 'Loading chart data...'}</div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data}
                    margin={{
                      top: 5,
                      right: 20,
                      left: -20,
                      bottom: 5,
                    }}
                  >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#e0e0e0" />
                  <XAxis
                    dataKey="full_date"
                    axisLine={false}
                    tickLine={false}
                    padding={{ left: 20, right: 20 }}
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
                  
                  {/* Reference line and dot for 'Aug 7' */}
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
                    activeDot={{
                        r: 6,
                        fill: '#4f46e5',
                        stroke: '#fff',
                        strokeWidth: 2,
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
        <div className="w-full md:w-5/12">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 font-sans max-w-2xl mx-auto my-10 h-screen">
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Overall Course Rating</h2>
                <div className="flex items-center space-x-2 text-gray-500 text-sm">
                  <span className="font-semibold">This week</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Main Rating and Chart */}
              <div className="flex items-center mb-6">
                <div className="flex flex-col items-center justify-center p-4 mr-6 rounded-lg bg-yellow-50 max-w-[150px]">
                  <span className="text-5xl font-bold text-gray-800">{overallRating}</span>
                  <div className="flex mt-2">{renderStars(overallRating)}</div>
                  <span className="mt-1 text-sm text-gray-600">Overall Rating</span>
                </div>
                
                {/* Mini Line Chart */}
                <div className="flex-grow h-32">
                  {loading ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-gray-500 text-sm">{stats?.loadingText || 'Loading...'}</div>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={ratingTrendData}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="#3b82f6" // Blue-500
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Star Rating Breakdown */}
              <div className="space-y-3">
                {starRatings.map((rating) => (
                  <StarRatingBar key={rating.stars} stars={rating.stars} percent={rating.percent} />
                ))}
              </div>
            </div>
        </div>
      </div>
    </div>
    </> 
  );
}
