import { useState, useEffect } from 'react'

type SiteContent = Record<string, string>

const defaultContent: SiteContent = {
  'hero_title': 'Gloxad Academy',
  'hero_subtitle': 'Learn. Grow. Get Certified.',
  'hero_description': 'Upgrade your skills with expert-led courses in design, coding, data analysis, and more. Study at your own pace and earn industry-recognized certifications.',
  'partners_heading': 'Our Valued Partners Together We Thrive',
  'courses_heading': 'Explore a Wide Range of Courses',
  'courses_description': 'Whether you\'re starting fresh or upskilling, we have courses designed for you. Choose from various fields and kickstart your journey.',
  'trimester_heading': 'Upcoming Trimester Courses',
  'trimester_description': 'Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.',
  'scholarship_heading': 'Apply for Scholarships',
  'scholarship_description': 'We believe education should be accessible to all. Apply for our scholarships and gain free access to premium courses.',
  'free_courses_heading': 'Start Learning for Free!',
  'free_courses_description': 'Explore our free courses and upgrade anytime to get a certificate!',
  'how_it_works_heading': 'How It Works: Your Learning Journey',
  'how_it_works_description': 'Our platform makes learning simple and flexible. Follow these easy steps to start today!',
  'testimonials_heading': 'What Our Students Say',
  'testimonials_description': 'Hear from our students who have transformed their careers through our expert-led courses.',
  'faq_heading': 'Frequently Asked Questions (FAQs)',
  'faq_description': 'Find answers to the most common questions about Gloxad Academy',
  'advert_heading': 'Your Future Starts Here!!',
  'advert_description': 'Enroll in our structured trimester courses before the deadline. Stay ahead and learn with a cohort of motivated students.',
  'advert_button_text': 'Get Started Now',
  'footer_copyright': '© 2024 Gloxad Academy. All rights reserved.',
  'footer_description': 'Empowering learners worldwide with quality education and industry-recognized certifications.'
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(defaultContent)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await fetch('/api/site-content')
        if (res.ok) {
          const data = await res.json()
          setContent({ ...defaultContent, ...data })
        }
      } catch (error) {
        console.error('Error fetching site content:', error)
        // Keep default content on error
      } finally {
        setLoading(false)
      }
    }

    fetchContent()
  }, [])

  return { content, loading }
}

export function getSiteContent(key: string, fallback?: string): string {
  // This is a synchronous version for server-side rendering
  return fallback || defaultContent[key] || ''
}
