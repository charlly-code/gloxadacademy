"use client";
import { useSiteContent } from '@/lib/useSiteContent';
import { useEffect, useState } from 'react';

type Scholarship = { id: string; title: string; description: string; createdAt?: string };

async function fetchScholarships(): Promise<Scholarship[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/scholarships`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export default function Scholarships() {
  const { content } = useSiteContent();
  const [items, setItems] = useState<Scholarship[]>([]);
  
  useEffect(() => {
    fetchScholarships().then(setItems);
  }, []);
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-[70px] mb-5">
      <div>
        <div>
          <div className="scholarship-section">
              <div className="w-full max-w-6xl flex justify-center mx-auto px-4 sm:px-6 mt-12">
                <div className="w-full max-w-2xl">
                  <h2 className="sub-heading text-xs md:text-3xl mt-5">{content.scholarship_heading || 'Apply for Scholarships'}</h2>
                  <p className="norm-text">{content.scholarship_description || 'We believe education should be accessible to all. Apply for our scholarships and gain free access to premium courses.'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mt-4 gap-4">
                {items.length > 0 ? items.map((item: any, i: number) => (
                  <div key={item?.id || i} className="p-4 bg-[#fcfcff] rounded border border-[#e5e1e2] h-full">
                    <img src="/images/blog.png" className="w-full h-auto rounded" alt="Scholarship" />
                    <div className="mt-2">
                      <p className="text-lg font-semibold">{item?.title || 'Scholarship Opportunity'}</p>
                      <p className="text-sm text-gray-500">
                        {item?.description || 'Empowering learners with access to premium courses.'}
                      </p>
                      <button type="button" className="view-course-btn mt-3">
                        Apply Now
                      </button>
                    </div>
                  </div>
                )) : (
                  <div className="col-span-full text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Scholarships Available</h3>
                    <p className="text-gray-500 mb-4">We're working on adding scholarship opportunities. Check back soon for updates!</p>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                      Get Notified
                    </button>
                  </div>
                )}
              </div>

              <div className="flex justify-center mt-5">
                <div>
                  <button type="button" className="all-courses-btn">
                    View All Scholarships
                  </button>
                </div>
              </div>
          </div>
        </div>
      </div>
    </div>
    </> 
  );
}
