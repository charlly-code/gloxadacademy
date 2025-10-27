"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { setTokens } from "@/lib/auth-client";
import { useAuth } from "@/lib/useAuth";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function Signin() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user, loading: authLoading, isAuthenticated } = useAuth()

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      // Redirect based on user role
      if (user.role === 'TUTOR') {
        router.push('/dashboard/tutor')
      } else if (user.role === 'ADMIN') {
        router.push('/dashboard/admin')
      } else {
        router.push('/dashboard')
      }
    }
  }, [authLoading, isAuthenticated, user, router])

  // Show loading while checking authentication
  if (authLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Checking authentication...</p>
          </div>
        </div>
      </div>
    )
  }

  // Don't render the signin form if user is already authenticated
  if (isAuthenticated) {
    return null
  }

  const signIn = async () => {
    try {
      setLoading(true); setError(null)
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Invalid credentials')
      setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
      
      // Redirect based on user role
      if (data.user?.role === 'TUTOR') {
        router.push('/dashboard/tutor')
      } else if (data.user?.role === 'ADMIN') {
        router.push('/dashboard/admin')
      } else {
        router.push('/dashboard')
      }
    } catch (e: any) {
      setError(e?.message || 'Failed to sign in')
    } finally { setLoading(false) }
  }
  return (
    <>
        <div className="w-full max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1: Hidden on mobile, visible on md+ */}
                <div className="p-4 hidden md:block">
                  <img src="images/signin/image.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded">
                  <div className="signup-form">
                    <h4 className="auth-page-title text-center mt-4">Welcome Back! Sign in to Continue.</h4>
                    <form className="auth-form mt-4">
                      <div className="form-group mt-3">
                        <label className="form-label">Email address</label>
                        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" className="form-input" placeholder="Enter Email address" />
                      </div>
                      <div className="form-group mt-3">
                        <label className="form-label">Password</label>
                        <input value={password} onChange={e=>setPassword(e.target.value)} type={showPassword ? "text" : "password"} className="form-input pr-[40px]" placeholder="Enter Password" />
                        <div onClick={() => setShowPassword((prev) => !prev)} className="flex justify-end icon-up">
                          <img src={
                            showPassword
                              ? "images/sign-up/show.png"
                              : "images/sign-up/hide.png"
                          } className="hide-icon" />
                        </div> 
                      </div>
                      <div className="mt-5">
                        <div className="form-group flex gap-4">
                          <input type="checkbox" />
                          <p className="form-label">Remember me</p>
                          <div className="ml-auto">
                            <Link href="/forgot-password" className="auth-link text-[#030069]">Forgot password?</Link>
                          </div>
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group">
                          <button type="button" className="auth-btn" disabled={loading} onClick={signIn}>{loading? 'Signing in...' : 'Sign in'}</button>
                          {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group">
                          <p className="form-label">Don’t have an account? <Link href="#" className="auth-link">Sign Up</Link></p>
                        </div>
                      </div>
                      <div className="flex mt-5">
                        <div className="divider"></div> 
                        <div className="divide-or"><span>Or</span></div>
                        <div className="divider"></div>
                      </div>
                      <div className="mt-5">
                        <GoogleAuthButton role="STUDENT" text="Continue with Google" />
                        <div className="form-group mt-3">
                          <button type="button" className="auth-btn-2" disabled>
                            <img src="images/sign-up/apple.png" alt="" /> 
                            <span>Continue with Apple</span>
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>

            </div>
        </div>


    </> 
    
  );
}
