"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from 'react';
import { authFetch } from '@/lib/auth-client';

export default function ResetPasswordSuccess() {
  const router = useRouter();
  useEffect(()=>{ (async()=>{ try{ await authFetch('/api/auth/logout', { method: 'POST' }) } catch{} })(); const t = setTimeout(()=> router.push('/signin'), 2000); return ()=> clearTimeout(t) },[router])

  const proceed = () => {
      router.push('/')
  }
  return (
    <>
        <div className="w-full max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1 */}
                <div className="p-4">
                  <img src="images/forgot-password/image.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded pt-[150px]">
                  <div className="signup-form">
                    <img src="images/verify/verified.png" className="auth-msg-icon" />
                    <h4 className="auth-page-title text-center mt-4">Password Reset Successful</h4>
                    <p className="auth-desc">Your password has been successfully rest. You can now login</p>
                    <form className="auth-form mt-4">
                      <div className="mt-5">
                        <div className="form-group">
                          <button type="button" className="auth-btn" onClick={proceed}>Continue to login</button>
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
