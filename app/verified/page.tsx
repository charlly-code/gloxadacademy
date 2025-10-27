"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from 'react';
import { authFetch } from '@/lib/auth-client';

export default function Verified() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  useEffect(()=>{ (async()=>{ try{ const res = await authFetch('/api/users/me'); const me = res.ok ? await res.json() : null; if (me) { setName(me.fullName || ''); setRole(me.role || ''); } } catch{} })() },[])

  const proceed = () => {
      if (role === 'ADMIN') router.push('/dashboard/admin'); else if (role === 'TUTOR') router.push('/dashboard/tutor'); else router.push('/dashboard');
  }
  return (
    <>
        <div className="w-full max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
                {/* Column 1 */}
                <div className="p-4">
                  <img src="images/sign-up/image.png" className="auth-page-banner" alt="Gloxad signup banner" />
                </div>

                {/* Column 2 */}
                <div className="p-4 rounded pt-[150px]">
                  <div className="signup-form">
                    <img src="images/verify/verified.png" className="auth-msg-icon" />
                    <h4 className="auth-page-title text-center mt-4">Email Verified</h4>
                    <p className="auth-desc">{name ? `${name}, ` : ''}Your email has been successfully verified. You're all set to continue!</p>
                    <form className="auth-form mt-4">
                      <div className="mt-5">
                        <div className="form-group">
                          <button type="button" className="auth-btn" onClick={proceed}>Proceed</button>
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
