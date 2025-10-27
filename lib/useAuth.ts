import { useState, useEffect } from 'react'
import { getAccessToken, authFetch } from './auth-client'

export interface User {
  id: string
  fullName: string
  email: string
  role: 'STUDENT' | 'TUTOR' | 'ADMIN'
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = getAccessToken()
        if (!token) {
          setUser(null)
          setIsAuthenticated(false)
          setLoading(false)
          return
        }

        const res = await authFetch('/api/users/me')
        if (res.ok) {
          const userData = await res.json()
          setUser(userData)
          setIsAuthenticated(true)
        } else {
          setUser(null)
          setIsAuthenticated(false)
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        setUser(null)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  return { user, loading, isAuthenticated }
}
