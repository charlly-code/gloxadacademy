'use client'
import { useState, useEffect } from 'react'
import { authFetch } from '@/lib/auth-client'

type FAQ = { id: string; question: string; answer: string; category?: string; order: number }
type Scholarship = { id: string; title: string; description: string; isActive: boolean; createdAt: string }
type Category = { id: string; name: string; slug: string }
type Testimonial = { id: string; name: string; title: string; message: string; rating: number; image: string }
type Partner = { id: string; name: string; logoUrl: string; website?: string; isActive: boolean; order: number }

export default function ContentManagement() {
  const [activeTab, setActiveTab] = useState<'faqs' | 'scholarships' | 'categories' | 'testimonials' | 'partners'>('faqs')
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [scholarships, setScholarships] = useState<Scholarship[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Form states
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: '', order: 0 })
  const [scholarshipForm, setScholarshipForm] = useState({ title: '', description: '', isActive: true })
  const [categoryForm, setCategoryForm] = useState({ name: '' })
  const [testimonialForm, setTestimonialForm] = useState({ name: '', title: '', message: '', rating: 5, image: '/images/student-img.png' })
  const [partnerForm, setPartnerForm] = useState({ name: '', logoUrl: '', website: '', order: 0 })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [faqRes, scholarshipRes, categoryRes, testimonialRes, partnerRes] = await Promise.all([
        authFetch('/api/faqs'),
        authFetch('/api/scholarships'),
        authFetch('/api/categories'),
        authFetch('/api/testimonials'),
        authFetch('/api/partners')
      ])
      
      if (faqRes.ok) setFaqs(await faqRes.json())
      if (scholarshipRes.ok) setScholarships(await scholarshipRes.json())
      if (categoryRes.ok) setCategories(await categoryRes.json())
      if (testimonialRes.ok) setTestimonials(await testimonialRes.json())
      if (partnerRes.ok) setPartners(await partnerRes.json())
    } catch (error) {
      console.error('Error fetching data:', error)
    }
    setLoading(false)
  }

  const handleSubmitFAQ = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authFetch('/api/faqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(faqForm)
      })
      
      if (res.ok) {
        setMessage('FAQ created successfully!')
        setFaqForm({ question: '', answer: '', category: '', order: 0 })
        fetchData()
      } else {
        setMessage('Error creating FAQ')
      }
    } catch (error) {
      setMessage('Error creating FAQ')
    }
    setLoading(false)
  }

  const handleSubmitScholarship = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authFetch('/api/scholarships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scholarshipForm)
      })
      
      if (res.ok) {
        setMessage('Scholarship created successfully!')
        setScholarshipForm({ title: '', description: '', isActive: true })
        fetchData()
      } else {
        setMessage('Error creating scholarship')
      }
    } catch (error) {
      setMessage('Error creating scholarship')
    }
    setLoading(false)
  }

  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm)
      })
      
      if (res.ok) {
        setMessage('Category created successfully!')
        setCategoryForm({ name: '' })
        fetchData()
      } else {
        setMessage('Error creating category')
      }
    } catch (error) {
      setMessage('Error creating category')
    }
    setLoading(false)
  }

  const handleSubmitTestimonial = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authFetch('/api/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testimonialForm)
      })
      
      if (res.ok) {
        setMessage('Testimonial created successfully!')
        setTestimonialForm({ name: '', title: '', message: '', rating: 5, image: '/images/student-img.png' })
        fetchData()
      } else {
        setMessage('Error creating testimonial')
      }
    } catch (error) {
      setMessage('Error creating testimonial')
    }
    setLoading(false)
  }

  const handleSubmitPartner = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authFetch('/api/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partnerForm)
      })
      
      if (res.ok) {
        setMessage('Partner created successfully!')
        setPartnerForm({ name: '', logoUrl: '', website: '', order: 0 })
        fetchData()
      } else {
        setMessage('Error creating partner')
      }
    } catch (error) {
      setMessage('Error creating partner')
    }
    setLoading(false)
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Content Management</h1>
        
        {message && (
          <div className={`mb-4 p-4 rounded-md ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'faqs', name: 'FAQs', count: faqs.length },
              { id: 'scholarships', name: 'Scholarships', count: scholarships.length },
              { id: 'categories', name: 'Categories', count: categories.length },
              { id: 'testimonials', name: 'Testimonials', count: testimonials.length },
              { id: 'partners', name: 'Partners', count: partners.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name} ({tab.count})
              </button>
            ))}
          </nav>
        </div>

        {/* FAQ Management */}
        {activeTab === 'faqs' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Add New FAQ</h2>
              <form onSubmit={handleSubmitFAQ} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Question</label>
                  <input
                    type="text"
                    value={faqForm.question}
                    onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Answer</label>
                  <textarea
                    value={faqForm.answer}
                    onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category (optional)</label>
                  <input
                    type="text"
                    value={faqForm.category}
                    onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Order</label>
                  <input
                    type="number"
                    value={faqForm.order}
                    onChange={(e) => setFaqForm({ ...faqForm, order: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create FAQ'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Existing FAQs</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {faqs.map((faq) => (
                  <div key={faq.id} className="border border-gray-200 rounded-md p-3">
                    <h3 className="font-medium text-gray-900">{faq.question}</h3>
                    <p className="text-sm text-gray-600 mt-1">{faq.answer}</p>
                    {faq.category && (
                      <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded">
                        {faq.category}
                      </span>
                    )}
                  </div>
                ))}
                {faqs.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No FAQs found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Scholarship Management */}
        {activeTab === 'scholarships' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Add New Scholarship</h2>
              <form onSubmit={handleSubmitScholarship} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input
                    type="text"
                    value={scholarshipForm.title}
                    onChange={(e) => setScholarshipForm({ ...scholarshipForm, title: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={scholarshipForm.description}
                    onChange={(e) => setScholarshipForm({ ...scholarshipForm, description: e.target.value })}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={scholarshipForm.isActive}
                    onChange={(e) => setScholarshipForm({ ...scholarshipForm, isActive: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                    Active
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Scholarship'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Existing Scholarships</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {scholarships.map((scholarship) => (
                  <div key={scholarship.id} className="border border-gray-200 rounded-md p-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium text-gray-900">{scholarship.title}</h3>
                      <span className={`px-2 py-1 text-xs rounded ${
                        scholarship.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {scholarship.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{scholarship.description}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      Created: {new Date(scholarship.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
                {scholarships.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No scholarships found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Category Management */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Add New Category</h2>
              <form onSubmit={handleSubmitCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Category'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Existing Categories</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {categories.map((category) => (
                  <div key={category.id} className="border border-gray-200 rounded-md p-3">
                    <h3 className="font-medium text-gray-900">{category.name}</h3>
                    <p className="text-sm text-gray-500">Slug: {category.slug}</p>
                  </div>
                ))}
                {categories.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No categories found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Testimonial Management */}
        {activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Add New Testimonial</h2>
              <form onSubmit={handleSubmitTestimonial} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={testimonialForm.name}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title/Position</label>
                  <input
                    type="text"
                    value={testimonialForm.title}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, title: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Message</label>
                  <textarea
                    value={testimonialForm.message}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, message: e.target.value })}
                    rows={4}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Rating</label>
                  <select
                    value={testimonialForm.rating}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Image URL</label>
                  <input
                    type="url"
                    value={testimonialForm.image}
                    onChange={(e) => setTestimonialForm({ ...testimonialForm, image: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="/images/student-img.png"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Testimonial'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Existing Testimonials</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {testimonials.map((testimonial) => (
                  <div key={testimonial.id} className="border border-gray-200 rounded-md p-3">
                    <div className="flex items-start space-x-3">
                      <img src={testimonial.image} alt={testimonial.name} className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{testimonial.name}</h3>
                        <p className="text-sm text-gray-500">{testimonial.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{testimonial.message}</p>
                        <div className="flex items-center mt-2">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-yellow-400 ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {testimonials.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No testimonials found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Partner Management */}
        {activeTab === 'partners' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Add New Partner</h2>
              <form onSubmit={handleSubmitPartner} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={partnerForm.name}
                    onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Logo URL</label>
                  <input
                    type="url"
                    value={partnerForm.logoUrl}
                    onChange={(e) => setPartnerForm({ ...partnerForm, logoUrl: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="/images/partners/partner-logo.png"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Website (optional)</label>
                  <input
                    type="url"
                    value={partnerForm.website}
                    onChange={(e) => setPartnerForm({ ...partnerForm, website: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="https://example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Order</label>
                  <input
                    type="number"
                    value={partnerForm.order}
                    onChange={(e) => setPartnerForm({ ...partnerForm, order: parseInt(e.target.value) || 0 })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    min="0"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Partner'}
                </button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h2 className="text-xl font-semibold mb-4">Existing Partners</h2>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {partners.map((partner) => (
                  <div key={partner.id} className="border border-gray-200 rounded-md p-3">
                    <div className="flex items-center space-x-3">
                      <img src={partner.logoUrl} alt={partner.name} className="w-12 h-12 object-contain" />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{partner.name}</h3>
                        {partner.website && (
                          <a 
                            href={partner.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            {partner.website}
                          </a>
                        )}
                        <p className="text-xs text-gray-500">Order: {partner.order}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {partners.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No partners found</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
