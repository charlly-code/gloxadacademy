"use client"

import { useRouter, useSearchParams } from "next/navigation"; 
import { useEffect, useState } from "react";
import { authFetch } from '@/lib/auth-client';

export default function PaymentSuccess() {
  const router = useRouter();
  const params = useSearchParams();
  const reference = params.get('reference') || '';
  const enrollmentId = params.get('enrollmentId') || '';
  const [verifying, setVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(()=>{ (async()=>{ try { setVerifying(true); setError(null); if (reference) { await authFetch('/api/payments', { method: 'PATCH', body: JSON.stringify({ reference, status: 'SUCCESS' }) }); } } catch (e:any) { setError(e?.message || 'Verification failed'); } finally { setVerifying(false) } })() },[reference])
  const proceed = ()=>{
    if (enrollmentId) router.push(`/dashboard/resume-course/${enrollmentId}`); else router.push('/dashboard/my-courses');
  }
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mt-5 mt-3">
        <div className="flex justify-center items-center">
          <div className="w-6/12 text-center">
            <img src="/images/success.png" className="success-img ml-auto mr-auto" />
            <div>
              <p className="success-title">Payment Successful!</p>
              <p className="success-desc">{verifying ? 'Verifying your payment...' : (error ? 'Payment verified with warnings.' : 'Your transaction was confirmed successfully.')}</p>
              <div className="mt-[70px] mb-[70px]">
                <div className="form-group">
                  <button type="button" onClick={proceed} className="auth-btn" disabled={verifying}>{verifying ? 'Please wait...' : 'Continue'}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
    
  );
}
