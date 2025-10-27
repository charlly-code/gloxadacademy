"use client"

import { useRouter, useSearchParams } from "next/navigation"; 
import { useEffect, useState } from "react";
import { authFetch } from '@/lib/auth-client';

export default function PaymentSuccess() {
  const router = useRouter();
  const params = useSearchParams();
  const message = params.get('message') || 'We couldn’t complete your payment.';
  const enrollmentId = params.get('enrollmentId') || '';
  const reference = params.get('reference') || '';

  useEffect(()=>{ (async()=>{ try { if (reference) { await authFetch('/api/payments', { method: 'PATCH', body: JSON.stringify({ reference, status: 'FAILED' }) }); } } catch {} })() },[reference])
  const retry = ()=>{
    if (enrollmentId) router.push(`/apply-for-course?courseId=${enrollmentId}`); else router.push("/apply-for-course");
  }
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mt-5 mt-3">
        <div className="flex justify-center items-center">
          <div className="w-6/12 text-center">
            <img src="/images/payment-fail.png" className="success-img ml-auto mr-auto" />
            <div>
              <p className="success-title">Transaction Failed</p>
              <p className="success-desc">{message} Please check your payment details and try again.</p>
              <div className="mt-[70px] mb-[70px]">
                <div className="form-group">
                  <button type="button" onClick={retry} className="auth-btn">RETRY</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
    
  );
}
