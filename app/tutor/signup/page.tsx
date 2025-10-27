"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { setTokens } from "@/lib/auth-client";
import { useAuth } from "@/lib/useAuth";
import GoogleAuthButton from "@/components/GoogleAuthButton";
export default function Signup() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [expertise, setExpertise] = useState("")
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

  // Don't render the signup form if user is already authenticated
  if (isAuthenticated) {
    return null
  }

  const createAccount = async ()=>{
    try {
      setLoading(true); setError(null)
      const res = await fetch('/api/auth/register-tutor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fullName, email, expertise, password }) })
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to register')
      
      // Redirect to email verification page
      router.push('/tutor/verify-email')
    } catch (e: any) {
      setError(e?.message || 'Failed to register')
    } finally { setLoading(false) }
  }
  return (
    <>
        <div className="w-full max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1: Hidden on mobile, visible on md+ */}
                <div className="p-4 hidden md:block">
                  <img src="/images/sign-up/image-2.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded">
                  <div className="flex justify-center">
                    <div className="tab-wrapper justify-center">
                      <div onClick={()=>router.push('/signup')} className="inactive-tab-btn">
                        <p>Student</p>
                      </div>
                      <div onClick={()=>router.push('/tutor/signup')} className="tab-button">
                        <p>Tutor</p>
                      </div>
                    </div>
                  </div>
                  <div className="signup-form">
                    <h4 className="auth-page-title text-center mt-4">Share Your Knowledge & Earn!</h4>
                    <form className="auth-form mt-4">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input value={fullName} onChange={e=>setFullName(e.target.value)} type="text" className="form-input" placeholder="Enter Full Name" />
                      </div>
                      <div className="form-group mt-3">
                        <label className="form-label">Email address</label>
                        <input value={email} onChange={e=>setEmail(e.target.value)} type="email" className="form-input" placeholder="Enter Email address" />
                      </div>
                      <div className="form-group mt-3 relative">
                        <label className="form-label">Area of Expertise</label>
                        <select value={expertise} onChange={e=>setExpertise(e.target.value)} className="form-input pr-10 appearance-none">
                          <option value="">Select expertise</option>
                          <option value="Design">Design</option>
                          <option value="Development">Development</option>
                          <option value="Data">Data</option>
                        </select>
                        <div className="pointer-events-none absolute right-3 top-9 flex items-center">
                          <img src="/images/arrow-down.png" className="w-4 h-4" />
                        </div>
                      </div>
                      <div className="form-group mt-3">
                        <label className="form-label">Password</label>
                        <input value={password} onChange={e=>setPassword(e.target.value)} type={showPassword ? "text" : "password"} className="form-input pr-[40px]" placeholder="Enter Password" />
                        <div onClick={() => setShowPassword((prev) => !prev)} className="flex justify-end icon-up">
                          <img src={
                            showPassword
                              ? "/images/sign-up/show.png"
                              : "/images/sign-up/hide.png"
                          } className="hide-icon" />
                        </div>  
                      </div>
                      <div className="form-group mt-3">
                        <label className="form-label">Confirm Password</label>
                        <input type={showPassword ? "text" : "password"} className="form-input pr-[40px]" placeholder="Confirm Password" />
                        <div onClick={() => setShowPassword((prev) => !prev)} className="flex justify-end icon-up">
                          <img src={
                            showPassword
                              ? "/images/sign-up/show.png"
                              : "/images/sign-up/hide.png"
                          } className="hide-icon" />
                        </div>  
                      </div>
                      <div className="mt-5">
                        <div className="form-group flex gap-4">
                          <input type="checkbox" />
                          <p className="form-label">By signing up you agree to our Terms and conditions and Privacy policy.</p>
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group">
                          <button type="button" className="auth-btn" onClick={createAccount} disabled={loading}>{loading? 'Creating...' : 'Create account'}</button>
                          {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group">
                          <p className="form-label">Already have an account? <Link href="/signin" className="auth-link">Sign in</Link></p>
                        </div>
                      </div>
                      <div className="flex mt-5">
                        <div className="divider"></div> 
                        <div className="divide-or"><span>Or</span></div>
                        <div className="divider"></div>
                      </div>
                      <div className="mt-5">
                        <GoogleAuthButton role="TUTOR" text="Continue with Google" />
                        <div className="form-group mt-3">
                          <button type="button" className="auth-btn-2" disabled>
                            <img src="/images/sign-up/apple.png" alt="" /> 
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
