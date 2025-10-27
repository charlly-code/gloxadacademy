"use client";

import { useState, useEffect } from "react";

type FaqItem = { question: string; answer: string };

type FAQProps = {
  items?: FaqItem[];
};

const FAQ = ({ items }: FAQProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFaqs = async () => {
      try {
        const res = await fetch('/api/faqs');
        if (res.ok) {
          const data = await res.json();
          setFaqs(data);
        } else {
          setFaqs([]);
        }
      } catch (error) {
        console.error('Error fetching FAQs:', error);
        setFaqs([]);
      } finally {
        setLoading(false);
      }
    };

    if (Array.isArray(items) && items.length > 0) {
      setFaqs(items);
      setLoading(false);
    } else {
      fetchFaqs();
    }
  }, [items]);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (loading) {
    return (
      <div className="faq-box mt-4">
        <div className="text-center py-8 text-gray-500">Loading FAQs...</div>
      </div>
    );
  }

  if (faqs.length === 0) {
    return (
      <div className="faq-box mt-4">
        <div className="text-center py-8 text-gray-500">No FAQs available at the moment.</div>
      </div>
    );
  }

  return (
    <div className="faq-box mt-4">
      {faqs.map((faq, index) => (
        <div key={index} className="faq-component p-2 mt-4 border-b">
          <button
            onClick={() => toggle(index)}
            className="flex items-center justify-between w-full mt-4 text-left"
          >
            <div className="faq-content">
              <p className="faq-content-text font-medium">{faq.question}</p>
            </div>
            <img
              src={`/images/${openIndex === index ? "minus-icon" : "add-icon"}.png`}
              className="plus-icon transition-transform duration-300"
              style={{ transform: openIndex === index ? "rotate(180deg)" : "rotate(0deg)" }}
              alt="toggle"
            />
          </button>
          {openIndex === index && (
            <div className="mt-2 text-sm text-gray-600 transition-opacity duration-300 ease-in-out">
              {faq.answer}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FAQ;
