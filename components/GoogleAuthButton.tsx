'use client'

import { useGoogleAuth } from '@/lib/useGoogleAuth'

interface GoogleAuthButtonProps {
  role: 'STUDENT' | 'TUTOR'
  text?: string
  className?: string
  disabled?: boolean
}

export default function GoogleAuthButton({ 
  role, 
  text = 'Continue with Google', 
  className = 'auth-btn-2',
  disabled = false 
}: GoogleAuthButtonProps) {
  const { signInWithGoogle, loading, error } = useGoogleAuth()

  return (
    <div className="form-group">
      <button 
        type="button" 
        className={className} 
        onClick={() => signInWithGoogle(role)} 
        disabled={loading || disabled}
      >
        <img src="/images/sign-up/google-icon.png" alt="Google" /> 
        <span>{loading ? 'Signing in...' : text}</span>
      </button>
      {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
    </div>
  )
}
