'use client'
import { useState, useEffect } from 'react'
import { authFetch } from '@/lib/auth-client'

type SiteContent = {
  id: string
  key: string
  value: string
  description?: string
  createdAt: string
  updatedAt: string
}

export default function SiteContentManagement() {
  const [content, setContent] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  // Fetch content keys and descriptions dynamically
  const [contentKeys, setContentKeys] = useState<any[]>([])

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/site-content/keys');
        if (res.ok) {
          const keys = await res.json();
          setContentKeys(keys);
        } else {
          // Fallback to basic keys if API fails
          setContentKeys([
            { key: 'hero_title', description: 'Main hero title on homepage' },
            { key: 'hero_subtitle', description: 'Hero subtitle text' },
            { key: 'hero_description', description: 'Hero description paragraph' },
            { key: 'partners_heading', description: 'Partners section heading' },
            { key: 'courses_heading', description: 'Courses section heading' },
            { key: 'courses_description', description: 'Courses section description' },
            { key: 'trimester_heading', description: 'Trimester courses heading' },
            { key: 'trimester_description', description: 'Trimester courses description' },
            { key: 'scholarship_heading', description: 'Scholarships section heading' },
            { key: 'scholarship_description', description: 'Scholarships section description' },
            { key: 'free_courses_heading', description: 'Free courses section heading' },
            { key: 'free_courses_description', description: 'Free courses section description' },
            { key: 'how_it_works_heading', description: 'How it works section heading' },
            { key: 'how_it_works_description', description: 'How it works section description' },
            { key: 'testimonials_heading', description: 'Testimonials section heading' },
            { key: 'testimonials_description', description: 'Testimonials section description' },
            { key: 'faq_heading', description: 'FAQ section heading' },
            { key: 'faq_description', description: 'FAQ section description' },
            { key: 'advert_heading', description: 'Advertisement banner heading' },
            { key: 'advert_description', description: 'Advertisement banner description' },
            { key: 'advert_button_text', description: 'Advertisement button text' },
            { key: 'footer_copyright', description: 'Footer copyright text' },
            { key: 'footer_description', description: 'Footer description text' }
          ]);
        }
      } catch (error) {
        console.error('Error fetching content keys:', error);
        // Use fallback keys
        setContentKeys([
          { key: 'hero_title', description: 'Main hero title on homepage' },
          { key: 'hero_subtitle', description: 'Hero subtitle text' },
          { key: 'hero_description', description: 'Hero description paragraph' }
        ]);
      }
    })();
  }, [])

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    setLoading(true)
    try {
      const res = await authFetch('/api/site-content')
      if (res.ok) {
        const data = await res.json()
        setContent(data)
      }
    } catch (error) {
      console.error('Error fetching content:', error)
    }
    setLoading(false)
  }

  const handleSave = async (key: string, value: string) => {
    setLoading(true)
    try {
      const res = await authFetch('/api/site-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value })
      })
      
      if (res.ok) {
        setMessage('Content updated successfully!')
        setContent(prev => ({ ...prev, [key]: value }))
        setEditingKey(null)
        setEditValue('')
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage('Error updating content')
      }
    } catch (error) {
      setMessage('Error updating content')
    }
    setLoading(false)
  }

  const startEdit = (key: string) => {
    setEditingKey(key)
    setEditValue(content[key] || '')
  }

  const cancelEdit = () => {
    setEditingKey(null)
    setEditValue('')
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Site Content Management</h1>
        
        {message && (
          <div className={`mb-4 p-4 rounded-md ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Manage Site Content</h2>
            <p className="text-sm text-gray-600 mt-1">Edit the text content that appears throughout the website</p>
          </div>
          
          <div className="p-6">
            <div className="space-y-6">
              {contentKeys.map((item) => (
                <div key={item.key} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-medium text-gray-900 capitalize">
                        {item.key.replace(/_/g, ' ')}
                      </h3>
                      <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                    {editingKey !== item.key && (
                      <button
                        onClick={() => startEdit(item.key)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  
                  {editingKey === item.key ? (
                    <div className="space-y-3">
                      <textarea
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        placeholder={`Enter ${item.key.replace(/_/g, ' ')}...`}
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSave(item.key, editValue)}
                          disabled={loading}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                        >
                          {loading ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-700 bg-gray-50 p-3 rounded-md">
                      {content[item.key] || (
                        <span className="text-gray-400 italic">No content set</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={async () => {
                try {
                  const res = await fetch('/api/site-content/defaults');
                  if (res.ok) {
                    const defaultContent = await res.json();
                    // Save all default content
                    Object.entries(defaultContent).forEach(([key, value]) => {
                      handleSave(key, value)
                    })
                  } else {
                    console.log('No default content available');
                  }
                } catch (error) {
                  console.error('Error loading defaults:', error);
                }
              }}
              className="p-4 border border-gray-300 rounded-md hover:bg-gray-50 text-left"
            >
              <h4 className="font-medium text-gray-900">Set Default Content</h4>
              <p className="text-sm text-gray-600 mt-1">Initialize with default content</p>
            </button>
            
            <button
              onClick={fetchContent}
              className="p-4 border border-gray-300 rounded-md hover:bg-gray-50 text-left"
            >
              <h4 className="font-medium text-gray-900">Refresh Content</h4>
              <p className="text-sm text-gray-600 mt-1">Reload content from database</p>
            </button>
            
            <button
              onClick={() => {
                const contentText = Object.entries(content)
                  .map(([key, value]) => `${key}: ${value}`)
                  .join('\n')
                navigator.clipboard.writeText(contentText)
                setMessage('Content copied to clipboard!')
                setTimeout(() => setMessage(''), 3000)
              }}
              className="p-4 border border-gray-300 rounded-md hover:bg-gray-50 text-left"
            >
              <h4 className="font-medium text-gray-900">Export Content</h4>
              <p className="text-sm text-gray-600 mt-1">Copy all content to clipboard</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
