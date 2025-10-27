"use client";
import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { authFetch } from '@/lib/auth-client';

type CourseSoldRow = { name: string; sold: number };
type UploadedRow = { course: string; tutor: string; price: string };
type SoldRow = { course: string; price: string; sold: number };
const currencyFmt = (cents:number, currency:string)=> currency === 'NGN' ? `₦${(cents/100)}` : `$${(cents/100)}`

const COLORS = ['#2b3d6d', '#57669d'];

interface TooltipProps {
    active?: boolean;
    payload?: any;
    label?: string;
}
const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 rounded-lg shadow-lg border border-gray-200">
        <p className="font-semibold text-gray-800">{`${label}`}</p>
        <p className="text-sm text-gray-600">{`${payload[0].value} Courses Sold`}</p>
      </div>
    );
  }
  return null;
};

const App = () => {
  const [monthlyProfitData, setMonthlyProfitData] = useState<any[]>([{ name: 'Courses Sold', value: 0 }, { name: 'Pending Courses', value: 0 }]);
  const [totalCoursesSoldData, setTotalCoursesSoldData] = useState<CourseSoldRow[]>([]);
  const [coursesUploadedData, setCoursesUploadedData] = useState<UploadedRow[]>([]);
  const [coursesSoldData, setCoursesSoldData] = useState<SoldRow[]>([]);
  const [totals, setTotals] = useState({ sold: 0, revenueCents: 0 });
  const [txLoading, setTxLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [txPage, setTxPage] = useState(1);
  const [txTotal, setTxTotal] = useState(0);
  const [txQuery, setTxQuery] = useState('');
  const [txStatus, setTxStatus] = useState<string>('');
  const [txFrom, setTxFrom] = useState<string>('');
  const [txTo, setTxTo] = useState<string>('');

  useEffect(()=>{ (async()=>{
    try {
      // Fetch tutors/courses to populate uploads
      const tutorsRes = await authFetch('/api/tutors');
      const tutors = tutorsRes.ok ? await tutorsRes.json() : [];
      const uploaded: UploadedRow[] = [];
      (tutors || []).forEach((t:any)=> (t.courses || []).forEach((c:any)=> uploaded.push({ course: c.title, tutor: t?.user?.fullName || 'Tutor', price: currencyFmt(c.priceCents, c.currency) })));
      setCoursesUploadedData(uploaded.slice(0, 10));

      // Use enrollments as proxy for sold counts
      const enrollRes = await authFetch('/api/enrollments');
      const enrollments = enrollRes.ok ? await enrollRes.json() : [];
      const byCourse: Record<string, { name:string; sold:number; priceCents:number; currency:string }> = {};
      (enrollments || []).forEach((e:any)=>{
        const key = e.course?.title || String(e.course?.id);
        if (!key) return;
        if (!byCourse[key]) byCourse[key] = { name: e.course?.title || key, sold: 0, priceCents: e.course?.priceCents || 0, currency: e.course?.currency || 'NGN' };
        if (e.status === 'ENROLLED' || e.status === 'COMPLETED') byCourse[key].sold += 1;
      });
      const soldRows: SoldRow[] = Object.values(byCourse).map(v=> ({ course: v.name, price: currencyFmt(v.priceCents, v.currency), sold: v.sold }));
      setCoursesSoldData(soldRows);
      setTotalCoursesSoldData(Object.values(byCourse).map(v=> ({ name: v.name, sold: v.sold })));
      const totalSold = soldRows.reduce((a,b)=> a + b.sold, 0);
      setTotals({ sold: totalSold, revenueCents: Object.values(byCourse).reduce((a,b)=> a + (b.priceCents * b.sold), 0) });
      setMonthlyProfitData([{ name: 'Courses Sold', value: totalSold }, { name: 'Pending Courses', value: Math.max(0, uploaded.length - totalSold) }]);
      // Fetch transactions for admin view
      await fetchTransactions(1, txQuery, txStatus);
    } catch {}
  })() }, [])

  const fetchTransactions = async (page:number, q:string, status:string)=>{
    try {
      setTxLoading(true);
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('pageSize', '20');
      if (q) params.set('q', q);
      if (status) params.set('status', status);
      if (txFrom) params.set('from', txFrom);
      if (txTo) params.set('to', txTo);
      const res = await authFetch(`/api/payments?${params.toString()}`);
      if (!res.ok) { setTransactions([]); setTxTotal(0); return; }
      const data = await res.json();
      setTransactions(data.items || []);
      setTxPage(data.page || 1);
      setTxTotal(data.total || 0);
    } finally {
      setTxLoading(false);
    }
  }

  const exportCsv = async ()=>{
    try {
      setTxLoading(true);
      const params = new URLSearchParams();
      params.set('page', '1');
      params.set('pageSize', '100');
      if (txQuery) params.set('q', txQuery);
      if (txStatus) params.set('status', txStatus);
      if (txFrom) params.set('from', txFrom);
      if (txTo) params.set('to', txTo);
      params.set('csv', '1');
      const res = await authFetch(`/api/payments?${params.toString()}`, { method: 'GET' });
      if (!res.ok) { alert('Failed to export CSV'); return; }
      const csvText = await res.text();
      const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `transactions_${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setTxLoading(false);
    }
  }

  const onMarkStatus = async (reference:string, status:'SUCCESS'|'FAILED'|'REFUNDED')=>{
    const res = await authFetch('/api/payments', { method: 'PATCH', body: JSON.stringify({ reference, status }) });
    if (res.ok) {
      await fetchTransactions(txPage, txQuery, txStatus);
    } else {
      alert('Failed to update status');
    }
  }
  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* Top Row: Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Total Courses Sold Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total courses Sold</p>
              <h2 className="text-xl font-bold text-gray-800 mt-1">{totals.sold}</h2>
            </div>
            {/* Placeholder for small line graph */}
            <div className="w-16 h-8 bg-blue-100 rounded-lg"></div>
          </div>
        </div>

        {/* Revenue Generated Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm text-gray-500 font-medium">Revenue Generated</p>
              <h2 className="text-xl font-bold text-gray-800 mt-1">{currencyFmt(totals.revenueCents, 'NGN')}</h2>
            </div>
            {/* Placeholder for small line graph */}
            <div className="w-16 h-8 bg-green-100 rounded-lg"></div>
          </div>
        </div>

        {/* Monthly Profit Card */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200 col-span-1 md:col-span-1">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Monthly Profit</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="flex items-center">
                <span className="h-2 w-2 bg-[#2b3d6d] rounded-full mr-1"></span>
                Courses Sold
              </span>
              <span className="flex items-center">
                <span className="h-2 w-2 bg-[#57669d] rounded-full mr-1"></span>
                Pending courses
              </span>
            </div>
          </div>
          <div className="w-full h-48 flex items-center justify-center">
            <ResponsiveContainer width="80%" height="80%">
              <PieChart>
                <Pie
                  data={monthlyProfitData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={65}
                  dataKey="value"
                >
                  {monthlyProfitData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-sm text-gray-500 font-medium">TOTAL</span>
              <span className="text-2xl font-bold text-gray-800">{totals.sold}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section: Bar Chart */}
      <div className="bg-white rounded-2xl p-6 shadow-md mb-6 border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Total Courses Sold</h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">Weekly</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={totalCoursesSoldData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `#${value / 1000}k`} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="sold" fill="#2b3d6d" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row: Tables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Courses Uploaded Table */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Courses Uploaded</h2>
          <table className="w-full text-left table-auto">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-sm font-medium text-gray-500">Courses</th>
                <th className="py-2 text-sm font-medium text-gray-500">Tutors</th>
                <th className="py-2 text-sm font-medium text-gray-500">Price</th>
              </tr>
            </thead>
            <tbody>
              {coursesUploadedData.map((item, index) => (
                <tr key={index} className="border-b last:border-b-0">
                  <td className="py-4 text-sm font-medium text-gray-800">{item.course}</td>
                  <td className="py-4 flex items-center">
                    <img
                      src="https://placehold.co/32x32/E2E8F0/94A3B8?text=JS"
                      alt="Tutor avatar"
                      className="rounded-full w-8 h-8 mr-2"
                    />
                    <span className="text-sm font-medium text-gray-800">{item.tutor}</span>
                  </td>
                  <td className="py-4 text-sm font-medium text-gray-800">{item.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Courses Sold Table */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Courses Sold</h2>
          <table className="w-full text-left table-auto">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-sm font-medium text-gray-500">Courses</th>
                <th className="py-2 text-sm font-medium text-gray-500">Price</th>
                <th className="py-2 text-sm font-medium text-gray-500">Sold</th>
              </tr>
            </thead>
            <tbody>
              {coursesSoldData.map((item, index) => (
                <tr key={index} className="border-b last:border-b-0">
                  <td className="py-4 text-sm font-medium text-gray-800">{item.course}</td>
                  <td className="py-4 text-sm font-medium text-gray-800">{item.price}</td>
                  <td className="py-4 text-sm font-medium text-gray-800">{item.sold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactions Management */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-200 mt-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Transactions</h2>
          <div className="flex gap-2 flex-wrap">
            <input value={txQuery} onChange={(e)=> setTxQuery(e.target.value)} placeholder="Search ref, name, email" className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <select value={txStatus} onChange={(e)=> setTxStatus(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
            <input type="date" value={txFrom} onChange={(e)=> setTxFrom(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input type="date" value={txTo} onChange={(e)=> setTxTo(e.target.value)} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <button onClick={()=> fetchTransactions(1, txQuery, txStatus)} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50" disabled={txLoading}>Filter</button>
            <button onClick={exportCsv} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50" disabled={txLoading}>Export CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left table-auto">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-sm font-medium text-gray-500">Date</th>
                <th className="py-2 text-sm font-medium text-gray-500">Reference</th>
                <th className="py-2 text-sm font-medium text-gray-500">User</th>
                <th className="py-2 text-sm font-medium text-gray-500">Amount</th>
                <th className="py-2 text-sm font-medium text-gray-500">Provider</th>
                <th className="py-2 text-sm font-medium text-gray-500">Status</th>
                <th className="py-2 text-sm font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((p)=> (
                <tr key={p.id} className="border-b last:border-b-0">
                  <td className="py-3 text-sm text-gray-700">{new Date(p.createdAt).toLocaleString()}</td>
                  <td className="py-3 text-sm font-mono">{p.reference}</td>
                  <td className="py-3 text-sm text-gray-700">{p.user?.fullName || p.user?.email}</td>
                  <td className="py-3 text-sm text-gray-700">{currencyFmt(p.amountCents, p.currency)}</td>
                  <td className="py-3 text-sm text-gray-700">{p.provider}</td>
                  <td className="py-3 text-sm text-gray-700"><span className={`px-2 py-1 rounded text-xs ${p.status === 'SUCCESS' ? 'bg-green-100 text-green-700' : p.status === 'FAILED' ? 'bg-red-100 text-red-700' : p.status === 'REFUNDED' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}`}>{p.status}</span></td>
                  <td className="py-3 text-sm text-gray-700">
                    <div className="flex gap-2">
                      <button onClick={()=> onMarkStatus(p.reference, 'SUCCESS')} className="px-3 py-1 text-xs bg-green-600 text-white rounded disabled:opacity-50" disabled={p.status==='SUCCESS'}>Mark Success</button>
                      <button onClick={()=> onMarkStatus(p.reference, 'FAILED')} className="px-3 py-1 text-xs bg-red-600 text-white rounded disabled:opacity-50" disabled={p.status==='FAILED'}>Mark Failed</button>
                      <button onClick={()=> onMarkStatus(p.reference, 'REFUNDED')} className="px-3 py-1 text-xs bg-yellow-600 text-white rounded disabled:opacity-50" disabled={p.status==='REFUNDED'}>Mark Refunded</button>
                    </div>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td className="py-6 text-center text-gray-500" colSpan={7}>{txLoading ? 'Loading...' : 'No transactions found'}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <span>Page {txPage} of {Math.max(1, Math.ceil(txTotal/20))} • {txTotal} total</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={txPage<=1 || txLoading} onClick={()=> fetchTransactions(txPage-1, txQuery, txStatus)}>Prev</button>
            <button className="px-3 py-1 border rounded disabled:opacity-50" disabled={(txPage*20)>=txTotal || txLoading} onClick={()=> fetchTransactions(txPage+1, txQuery, txStatus)}>Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
