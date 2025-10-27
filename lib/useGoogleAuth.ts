import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { setTokens } from '@/lib/auth-client'

export const useGoogleAuth = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const signInWithGoogle = async (role: 'STUDENT' | 'TUTOR' = 'STUDENT') => {
    try {
      setLoading(true)
      setError(null)

      // Check if Google Client ID is configured
      if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
        throw new Error('Google OAuth is not configured. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables.')
      }

      // Load Google API
      if (!window.google) {
        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
        document.head.appendChild(script)
        
        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = () => reject(new Error('Failed to load Google API'))
        })
      }

      // Initialize Google Sign-In
      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: async (response: any) => {
          try {
            // Decode the JWT token
            const payload = JSON.parse(atob(response.credential.split('.')[1]))
            
            // Send to our API
            const res = await fetch('/api/auth/google', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: payload.email,
                name: payload.name,
                picture: payload.picture,
                role
              })
            })

            const data = await res.json()
            
            if (!res.ok) {
              throw new Error(data.error || 'Google authentication failed')
            }

            // Set tokens directly from Google auth response
            setTokens({
              accessToken: data.accessToken,
              refreshToken: data.refreshToken
            })
            
            // Redirect based on role
            if (data.user?.role === 'TUTOR') {
              router.push('/dashboard/tutor')
            } else if (data.user?.role === 'ADMIN') {
              router.push('/dashboard/admin')
            } else {
              router.push('/dashboard')
            }
          } catch (err: any) {
            setError(err.message || 'Google authentication failed')
          } finally {
            setLoading(false)
          }
        }
      })

      // Trigger the Google Sign-In popup
      window.google.accounts.id.prompt()

    } catch (err: any) {
      setError(err.message || 'Failed to initialize Google authentication')
      setLoading(false)
    }
  }

  return {
    signInWithGoogle,
    loading,
    error
  }
}
