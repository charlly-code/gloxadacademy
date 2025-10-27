"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const sendResetLink = async () => {
      try {
        setLoading(true); setError(null);
        const res = await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Failed to send reset link');
        setSent(true);
        router.push('/verify-reset');
      } catch (e:any) { setError(e?.message || 'Failed'); } finally { setLoading(false) }
  }
  return (
    <>
        <div className="w-full max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1: Hidden on mobile, visible on md+ */}
                <div className="p-4 hidden md:block">
                  <img src="images/forgot-password/image.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded md:pt-[150px]">
                  <div className="signup-form">
                    <h4 className="auth-page-title text-center mt-4">Forgot Your Password?</h4>
                    <p className="auth-desc">Kindly enter your email.We’ll send you a password reset link.</p>
                    <form className="auth-form mt-4">
                      <div className="form-group mt-3">
                        <label className="form-label">Email address</label>
                        <input type="email" className="form-input" placeholder="Enter Email address" value={email} onChange={(e)=>setEmail(e.target.value)} />
                        <div className="flex justify-end icon-up">
                          <img src="images/message-icon.png" className="hide-icon" />
                        </div> 
                      </div>
                      <div className="mt-5">
                        <div className="form-group">
                          <button type="button" className="auth-btn" onClick={sendResetLink} disabled={loading || !email}>{loading ? 'Sending...' : 'Send Reset Link'}</button>
                        </div>
                        {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                      </div>
                      <div className="mt-5">
                        <div className="form-group text-center">
                          <Link href="/signin" className="auth-link">Back to login</Link>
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
