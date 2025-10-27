"use client";
import FAQ from "@/components/FAQ";
import { useSiteContent } from '@/lib/useSiteContent';
import { useEffect, useState } from 'react';

async function fetchFaqs() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/faqs`, { next: { revalidate: 300 } });
    if (!res.ok) return [] as { question: string; answer: string }[];
    const items = await res.json();
    return (items || []).map((f: any) => ({ question: f.question, answer: f.answer }));
  } catch {
    return [] as { question: string; answer: string }[];
  }
}

export default function Faqs() {
  const { content } = useSiteContent();
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([]);
  
  useEffect(() => {
    fetchFaqs().then(setFaqs);
  }, []);
  return (
    <>
    <div className="w-full max-w-6xl mx-auto px-6 mt-[70px] mb-5">
      <div>
        <div>
          <div className="faq-section w-full px-4 sm:px-6 mt-[70px]">
            <div className="max-w-6xl mx-auto flex flex-col items-center">
              <div className="w-full sm:w-4/5 md:w-3/5 text-center">
                <h2 className="sub-heading text-xs md:text-3xl mt-5 text-lg sm:text-2xl md:text-3xl">{content.faq_heading || 'Frequently Asked Questions (FAQs)'}</h2>
                <p className="norm-text text-sm md:text-base">{content.faq_description || 'Find answers to the most common questions about Gloxad Academy'}</p>
              </div>
              <div className="w-full sm:w-4/5 md:w-4/5 mt-8">
                <FAQ items={faqs} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </> 
  );
}
