'use client'
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from 'react';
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
  onNext: (data: { amount: string; bankCode: string; accountNumber: string; accountName: string }) => void;
  modalContent?: any;
}
const WithdrawalModal = ({ isVisible, onClose, onNext, modalContent }: WithdrawMoneyProps) => {
  if (!isVisible) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const [amount, setAmount] = React.useState('');
  const [bankCode, setBankCode] = React.useState('');
  const [banks, setBanks] = React.useState<any[]>([]);
  const [showBankList, setShowBankList] = React.useState(false);
  const [accountNumber, setAccountNumber] = React.useState('');
  const [accountName, setAccountName] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [userData, setUserData] = React.useState<any>(null);

  React.useEffect(() => {
    if (modalContent?.banks) {
      setBanks(modalContent.banks);
    } else {
      // Fallback to API call if modal content not loaded
      (async()=>{
        try{
          const res = await fetch('/api/payments?list=banks&country=NG');
          const data = res.ok ? await res.json() : [];
          if (Array.isArray(data) && data.length >= 5) setBanks(data);
        } catch {}
      })()
    }
  }, [modalContent])

  // Fetch user data for dynamic placeholders
  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/users/me');
        if (res.ok) {
          const data = await res.json();
          setUserData(data);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    })();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!amount || !bankCode || !accountNumber || !accountName) {
      setError(modalContent?.modals?.withdrawal?.requiredError || 'All fields are required');
      return;
    }
    try {
      setSubmitting(true);
      const res = await authFetch('/api/payments', {
        method: 'PUT',
        body: JSON.stringify({ amountNaira: Number(amount), bankCode, accountNumber, accountName, reason: 'Tutor withdrawal' })
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }
      onNext({ amount, bankCode, accountNumber, accountName });
    } catch (e: any) {
      setError(e?.message || 'Withdrawal failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 modal-overlay-bg flex justify-center items-center z-50"
      onClick={handleOverlayClick}
    >
      <div 
        className="bg-white p-6 rounded-lg shadow-xl w-11/12 max-w-sm"
        onClick={handleModalClick}
      >
        <h2 className="text-xl font-bold mb-4 text-center">{modalContent?.modals?.withdrawal?.title || 'Withdraw Money'}</h2>
        <form onSubmit={submit} className="space-y-4">
          {error && <div className="text-red-600 text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.amountLabel || 'Amount (NGN)'}</label>
            <input
              type="number"
              min="100"
              value={amount}
              onChange={(e)=>setAmount(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter amount in NGN"
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700">{modalContent?.modals?.withdrawal?.bankLabel || 'Bank'}</label>
            <select
              value={bankCode}
              onChange={(e)=> setBankCode(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a bank</option>
              {banks.map((b:any)=> (
                <option key={b.code} value={b.code}>{b.name} ({b.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Account Number</label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e)=>setAccountNumber(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter 10-digit account number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Account Name</label>
            <input
              type="text"
              value={accountName}
              onChange={(e)=>setAccountName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder={userData?.fullName || "Enter account holder name"}
            />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800">{submitting ? (modalContent?.modals?.withdrawal?.processingText || 'Submitting...') : (modalContent?.modals?.withdrawal?.submitText || 'NEXT') }</button>
        </form>
      </div>
    </div>
  );
};

// Preview Modal Component
interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWithdraw: () => void;
  data: { amount: string; bankCode: string; accountNumber: string; accountName: string } | null;
}

const PreviewModal = ({ isOpen, onClose, onWithdraw, data }: PreviewModalProps) => {
  if (!isOpen) return null;
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 modal-overlay-bg flex items-center justify-center bg-opacity-75 transition-opacity duration-300" onClick={handleOverlayClick}>
      <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full mx-4 transform transition-transform duration-300 scale-95 md:scale-100" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold mb-4 text-center">{modalContent?.modals?.preview?.title || 'Confirm Withdrawal'}</h2>
        <div className="space-y-4">
          <p className="text-center text-gray-700">
            Review your withdrawal details below.
          </p>
          {data && (
            <>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Amount:</span>
                <span className="text-sm text-gray-900">NGN {data.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Bank Code:</span>
                <span className="text-sm text-gray-900">{data.bankCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Account Number:</span>
                <span className="text-sm text-gray-900">{data.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Account Name:</span>
                <span className="text-sm text-gray-900">{data.accountName}</span>
              </div>
            </>
          )}
        </div>
        <div className="mt-6 flex justify-between gap-4">
          <button
            onClick={onClose}
            className="w-full rounded-2xl bg-gray-300 px-6 py-3 text-lg font-semibold text-gray-700 shadow-md transition-colors duration-300 hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={onWithdraw}
            className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800"
          >
            Withdraw
          </button>
        </div>
      </div>
    </div>
  );
}

// Progress Modal Component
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

// Insufficient Balance Modal Component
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
        <h2 className="text-xl font-bold mb-4 text-center">{modalContent?.modals?.insufficientBalance?.title || 'Insufficient Balance'}</h2>
        <div className="space-y-4">
          <p className="text-center text-gray-700">
            Your current balance is too low to complete this withdrawal.
          </p>
          <div className="flex justify-center"></div>
          <div className="flex justify-between gap-4">
            <button
              onClick={onClose}
              className="w-full rounded-2xl bg-gray-300 px-6 py-3 text-lg font-semibold text-gray-700 shadow-md transition-colors duration-300 hover:bg-gray-400"
            >
              Close
            </button>
            <button
              onClick={onRetry}
              className="w-full rounded-2xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white shadow-md transition-colors duration-300 hover:bg-blue-800"
            >
              Add Funds
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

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
            {modalContent?.modals?.success?.title || 'Withdrawal Successful!'}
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

// Failed Modal Component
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
        <h2 className="text-xl font-bold mb-4 text-center">{modalContent?.modals?.failed?.title || 'Withdrawal Failed'}</h2>
        <div className="space-y-4">
          <p className="text-center text-gray-700">
            There was an issue processing your withdrawal. Please try again.
          </p>
        </div>
        <div className="mt-6">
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
}

export default function Home() {
  const router = useRouter();
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [earnings, setEarnings] = useState<{ totalEarnedCents: number; todayRevenueCents: number; totalWithdrawnCents: number } | null>(null);
  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/tutor/earnings'); if(res.ok) setEarnings(await res.json()) } catch{} })() },[])
  const [selectedMethod, setSelectedMethod] = useState('visa');
  const [isAddCardOpen, setAddCardOpen] = useState(false);
  const [card_name, setNameOnCard] = useState("");
  const [card_number, setCardNumber] = useState("");
  const [card_month, setCardMonth] = useState("");
  const [card_cvc, setCardCvc] = useState("");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);
  const [showFailedModal, setShowFailedModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [withdrawData, setWithdrawData] = useState<{ amount: string; bankCode: string; accountNumber: string; accountName: string } | null>(null);
  const [modalContent, setModalContent] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);

  // Dynamic withdrawal data
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/payouts'); if(res.ok){ const data = await res.json(); setWithdrawals(Array.isArray(data)? data:[]) } } catch{} })() },[])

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

  // State to manage which row's dropdown is open
  const [openDropdownId, setOpenDropdownId] = useState<any>(null);

  const handleCancelWithdraw = (id:any) => {
    // In a real app, you'd send an API request to cancel the withdrawal
    console.log(`Cancelling withdrawal with ID: ${id}`);
    setWithdrawals((prevWithdrawals) =>
      prevWithdrawals.map((withdrawal) =>
        withdrawal.id === id
          ? { ...withdrawal, status: 'Canceled' }
          : withdrawal
      )
    );
    setOpenDropdownId(null); // Close dropdown after action
  };

  const getStatusColor = (status:any) => {
    switch (status) {
      case 'Pending':
        return 'text-orange-500';
      case 'Completed':
        return 'text-green-500';
      case 'Canceled':
        return 'text-red-500';
      default:
        return 'text-gray-700';
    }
  };

  const [cards, setCards] = useState<any[]>([]);

  useEffect(()=>{ (async()=>{ 
    try{ 
      // Load user's payment methods from API
      const res = await authFetch('/api/payments?list=cards');
      const data = res.ok ? await res.json() : [];
      if (Array.isArray(data) && data.length > 0) {
        setCards(data);
      } else {
        // Fallback to empty array if no cards found
        setCards([]);
      }
    } catch { setCards([]) }
  })() },[])
  const handlePrevCard = () => {
    setActiveCardIndex((prevIndex) =>
      prevIndex === 0 ? cards.length - 1 : prevIndex - 1
    );
  };
  const handleNextCard = () => {
    setActiveCardIndex((prevIndex) =>
      prevIndex === cards.length - 1 ? 0 : prevIndex + 1
    );
  };
  const currentCard = cards[activeCardIndex];

  interface ChartData {
    name: string;
    full_date: string;
    date: string;
    revenue: number;
  }
  const [stats, setStats] = React.useState<any>(null);
  const [data, setData] = React.useState<ChartData[]>([]);
  React.useEffect(() => { (async()=>{ try{ const res = await authFetch('/api/tutor/dashboard/stats'); if(res.ok){ const s = await res.json(); setStats(s); setData(s?.revenueData || []); } else { setStats(null); setData([]) } } catch{ setStats(null); setData([]) } })() }, []);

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


  // Chart 2 - Use dynamic rating data
  const ratingTrendData = stats?.ratingData?.ratingTrend || [];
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
  // Function to handle changes in the card month input
  const handleCardMonthChange = (e:any) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove non-digits

    // Automatically add '/' after 2 digits for MM/YY format
    if (value.length > 2) {
      value = value.substring(0, 2) + ' / ' + value.substring(2, 4);
    } else if (value.length === 2) {
      value = value + ' / '; // Add space after MM if only 2 digits entered
    }

    // Limit to MM / YY format (5 characters including spaces and slash)
    if (value.length <= 7) { // MM / YY is 5 characters + 2 spaces = 7
      setCardMonth(value);
    }
  };

  const browsecourses = ()=>{
    router.push('/dashboard/browse-courses');
  }
  const addNewCard = ()=>{
    setAddCardOpen(true);
  }
  const closePaymentCard = ()=>{
    setAddCardOpen(false);
  }
  const savePaymentCard = ()=>{

  }

  // Handler for NEXT button in WithdrawalModal
  const handleNext = (data: { amount: string; bankCode: string; accountNumber: string; accountName: string }) => {
    setWithdrawData(data);
    setShowWithdrawModal(false);
    setShowPreviewModal(true);
  };

  // Handler for Withdraw button in PreviewModal
  const handleWithdraw = async () => {
    if (!withdrawData) return;
    setShowPreviewModal(false);
    setShowProgressModal(true);
    try {
      const res = await authFetch('/api/payments', {
        method: 'PUT',
        body: JSON.stringify({ amountNaira: Number(withdrawData.amount), bankCode: withdrawData.bankCode, accountNumber: withdrawData.accountNumber, accountName: withdrawData.accountName, reason: 'Tutor withdrawal' })
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }
      setShowProgressModal(false);
      setShowSuccessModal(true);
    } catch (e: any) {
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

  // Handler for retry on failed modal
  const handleRetryFailed = () => {
    setShowFailedModal(false);
    setShowInsufficientModal(true);
  };

  // Handler for closing success modal
  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
  };

  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-5">
        <div className="overview-card bg-white flex items-center">
          <img src="/images/total-revenue.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">${((earnings?.totalEarnedCents ?? 0)/100).toLocaleString()}</p>
            <p className="overview-text mt-[-5px]">Total Revenue</p>
          </div>
        </div>  
        <div className="overview-card bg-white flex items-center">
          <img src="/images/current-balance.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">${(0).toLocaleString()}</p>
            <p className="overview-text mt-[-5px]">Current Balance</p>
          </div>
        </div>
        <div className="overview-card bg-white flex items-center">
          <img src="/images/total-withdrawals.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">${((earnings?.totalWithdrawnCents ?? 0)/100).toLocaleString()}</p>
            <p className="overview-text mt-[-5px]">Total Withdrawals</p>
          </div>
        </div>  
        <div className="overview-card bg-white flex items-center">
          <img src="/images/today-revenue.png" className="overview-icon" /> &nbsp;&nbsp;&nbsp;
          <div>
            <p className="dashboard-counter">${((earnings?.todayRevenueCents ?? 0)/100).toLocaleString()}</p>
            <p className="overview-text mt-[-5px]">Today Revenue</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-2">
        <div className="w-full md:w-7/12">
          <div className="bg-white p-6 pb-[100px] rounded-2xl shadow-lg border border-gray-200 font-sans max-w-4xl mx-auto my-10">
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
            </div>
          </div>
        </div>
        <div className="w-full md:w-5/12">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 font-sans max-w-2xl mx-auto my-10 px-6 py-6">
             {/* Header */}
              <div className="w-full max-w-md flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Cards</h1>
                <div className="relative">
                  <select
                    className="appearance-none bg-white border border-gray-300 rounded-md py-2 pl-3 pr-8 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm cursor-pointer"
                  >
                    <option>Revenue</option>
                    <option>Expenses</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg
                      className="h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Credit Card Component */}
              <div
                className={`w-full max-w-md h-52 rounded-xl shadow-lg p-6 flex flex-col justify-between bg-gradient-to-br ${currentCard.bgColor} text-white transform transition-transform duration-300 ease-in-out`}
                >
                {/* Top section */}
                <div className="flex justify-between items-start">
                  <span className="text-3xl font-bold uppercase tracking-wider">
                    {currentCard.type}
                  </span>
                  {/* Three dots icon (simplified) */}
                  <div className="flex space-x-0.5">
                    <span className="w-1.5 h-1.5 bg-white rounded-full opacity-75"></span>
                    <span className="w-1.5 h-1.5 bg-white rounded-full opacity-75"></span>
                    <span className="w-1.5 h-1.5 bg-white rounded-full opacity-75"></span>
                  </div>
                </div>

                {/* Card Number */}
                <div className="flex items-center text-2xl font-mono tracking-wider">
                  <span>4855 **** **** {currentCard.lastFour}</span>
                  {/* Copy icon (simplified square) */}
                  <button className="ml-4 p-1 rounded-md bg-white bg-opacity-20 hover:bg-opacity-30 transition-colors duration-200">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 5H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-2M8 5a2 2 0 012 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h-2M15 7v4a2 2 0 002 2h4l-4-4z"
                      ></path>
                    </svg>
                  </button>
                </div>

                {/* Bottom section: Expiry and Card Name */}
                <div className="flex justify-between items-end text-sm">
                  <div>
                    <p className="opacity-75">EXPIRES</p>
                    <p className="font-semibold text-lg">{currentCard.expiry}</p>
                  </div>
                  <div className="text-right">
                    <p className="opacity-75">CARD NAME</p>
                    <p className="font-semibold text-lg">{currentCard.cardName}</p>
                  </div>
                </div>
              </div>

              {/* Navigation Dots and Arrows */}
              <div className="flex items-center justify-center mt-8 w-full max-w-md">
                <div className="flex-grow flex justify-start space-x-2">
                  {cards.map((_, index) => (
                    <span
                      key={index}
                      className={`w-2.5 h-2.5 rounded-full transition-colors duration-200 ${
                        index === activeCardIndex ? 'bg-blue-600' : 'bg-gray-400'
                      }`}
                    ></span>
                  ))}
                </div>
                <div className="flex space-x-4">
                  <button
                    onClick={handlePrevCard}
                    className="p-2 rounded-full bg-white shadow-md text-gray-600 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M10 19l-7-7m0 0l7-7m-7 7h18"
                      ></path>
                    </svg>
                  </button>
                  <button
                    onClick={handleNextCard}
                    className="p-2 rounded-full bg-white shadow-md text-gray-600 hover:bg-gray-200 transition-colors duration-200"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      ></path>
                    </svg>
                  </button>
                </div>
              </div>

              {/* Add New Card Button */}
              <button className="mt-8 w-full max-w-md py-4 px-6 bg-white rounded-xl shadow-md flex items-center justify-center text-blue-600 font-semibold text-lg hover:bg-gray-50 transition-colors duration-200" onClick={addNewCard}>
                <svg
                  className="w-6 h-6 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  ></path>
                </svg>
                Add new card
              </button>

              {isAddCardOpen && (
                <div className="fixed inset-0 modal-overlay-bg flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg max-w-md w-full">
                        <div className='flex'>
                          <p className='modal-title'>New Payment Card</p>
                          <div className='ml-auto'>
                              <button type='button' className='curson-pointer' onClick={closePaymentCard}><img src="/images/X.png" alt="" /></button>
                            </div>
                        </div>
                        <div className="relative items-center py-2 mt-5">
                          <div className='w-full'>
                            <span className="advance-number mr-4 w-8">Name</span><br />
                            <input
                              type="text"
                              className="advance-placeholder"
                              placeholder='Name on card'
                              onChange={(event:any)=>setNameOnCard(event.target.value)}
                            />
                          </div>
                          <div className='w-full mt-3'>
                            <span className="advance-number mr-4 w-8">Card Number</span><br />
                            <input
                              type="text"
                              className="advance-placeholder"
                              placeholder='Name on card'
                              onChange={(event:any)=>setNameOnCard(event.target.value)}
                              style={{paddingLeft: '50px'}}
                            />
                            <div className="creditcard-icon-box">
                              <img src="/images/creditcard.png" alt="" />
                            </div>
                          </div>
                          <div className='w-full flex gap-4 mt-[30px]'>
                            <div className='w-full'>
                              <span className="advance-number mr-4 w-8">MM / YY</span><br />
                              <input
                                type="text"
                                className="advance-placeholder"
                                placeholder='MM / YY'
                                onChange={handleCardMonthChange}
                              />
                            </div>
                            <div className='w-full'>
                              <span className="advance-number mr-4 w-8">CVC</span><br />
                              <input
                                type="text"
                                className="advance-placeholder"
                                placeholder='CVC'
                                onChange={(event:any)=>setCardCvc(event.target.value)}
                              />
                            </div>
                          </div>
                          <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                          </span>
                        </div>
                        <div className="flex justify-between mt-8">
                          <button
                            onClick={closePaymentCard}
                            className="modal-cancel-btn font-semibold text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                          type='button'
                            onClick={savePaymentCard}
                            className="modal-save-btn"
                          >
                            Save
                          </button>
                        </div>
                    </div>
                </div>
              )}
            </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row gap-2">
        <div className="w-full md:w-5/12">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 font-sans max-w-2xl mx-auto my-10 mt-0 px-6 py-6">
            {/* Header */}
            <h1 className="text-xl font-semibold text-gray-800 mb-6">
              Withdraw your money
            </h1>
            {/* Payment Method Section */}
            <div className="mb-8">
              <p className="text-gray-500 text-sm mb-3">Payment method:</p>

              {/* VISA Card */}
              <div
                className={`flex items-center justify-between p-4 mb-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                  selectedMethod === 'visa'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedMethod('visa')}
              >
                <div className="flex items-center">
                  {/* VISA Icon - simplified as a colored circle with text */}
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-3">
                    V
                  </div>
                  <span className="text-gray-800 font-medium">
                    VISA 4855 **** **** ****
                  </span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <span className="mr-4">04/24</span>
                  <span className="font-medium mr-2">Vako Shvili</span>
                  {selectedMethod === 'visa' && (
                    <svg
                      className="w-5 h-5 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  )}
                </div>
              </div>

              {/* MASTERCARD */}
              <div
                className={`flex items-center justify-between p-4 mb-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                  selectedMethod === 'mastercard'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedMethod('mastercard')}
              >
                <div className="flex items-center">
                  {/* Mastercard Icon - simplified as a colored circle with text */}
                  <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white text-xs font-bold mr-3">
                    M
                  </div>
                  <span className="text-gray-800 font-medium">
                    2855 **** **** ****
                  </span>
                </div>
                <div className="flex items-center text-gray-600 text-sm">
                  <span className="mr-4">04/24</span>
                  <span className="font-medium mr-2">Omowumi Sharon</span>
                  {selectedMethod === 'mastercard' && (
                    <svg
                      className="w-5 h-5 text-green-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      ></path>
                    </svg>
                  )}
                </div>
              </div>

              {/* PayPal Option */}
              <div
                className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                  selectedMethod === 'paypal'
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedMethod('paypal')}
              >
                {/* PayPal Icon - simplified as a colored circle with text */}
                <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center text-white text-xs font-bold mr-3">
                  P
                </div>
                <span className="text-gray-600 text-sm">
                  You will be redirected to the PayPal site after reviewing your
                  order
                </span>
                {selectedMethod === 'paypal' && (
                  <svg
                    className="w-5 h-5 text-green-500 ml-auto"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                )}
              </div>
            </div>
            {/* Amount and Withdraw Button */}
            <div className="flex items-center justify-between mt-8">
              <div>
                <p className="text-3xl font-bold text-gray-800">${((((earnings?.totalEarnedCents ?? 0) - (earnings?.totalWithdrawnCents ?? 0)))/100).toLocaleString()}</p>
                <p className="text-gray-500 text-sm">Current Balance</p>
              </div>
              <button
                className="bg-blue-800 text-white py-3 px-6 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors duration-200"
                onClick={() => setShowWithdrawModal(true)}
              >
                Withdraw Money
              </button>
            </div>
          </div>
        </div>
        <div className="w-full md:w-7/12">
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 font-sans max-w-4xl mx-auto my-10 mt-0">
            {/* Header */}
            <h1 className="text-xl font-semibold text-gray-800 mb-6">
              Withdraw History
            </h1>

            {/* Table Container */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                {/* Table Header */}
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      DATE
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      METHOD
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      AMOUNT
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      STATUS
                    </th>
                    <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Options</span>
                    </th>
                  </tr>
                </thead>
                {/* Table Body */}
                <tbody className="bg-white divide-y divide-gray-200">
                  {withdrawals.map((withdrawal) => (
                    <tr
                      key={withdrawal.id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(withdrawal.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {withdrawal.provider || 'PAYSTACK'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {withdrawal.amountCents ? `₦${(withdrawal.amountCents/100).toLocaleString()}` : '-'}
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${getStatusColor(
                          withdrawal.status
                        )}`}
                      >
                        {withdrawal.status}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {withdrawal.status === 'Pending' && (
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              className="flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                              onClick={() =>
                                setOpenDropdownId(
                                  openDropdownId === withdrawal.id
                                    ? null
                                    : withdrawal.id
                                )
                              }
                            >
                              {/* Three dots icon */}
                              <svg
                                className="w-5 h-5"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zm0 10a2 2 0 110-4 2 2 0 010 4zm0-8a2 2 0 110-4 2 2 0 010 4z" />
                              </svg>
                            </button>
                            {openDropdownId === withdrawal.id && (
                              <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                                <div
                                  className="py-1"
                                  role="menu"
                                  aria-orientation="vertical"
                                  aria-labelledby="options-menu"
                                >
                                  <button
                                    onClick={() =>
                                      handleCancelWithdraw(withdrawal.id)
                                    }
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                    role="menuitem"
                                  >
                                    Cancel Withdraw
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <WithdrawalModal
        isVisible={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        onNext={handleNext}
        modalContent={modalContent}
      />
      <PreviewModal
        isOpen={showPreviewModal}
        onClose={() => setShowPreviewModal(false)}
        onWithdraw={handleWithdraw}
        data={withdrawData}
      />
      <WithdrawalProgressModal
        isOpen={showProgressModal}
        onClose={handleCloseProgress}
      />
      <InsufficientBalanceModal
        isOpen={showInsufficientModal}
        onClose={handleCloseInsufficient}
        onRetry={handleRetryInsufficient}
      />
      <FailedModal
        isOpen={showFailedModal}
        onClose={handleRetryFailed}
      />
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleCloseSuccess}
      />
    </div>
    </> 
  );
}
