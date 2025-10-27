'use client'
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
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
import { StarIcon } from '@heroicons/react/20/solid'; // Assumes you have @heroicons/react installed
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline'; 

// Modal Component
interface WithdrawMoneyProps{
  isVisible: boolean;
  onClose: () => void;
  onNext: () => void;
}
type WithdrawFormData = { amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string };

const WithdrawalModal = ({ isVisible, onClose, onNext, onCollect, modalContent }: WithdrawMoneyProps & { onCollect?: (d: WithdrawFormData)=>void, modalContent?: any }) => {
  if (!isVisible) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };
  return (
    <div className="fixed inset-0 modal-overlay-bg flex justify-center items-center z-50" onClick={handleOverlayClick}>
      <div className="bg-white p-6 rounded-lg shadow-xl w-11/12 max-w-sm" onClick={handleModalClick}>
        <h2 className="text-xl font-bold mb-4 text-center">{modalContent?.modals?.withdrawal?.title || 'Withdraw Money'}</h2>
        <WithdrawForm onNext={onNext} onCollect={onCollect} modalContent={modalContent} />
      </div>
    </div>
  );
};

function WithdrawForm({ onNext, onCollect, modalContent }: { onNext: () => void, onCollect?: (d: { amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string }) => void, modalContent?: any }) {
  const [amount, setAmount] = React.useState('');
  const [bankCode, setBankCode] = React.useState('');
  const [banks, setBanks] = React.useState<any[]>([
    { name: 'Access Bank', code: '044' },
    { name: 'GTBank', code: '058' },
    { name: 'First Bank of Nigeria', code: '011' },
    { name: 'United Bank for Africa', code: '033' },
    { name: 'Zenith Bank', code: '057' },
  ]);
  const [showBankList, setShowBankList] = React.useState(false);
  const [expandBankList, setExpandBankList] = React.useState(false);

  React.useEffect(() => {
    (async()=>{
      try{
        const res = await fetch('/api/payments?list=banks&country=NG', { cache: 'no-store' });
        const data = res.ok ? await res.json() : [];
        console.log('cleaned', data);
        if (Array.isArray(data) && data.length > 0) {
          const cleaned = data.filter((b:any)=> (b?.name && b?.code));
          // de-duplicate by bank code to avoid duplicate React keys/options
          const uniqueByCode = Array.from(new Map(cleaned.map((b:any)=> [String(b.code), { name: String(b.name), code: String(b.code) }])).values());
          // sort by name for nicer UX
          uniqueByCode.sort((a:any,b:any)=> a.name.localeCompare(b.name));
          setBanks(uniqueByCode);
        } else {
          // Fallback minimal bank list if API returns empty
          setBanks([
            { name: 'Access Bank', code: '044' },
            { name: 'GTBank', code: '058' },
            { name: 'First Bank of Nigeria', code: '011' },
            { name: 'United Bank for Africa', code: '033' },
            { name: 'Zenith Bank', code: '057' },
          ]);
        }
      } catch {
        // On failure, use fallback minimal list
        setBanks([
          { name: 'Access Bank', code: '044' },
          { name: 'GTBank', code: '058' },
          { name: 'First Bank of Nigeria', code: '011' },
          { name: 'United Bank for Africa', code: '033' },
          { name: 'Zenith Bank', code: '057' },
        ]);
      }
    })()
  }, [])

  const [accountNumber, setAccountNumber] = React.useState('');
  const [accountName, setAccountName] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); if(!amount||!bankCode||!accountNumber){ setError('All fields are required'); return;} const selected = (banks || []).find((b:any)=> String(b.code) === String(bankCode)); onCollect?.({ amount, bankCode, bankName: selected?.name, accountNumber, accountName }); onNext(); }} className="space-y-4">
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div>
        <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.amountLabel || 'Amount (NGN)'}</label>
        <input type="number" min="100" value={amount} onChange={(e)=>setAmount(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Enter amount in NGN" />
      </div>
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.bankLabel || 'Bank'}</label>
        <select
          value={bankCode}
          onChange={(e)=> setBankCode(e.target.value)}
          onFocus={()=> setExpandBankList(true)}
          onBlur={()=> setExpandBankList(false)}
          className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          size={expandBankList ? Math.min(8, (banks?.length || 0) + 1) : undefined as any}
        >
          <option value="">Select a bank</option>
          {banks.map((b:any, idx:number)=> (
            <option key={`bank-${idx}`} value={String(b.code)}>{String(b.name)} ({String(b.code)})</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.accountNumberLabel || 'Account Number'}</label>
        <input type="text" value={accountNumber} onChange={(e)=>setAccountNumber(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Enter 10-digit account number" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.accountNameLabel || 'Account Name'}</label>
        <input type="text" value={accountName} onChange={(e)=>setAccountName(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder={"Enter account holder name"} />
      </div>
      <button type="submit" className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800">{modalContent?.modals?.withdrawal?.submitText || 'NEXT'}</button>
    </form>
  )
}

// Preview Modal Component (from user)
interface PreviewModalProps{
  isOpen: boolean;
  onClose: () => void;
  onWithdraw: (d: { amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string }) => void;
  data: { amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string } | null;
}
const PreviewModal = ({ isOpen, onClose, onWithdraw, data }: PreviewModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  // A simple inline SVG for a bank icon
  const BankIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-800">
      <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.794-2.285a.75.75 0 011.062 0L15.353 12l-3.235 3.235a.75.75 0 01-1.062-1.06l1.97-1.97-1.97-1.97a.75.75 0 010-1.06z" clipRule="evenodd" />
    </svg>
  );

  return (
    <div className="fixed inset-0 z-50 modal-overlay-bg flex items-center justify-center bg-opacity-75 transition-opacity duration-300" onClick={handleOverlayClick}>
      <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full mx-4 transform transition-transform duration-300 scale-95 md:scale-100" onClick={e => e.stopPropagation()}>
        {/* Modal header */}
        <div className="border-b-2 border-gray-200 pb-3 mb-4">
          <h2 className="text-xl font-bold text-gray-800">PREVIEW</h2>
        </div>
        {/* Modal body with key-value pairs */}
        <div className="space-y-4">
          {/* Bank */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium">Bank</span>
            <div className="flex items-center space-x-2">
              {BankIcon}
              <span className="text-gray-800 font-medium">{data?.bankName || data?.bankCode || '-'}</span>
            </div>
          </div>
          {/* Account Number */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium">Account Number</span>
            <span className="text-gray-800 font-medium">{data?.accountNumber || '-'}</span>
          </div>
          {/* Name */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium">Name</span>
            <span className="text-gray-800 font-medium">{data?.accountName || '-'}</span>
          </div>
          {/* Amount */}
          <div className="flex items-center justify-between">
            <span className="text-gray-600 font-medium">Amount</span>
            <span className="text-gray-800 font-medium">NGN {data?.amount || '-'}</span>
          </div>
        </div>
        {/* Separator for the button */}
        <div className="my-6 border-t border-gray-200"></div>
        {/* Withdraw button */}
        <div className="flex justify-center">
          <button
            onClick={()=> data && onWithdraw(data)}
            className="w-full py-3 text-lg font-semibold text-white bg-blue-900 rounded-xl shadow-lg hover:bg-blue-800 transition-colors"
          >
            Withdraw
          </button>
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  const router = useRouter()
  const params = useParams();
  const courseID:any = params?.courseID;
  const [course, setCourse] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [modalContent, setModalContent] = useState<any>(null);
  
  useEffect(()=>{ 
    (async()=>{ 
      try{ 
        setLoading(true); 
        const res = await authFetch(`/api/courses/${courseID}`); 
        if (res.ok) {
          const courseData = await res.json();
          setCourse(courseData);
        } else {
          setCourse(null);
        }
      } catch (error) {
        console.error('Failed to fetch course:', error);
        setCourse(null);
      } finally { 
        setLoading(false) 
      } 
    })() 
  },[courseID])

  // Fetch modal content
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/site-content/modal-content');
        if (res.ok) {
          const data = await res.json();
          setModalContent(data);
        }
      } catch (error) {
        console.error('Error fetching modal content:', error);
      }
    })();
  }, []);

  // Fetch user data for dynamic placeholders
  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch('/api/users/me');
        if (res.ok) {
          const data = await res.json();
          setUserData(data);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    })();
  }, []);
  const [showModal, setShowModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [withdrawData, setWithdrawData] = useState<{ amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string } | null>(null);
  // Build rating trend from reviews (last 7 days)
  const ratingTrendData = React.useMemo(() => {
    const reviews = (course?.reviews || []) as any[];
    const days: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayReviews = reviews.filter(r => new Date(r.createdAt).toDateString() === date.toDateString());
      const value = dayReviews.length > 0 ? (dayReviews.reduce((s, r) => s + (r.rating || 0), 0) / dayReviews.length) : 0;
      days.push({ name: `day${7 - i}`, value });
    }
    return days;
  }, [course?.reviews]);

  // Star rating breakdown from real reviews
  const starRatings = React.useMemo(() => {
    const reviews = (course?.reviews || []) as any[];
    const total = reviews.length || 1;
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach(r => { counts[(r.rating || 0) as number] = (counts[(r.rating || 0) as number] || 0) + 1; });
    return [5,4,3,2,1].map(stars => ({ stars, count: counts[stars] || 0, percent: Math.round(((counts[stars] || 0) / (reviews.length || 1)) * 100) }));
  }, [course?.reviews]);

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
  const overallRating = course?.rating || 0;

  

  const browsecourses = ()=>{
    router.push('/dashboard/browse-courses');
  }
  // Handler for NEXT button in WithdrawalModal
  const handleNext = () => {
    setShowModal(false);
    setShowPreviewModal(true);
  };

  // Handler for Withdraw button in PreviewModal
  const handleWithdraw = async (d: { amount: string; bankCode: string; bankName?: string; accountNumber: string; accountName: string }) => {
    setWithdrawData(d);
    setShowPreviewModal(false);
    setShowProgressModal(true);
    try{
      const res = await authFetch('/api/payments', { method: 'PUT', body: JSON.stringify({ amountNaira: Number(d.amount), bankCode: d.bankCode, accountNumber: d.accountNumber, accountName: d.accountName, reason: 'Tutor withdrawal' }) });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt);
      }
      // success → close progress, show success
      setShowProgressModal(false);
      setShowSuccessModal(true);
    } catch(e:any) {
      // decide which modal based on error
      setShowProgressModal(false);
      const msg = String(e?.message || '');
      if (msg.toLowerCase().includes('insufficient')) setShowInsufficientModal(true); else setShowFailedModal(true);
    }
  };

  // Handler for closing the progress modal and showing insufficient modal
  const handleCloseProgress = () => {
    setShowProgressModal(false);
    setShowInsufficientModal(true);
  };

  // Handler for closing the insufficient modal
  const handleCloseInsufficient = () => {
    setShowInsufficientModal(false);
  };

  // Handler for retry on insufficient modal
  const handleRetryInsufficient = () => {
    setShowInsufficientModal(false);
    setShowFailedModal(true);
  };

  // Handler for closing the failed modal
  const handleCloseFailed = () => {
    setShowFailedModal(false);
  };

  // Handler for closing success modal
  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
  };
// Success Modal Component
interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SuccessModal = ({ isOpen, onClose }: SuccessModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay-bg bg-opacity-75 transition-opacity duration-300" onClick={handleOverlayClick}>
      <div className="relative mx-4 w-full max-w-sm transform rounded-3xl bg-white p-6 shadow-2xl transition-all duration-300 sm:p-8" onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-gray-400 transition hover:text-gray-600"
          aria-label="Close modal"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-green-500 text-green-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </button>
        {/* Modal Content */}
        <div className="mt-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
            <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold leading-tight text-gray-800">
            Withdrawal Successful!
          </h2>
          <p className="mt-4 text-gray-600">
            Your withdrawal request has been processed successfully. Funds will be transferred to your account within 24 hours.
          </p>
        </div>
        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-green-600 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-green-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

// Insufficient Balance Modal
interface InsufficientBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry: () => void;
}

const InsufficientBalanceModal = ({ isOpen, onClose, onRetry }: InsufficientBalanceModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay-bg bg-opacity-75 transition-opacity duration-300" onClick={handleOverlayClick}>
      <div className="relative w-full max-w-sm mx-4 transform rounded-3xl bg-white p-6 shadow-2xl transition-all duration-300 sm:p-8" onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-gray-400 transition hover:text-gray-600"
          aria-label="Close modal"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-red-500 text-red-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </button>
        {/* Modal Content */}
        <div className="mt-8 text-center">
          <h2 className="text-2xl font-bold leading-tight text-gray-800">
            Insufficient Balance.
          </h2>
          <p className="mt-4 text-gray-600">
            You do not have enough funds to complete this withdrawal. Please check your balance and try again.
          </p>
        </div>
        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={onRetry}
            className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800"
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  );
};

// Withdrawal Failed Modal
interface FailedModalProps {
  isOpen: boolean;
  onClose: () => void;
}
const FailedModal = ({ isOpen, onClose }: FailedModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay-bg bg-opacity-75 transition-opacity duration-300" onClick={handleOverlayClick}>
      <div className="relative mx-4 w-full max-w-sm transform rounded-3xl bg-white p-6 shadow-2xl transition-all duration-300 sm:p-8" onClick={e => e.stopPropagation()}>
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-gray-400 transition hover:text-gray-600"
          aria-label="Close modal"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-red-500 text-red-500">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="h-6 w-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </button>
        {/* Modal Content */}
        <div className="mt-8 text-center">
          <h2 className="text-2xl font-bold leading-tight text-gray-800">
            Withdrawal Failed.
          </h2>
          <p className="mt-4 text-gray-600">
            There was an issue processing your transaction. Please try again or contact support.
          </p>
        </div>
        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800"
          >
            Retry
          </button>
        </div>
      </div>
    </div>
  );
};
// Withdrawal Progress Modal
interface WithdrawalProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
}
const WithdrawalProgressModal = ({ isOpen, onClose }: WithdrawalProgressModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  // Loading Dots Animation
  const LoadingDots = () => (
    <div className="flex justify-center items-center h-16 w-16">
      <div className="flex space-x-2">
        <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse-fast"></div>
        <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse-slow"></div>
        <div className="w-4 h-4 bg-blue-600 rounded-full animate-pulse-fast"></div>
      </div>
      <style jsx>{`
        @keyframes pulse-fast {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(0.8);
          }
        }
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-pulse-fast {
          animation: pulse-fast 1.5s infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 1.5s infinite;
        }
      `}</style>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-overlay-bg bg-opacity-50 backdrop-blur-sm p-4" onClick={handleOverlayClick}>
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full mx-auto p-6 text-center" onClick={e => e.stopPropagation()}>
        <LoadingDots />
        <h2 className="text-2xl font-bold text-gray-900 mt-4 mb-2">Withdrawal in Progress.</h2>
        <p className="text-gray-600 text-base mb-6">
          Your request is being processed. This may take up to 24 hours.
        </p>
        <button
          onClick={onClose}
          className="w-full py-4 bg-indigo-800 text-white rounded-xl font-semibold shadow-lg hover:bg-indigo-900 transition-colors tracking-wider"
        >
          Dashboard
        </button>
      </div>
    </div>
  );
};

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-6 mt-5">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">{course?.loadingText || 'Loading course details...'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="w-full max-w-6xl mx-auto px-6 mt-5">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Course Not Found</h2>
            <p className="text-gray-600 mb-4">The course you're looking for doesn't exist or you don't have access to it.</p>
            <button
              onClick={() => router.push('/dashboard/tutor/my-courses')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to My Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-5">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="w-full md:w-4/12">
            <img 
              src={course?.imageUrl || "/images/course-img.png"} 
              className="w-full h-64 object-cover rounded-lg" 
              alt={course?.title || "Course"}
            />
          </div>
          <div className="w-full md:w-8/12 mt-[-9px]">
            <div className="flex">
              <div>
                <span className="detail-title">Created:</span> <span className="detail-title-value">
                  {course?.createdAt ? new Date(course.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>&nbsp;&nbsp;&nbsp;
              <div>
                <span className="detail-title">Updated:</span> <span className="detail-title-value">
                  {course?.updatedAt ? new Date(course.updatedAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
            <h1 className="mt-2 detail-course-title">{course?.title || (loading ? (course?.loadingText || 'Loading...') : 'Course')}</h1>
            <p className="mt-1 detail-course-desc">{course?.subtitle || course?.description || ''}</p>
            <div className="flex w-full items-center mt-1">
              <div className="w-full flex md:w-6/12">
               <img src="/images/signin/image.png" className="dashboard-tutor-img" />
                &nbsp;&nbsp;&nbsp;
                <div> 
                  <p className="detail-course-createdBy">Created by:</p>
                  <p className="detail-course-tutor-name">{course?.instructor?.user?.fullName || 'Tutor'}</p>
                </div>
              </div>
              <div className="w-full md:w-6/12">
                  <div className="flex items-center">
                  <svg className="w-auto h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="star-gradient" x1="0" y1="0" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>

                    <g className="star-icon-fill">
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(0)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(24)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(48)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(72)" />
                    </g>
                  </svg>
                  <svg className="w-auto h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="star-gradient" x1="0" y1="0" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>

                    <g className="star-icon-fill">
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(0)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(24)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(48)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(72)" />
                    </g>
                  </svg>
                  <svg className="w-auto h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="star-gradient" x1="0" y1="0" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>

                    <g className="star-icon-fill">
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(0)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(24)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(48)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(72)" />
                    </g>
                  </svg>
                  <svg className="w-auto h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="star-gradient" x1="0" y1="0" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>

                    <g className="star-icon-fill">
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(0)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(24)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(48)" />
                      <path d="M12 2.656L15.09 8.264L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.264L12 2.656z" transform="translate(72)" />
                    </g>
                  </svg>
                  &nbsp;&nbsp;
                  <div className="text-xl font-semibold text-gray-800">{(overallRating || 0).toFixed(1)}</div> &nbsp;&nbsp;
                  <div className="text-gray-500 text-sm">
                    <span className="font-normal">({(course?.reviews || []).length} Rating{(course?.reviews || []).length !== 1 ? 's' : ''})</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-2">
              <div className="flex flex-col flex-row">
                <div className="w-full md:w-7/12">
                  <div className="flex gap-4 items-center">
                    <div>
                      <p className="dashboard-counter">{course ? (course.currency === 'NGN' ? `₦${(course.priceCents||0)/100}` : `$${(course.priceCents||0)/100}`) : '$0.00'}</p>
                      <p className="overview-text mt-[-5px]">Course Price</p>
                    </div>
                    <div className="v-divider"></div>
                    <div>
                      <p className="dashboard-counter">{course?.reviewsCount || 0}</p>
                      <p className="overview-text mt-[-5px]">Total Reviews</p>
                    </div>
                  </div>
                </div>
                <div className="w-full flex gap-3 md:w-5/12 justify-end">
                  <div>
                    <button
                      type="button"
                      className="widthraw-btn"
                      onClick={() => setShowModal(true)} // This triggers the modal
                    >
                      withdraw money
                    </button>
                  </div>
                  {/* <div>
                    <img src="/images/h-menu.png" className="detail-course-option-btn" />
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row gap-2">
          <div className="w-full md:w-7/12">
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 font-sans max-w-2xl mx-auto my-10 h-screen">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/total-videos-2.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{(course?.modules || []).reduce((sum:number, m:any)=> sum + (m.lessons?.length || 0), 0)}</p>
                    <p className="overview-text mt-[-5px]">Lessons</p>
                  </div>
                </div>
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/course-comments.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{(course?.reviews || []).length}</p>
                    <p className="overview-text mt-[-5px]">Total Reviews</p>
                  </div>
                </div> 
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/total-students.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{course?._count?.enrollments || 0}</p>
                    <p className="overview-text mt-[-5px]">Students enrolled</p>
                  </div>
                </div>
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/course-level.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{course?.level || 'N/A'}</p>
                    <p className="overview-text mt-[-5px]">Course level</p>
                  </div>
                </div>
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/course-language.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{course?.language || 'English'}</p>
                    <p className="overview-text mt-[-5px]">Course Language</p>
                  </div>
                </div> 
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/attached-file.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{(course?.modules || []).length}</p>
                    <p className="overview-text mt-[-5px]">Modules</p>
                  </div>
                </div>
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/course-timing.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{course?.durationHours || 0} hours</p>
                    <p className="overview-text mt-[-5px]">Duration</p>
                  </div>
                </div>
                <div className="overview-card bg-white flex items-center">
                  <img src="/images/award.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
                  <div>
                    <p className="dashboard-counter">{(course?._count?.enrollments || 0) + ((course?.reviews || []).length || 0)}</p>
                    <p className="overview-text mt-[-5px]">Engagements</p>
                  </div>
                </div>      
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
  {/* The withdraw money modal */}
  <WithdrawalModal isVisible={showModal} onClose={() => setShowModal(false)} onNext={handleNext} onCollect={(d)=> setWithdrawData(d)} modalContent={modalContent} />
  {/* The preview modal (shows after NEXT) */}
  <PreviewModal isOpen={showPreviewModal} onClose={() => setShowPreviewModal(false)} onWithdraw={handleWithdraw} data={withdrawData} />
  {/* The withdrawal progress modal (shows after Withdraw) */}
  <WithdrawalProgressModal isOpen={showProgressModal} onClose={handleCloseProgress} />
  {/* The insufficient balance modal (shows after Dashboard) */}
  <InsufficientBalanceModal isOpen={showInsufficientModal} onClose={handleCloseInsufficient} onRetry={handleRetryInsufficient} />
  {/* The withdrawal failed modal (shows after Retry) */}
  <FailedModal isOpen={showFailedModal} onClose={handleCloseFailed} />
  {/* The withdrawal success modal */}
  <SuccessModal isOpen={showSuccessModal} onClose={handleCloseSuccess} />
    </> 
  );
}