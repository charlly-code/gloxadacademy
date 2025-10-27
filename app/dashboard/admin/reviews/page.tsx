"use client"; // This directive is for Next.js App Router to make it a Client Component

import React, { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth-client';
import { ChevronDown, Star, Send, Loader2 } from 'lucide-react'; // Importing icons
import "./../../../../app/globals.css";

// Interface for a single feedback item
interface FeedbackItem {
  id: string;
  userName: string;
  timeAgo: string;
  rating: number;
  comment: string;
  avatar: string;
  replyText: string;
}

const StudentFeedbackPage = () => {
  const [feedbackData, setFeedbackData] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        const res = await authFetch('/api/reviews');
        const rows = await res.json();
        const now = new Date().getTime();
        const items: FeedbackItem[] = (rows || []).map((r: any) => {
          const created = r?.createdAt ? new Date(r.createdAt).getTime() : now;
          const mins = Math.max(1, Math.floor((now - created) / 60000));
          const timeAgo = mins < 60 ? `${mins} mins ago` : `${Math.floor(mins / 60)} hours ago`;
          let avatar = `https://placehold.co/40x40/3E92CC/FFFFFF?text=${(r?.user?.fullName || 'A').substring(0,1).toUpperCase()}`
          try { const prefs = r?.user?.preferencesJson ? (typeof r.user.preferencesJson === 'string' ? JSON.parse(r.user.preferencesJson) : r.user.preferencesJson) : null; if (prefs?.avatar) avatar = prefs.avatar } catch {}
          return {
            id: r.id,
            userName: r?.user?.fullName || 'Anonymous',
            timeAgo,
            rating: r.rating ?? 0,
            comment: r.comment || '',
            avatar,
            replyText: '',
          };
        });
        setFeedbackData(items);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const [filterRating, setFilterRating] = useState<number | 'all'>('all');
  const [loadingMore, setLoadingMore] = useState(false); // State for load more button animation
  const [displayedFeedbackCount, setDisplayedFeedbackCount] = useState(4); // How many feedback items are initially displayed

  // Filter feedback based on selected rating
  const filteredFeedback = feedbackData.filter(item =>
    filterRating === 'all' ? true : item.rating === filterRating
  ).slice(0, displayedFeedbackCount); // Only show up to displayedFeedbackCount

  const handleReplyChange = (id: number, text: string) => {
    setFeedbackData(prevData =>
      prevData.map(item =>
        item.id === id ? { ...item, replyText: text } : item
      )
    );
  };

  const handleSendReply = (id: number) => {
    const feedbackItem = feedbackData.find(item => item.id === id);
    if (feedbackItem && feedbackItem.replyText.trim()) {
      console.log(`Sending reply for feedback ID ${id}: ${feedbackItem.replyText}`);
      // Here you would typically send the reply to a backend
      // After sending, you might clear the replyText or add the reply to the feedback item's structure
      // For now, let's just clear it
      handleReplyChange(id, '');
    }
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    // Simulate fetching more data
    setTimeout(() => {
      setDisplayedFeedbackCount(prevCount => prevCount + 4); // Load 4 more items
      setLoadingMore(false);
    }, 1000); // Simulate network request
  };

  const hasMoreFeedback = displayedFeedbackCount < feedbackData.filter(item => filterRating === 'all' ? true : item.rating === filterRating).length;


  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto mt-5 bg-white">
        {/* Header */}
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h1 className="text-2xl font-bold text-gray-900">Students Feedback</h1>
          <div className="relative">
            <select
              className="block w-40 rounded-md border border-gray-300 pl-4 pr-10 py-2 text-gray-900 focus:ring-purple-500 focus:border-purple-500 sm:text-sm appearance-none cursor-pointer"
              value={filterRating}
              onChange={(e) => {
                setFilterRating(e.target.value === 'all' ? 'all' : Number(e.target.value));
                setDisplayedFeedbackCount(4); // Reset displayed count when filter changes
              }}
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Star Rating</option>
              <option value="4">4 Star Rating</option>
              <option value="3">3 Star Rating</option>
              <option value="2">2 Star Rating</option>
              <option value="1">1 Star Rating</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <ChevronDown className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Feedback List */}
        <div className="space-y-8">
          {filteredFeedback.map(feedback => (
            <div key={feedback.id} className="border-b border-gray-200 pb-6 last:border-b-0">
              <div className="flex items-center space-x-3 mb-3">
                <img
                  src={feedback.avatar}
                  alt={feedback.userName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold text-gray-900">{feedback.userName}</p>
                  <p className="text-sm text-gray-500">{feedback.timeAgo}</p>
                </div>
              </div>
              <div className="flex items-center mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < feedback.rating ? 'text-[#3E92CC] fill-[#3E92CC]' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-gray-700 mb-4">{feedback.comment}</p>

              {/* Reply Section */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Type your reply"
                  className="flex-grow p-2 border border-gray-300 rounded-lg focus:ring-[#3E92CC] focus:border-[#3E92CC] text-sm"
                  value={feedback.replyText}
                  onChange={(e) => handleReplyChange(feedback.id, e.target.value)}
                />
                <button
                  onClick={() => handleSendReply(feedback.id)}
                  className="reply-review-btn"
                >
                  <span className="ml-2 hidden sm:inline">Send</span> &nbsp;&nbsp;
                  <img src="/images/paper.svg" alt="" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Load More Button */}
        {hasMoreFeedback && (
          <div className="mt-8 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="flex items-center justify-center mx-auto px-6 py-3 bg-purple-100 text-purple-700 font-semibold rounded-lg hover:bg-purple-200 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  {content?.loadingText || 'Loading...'}
                </>
              ) : (
                <>
                  <span className="mr-2">Load More</span>
                  <Loader2 className="h-5 w-5 transform rotate-90" /> {/* Using Loader2 and rotating it for the arrow effect */}
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentFeedbackPage;
