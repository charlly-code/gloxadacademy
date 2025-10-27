'use client'
import { useEffect, useState } from 'react'
import { authFetch } from '@/lib/auth-client'

type Category = { id: string; name: string; slug: string }

export default function TutorCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const fetchCategories = async () => {
    try {
      const res = await authFetch('/api/categories')
      if (res.ok) setCategories(await res.json())
    } catch {}
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      const res = await authFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      })
      if (res.ok) {
        setName('')
        setMessage('Category added')
        fetchCategories()
      }
    } finally { setLoading(false) }
  }

  const updateCategory = async (id: string, newName: string) => {
    if (!newName.trim()) return
    await authFetch(`/api/categories/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newName.trim() }) })
    fetchCategories()
  }

  const deleteCategory = async (id: string) => {
    await authFetch(`/api/categories/${id}`, { method: 'DELETE' })
    fetchCategories()
  }

  const seedSamples = async () => {
    const samples = ['Design', 'Data & AI', 'Web Development', 'Cyber Security', 'Product Management']
    for (const s of samples) {
      await authFetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: s }) })
    }
    await fetchCategories()
    // Also seed 20 sample courses for quick demo
    await authFetch('/api/seed/sample-courses', { method: 'POST' })
    setMessage('Sample categories and 20 sample courses added')
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Manage Categories</h1>
      {message && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded">{message}</div>}

      <form onSubmit={addCategory} className="flex gap-2 mb-4">
        <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="New category name" className="border rounded px-3 py-2 flex-1" />
        <button type="submit" disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">{loading ? 'Adding...' : 'Add'}</button>
        <button type="button" onClick={seedSamples} className="px-4 py-2 bg-gray-600 text-white rounded">Add Sample Data (20 Courses)</button>
      </form>

      <div className="bg-white rounded border">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Slug</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c)=> (
              <tr key={c.id} className="border-t">
                <td className="px-4 py-2">
                  <input defaultValue={c.name} onBlur={(e)=> updateCategory(c.id, e.target.value)} className="border rounded px-2 py-1 w-full" />
                </td>
                <td className="px-4 py-2">{c.slug}</td>
                <td className="px-4 py-2">
                  <button onClick={()=> deleteCategory(c.id)} className="px-3 py-1 bg-red-600 text-white rounded">Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={3}>No categories yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}


