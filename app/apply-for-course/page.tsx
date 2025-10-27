"use client"

import { useRouter, useSearchParams } from "next/navigation"; 
import { useEffect, useState } from "react";
import { authFetch, getAccessToken } from "@/lib/auth-client";

export default function ApplyForCourse() {
  const router = useRouter();
  const params = useSearchParams();
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [course, setCourse] = useState<any>(null)
  const [userEmail, setUserEmail] = useState<string>('')
  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('') // MM/YY
  const [cardCvv, setCardCvv] = useState('')
  const [saveCard, setSaveCard] = useState<boolean>(false)
  const courseId = params.get('courseId') || ''
  const amount = params.get('amount') || '0'

  useEffect(() => {
    if (courseId) {
      fetch(`/api/courses/${courseId}`)
        .then(res => res.json())
        .then(data => setCourse(data))
        .catch(() => setCourse(null))
    }
  }, [courseId])

  useEffect(()=>{
    if (!getAccessToken()) router.push('/signin')
  },[])

  // Load current user email and Paystack inline script for embedded checkout
  useEffect(()=>{ (async()=>{
    try { const res = await authFetch('/api/users/me'); if(res.ok){ const u = await res.json(); setUserEmail(u.email || '') } } catch {}
    // Inject Paystack script if not present
    if (!(window as any).PaystackPop) {
      const s = document.createElement('script')
      s.src = 'https://js.paystack.co/v1/inline.js'
      s.async = true
      document.body.appendChild(s)
    }
  })() }, [])

  const processPayment = async ()=>{
    try {
      setLoading(true); setError(null)
      // Ensure enrollment exists
      const enr = await authFetch('/api/enrollments', { method: 'POST', body: JSON.stringify({ courseId }) })
      if (!enr.ok) throw new Error((await enr.json()).error || 'Failed to enroll')
      const enrollment = await enr.json()
      // If free course, redirect straight to success page or course resume
      if (Number(amount) <= 0) {
        // Enrollment created already; route to course resume page
        window.location.assign(`/dashboard/resume-course/${enrollment.userId}`)
        return
      }
      // For paid, initialize Paystack; then prefer inline popup, fallback to redirect URL.
      const init = await authFetch('/api/payments/paystack/init', { method: 'POST', body: JSON.stringify({ enrollmentId: enrollment.id, amountNaira: Number(amount), saveCard }) })
      const data = await init.json()
      if (!init.ok) throw new Error(data?.error || 'Failed to init payment')
      const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY as string | undefined
      const paystackPop:any = (window as any).PaystackPop
      if (publicKey && paystackPop) {
        const handler = paystackPop.setup({
          key: publicKey,
          email: userEmail || data?.email || 'user@example.com',
          amount: Number(amount) * 100, // kobo
          ref: data?.reference,
          onClose: function(){ setLoading(false) },
          callback: function(){ window.location.assign('/payment-success') }
        })
        handler.openIframe()
      } else {
        window.location.href = data.authorizationUrl
      }
    } catch (e: any) {
      setError(e?.message || 'Payment error')
    } finally { setLoading(false) }
  }

  // Input formatters
  const handleCardNumberChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 19)
    const grouped = digits.match(/.{1,4}/g)?.join(' ') || ''
    setCardNumber(grouped)
  }
  const handleExpiryChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4)
    const mm = digits.slice(0, 2)
    const yy = digits.slice(2, 4)
    const formatted = yy ? `${mm}/${yy}` : mm
    setCardExpiry(formatted)
  }
  const handleCvvChange = (v: string) => {
    setCardCvv(v.replace(/\D/g, '').slice(0, 4))
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ga_save_card_pref')
      if (saved) setSaveCard(saved === 'true')
    } catch {}
  }, [])
  useEffect(() => {
    try { localStorage.setItem('ga_save_card_pref', String(saveCard)) } catch {}
  }, [saveCard])
  return (
    <>
      <div className="w-full max-w-6xl mx-auto px-6 mt-[20] mt-3">
        <div className="mt-5">
          <div className="flex gap-4">
            <div className="w-full md:w-8/12">
              <div className="benefit-table">
                <p className="benefit-title">Checkout</p>
                <span className="benefit-desc">Cart Type</span>
                <div className="flex gap-4 mt-4">
                  <div>
                    <img src="/images/paypal.png" className="payment-icons" />
                  </div>
                  <div>
                    <img src="/images/express.png" className="payment-icons" />
                  </div>
                  <div>
                    <img src="/images/visa.png" className="payment-icons" />
                  </div>
                </div>
                <div className="flex gap-4 mt-3">
                  <div>
                    <img src="/images/master.png" className="payment-icons" />
                  </div>
                  <div>
                    <img src="/images/web3.png" className="payment-icons" />
                  </div>
                </div>
                {/* Hide local payment form if course is free */}
                {Number(amount) > 0 && !loading && (
                <div className="card-box mt-5">
                  <form action="javascript:void(0)">
                    <div className="form-group">
                      <label htmlFor="card-name" className="card-label">Name on Card</label>
                      <input type="text" id="card-name" className="card-input mt-2" placeholder="Enter name on Card" value={cardName} onChange={(e)=> setCardName(e.target.value)} disabled={loading} />
                    </div>
                    <div className="form-group mt-3">
                      <label htmlFor="card-number" className="card-label">Card Number</label>
                      <input type="text" id="card-number" inputMode="numeric" className="card-input mt-2" placeholder="1234 5678 9012 3456" value={cardNumber} onChange={(e)=> handleCardNumberChange(e.target.value)} disabled={loading} />
                    </div>
                    <div className="form-group mt-3">
                      <div className="flex gap-3">
                        <div className="w-10/12">
                          <label htmlFor="card-exp-date" className="card-label">Expiration Date ( MM/YY )</label>
                          <input type="text" id="card-exp-date" inputMode="numeric" className="card-input mt-2" placeholder="MM/YY" value={cardExpiry} onChange={(e)=> handleExpiryChange(e.target.value)} disabled={loading} />
                        </div>
                        <div className="w-10/12">
                          <label htmlFor="card-cvv" className="card-label">CVC</label>
                          <input type="text" id="card-cvv" inputMode="numeric" className="card-input mt-2" placeholder="123" value={cardCvv} onChange={(e)=> handleCvvChange(e.target.value)} disabled={loading} />
                        </div>
                      </div>
                    </div>
                    <div className="form-group flex mt-3 gap-4">
                      <input type="checkbox" checked={saveCard} onChange={(e)=> setSaveCard(e.target.checked)} disabled={loading} />
                      <p className="card-label">Save my information for faster checkout</p>
                    </div>
                    <div className="mt-[70px]">
                      <div className="form-group">
                        <button type="button" onClick={processPayment} className="auth-btn" disabled={loading}>{loading? 'Redirecting...' : 'Confirm Payment'}</button>
                        {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                      </div>
                    </div>
                  </form>
                </div>
                )}
              </div>
            </div>
            <div className="w-full md:w-4/12">
              <div className="benefit-table">
                <p className="benefit-title">Summary</p>
                {course ? (
                  <div className="mt-4 flex">
                    <img src={(course.imageUrl || course.coverImage || course.thumbnailUrl || "/images/course-img.png")} className="related-course-img" />&nbsp;&nbsp;&nbsp;&nbsp;
                    <div>
                      <p className="course-tutor-name">{course.instructor?.user?.fullName || 'GLOXAD ACADEMY'}</p>
                      <p className="benefit-desc">{course.title}</p>
                      <span className="instructor-tc">
                        {course.currency === 'NGN' ? `₦${(course.priceCents / 100).toLocaleString()}` : `$${(course.priceCents / 100).toFixed(2)}`}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 flex">
                    <img src="/images/how-it-works.png" className="related-course-img" />&nbsp;&nbsp;&nbsp;&nbsp;
                    <div>
                      <p className="course-tutor-name">GLOXAD ACADEMY</p>
                      <p className="benefit-desc">Course Title</p>
                      <span className="instructor-tc">Loading...</span>
                    </div>
                  </div>
                )}
                <div className="total-box mt-5">
                  <div className="flex">
                    <p className="card-label">Subtotal</p>
                    <div className="ml-auto">
                      <p>
                        {course ? (
                          course.currency === 'NGN' ? `₦${(course.priceCents / 100).toLocaleString()}` : `$${(course.priceCents / 100).toFixed(2)}`
                        ) : (
                          'Loading...'
                        )}
                      </p>
                    </div>
                  </div>
                  <hr style={{color: '#DCDCDC'}} className="mt-3" />
                  <div className="flex mt-3">
                    <p className="card-label">Coupon Discount</p>
                    <div className="ml-auto">
                      <p>0%</p>
                    </div>
                  </div>
                  <hr style={{color: '#DCDCDC'}} className="mt-3" />
                  <div className="flex mt-3">
                    <p className="card-label">TAX</p>
                    <div className="ml-auto">
                      <p>0%</p>
                    </div>
                  </div>
                  <hr style={{color: '#DCDCDC'}} className="mt-3" />
                  <div className="flex mt-3">
                    <p className="card-label">Total</p>
                    <div className="ml-auto">
                      <p>
                        {course ? (
                          course.currency === 'NGN' ? `₦${(course.priceCents / 100).toLocaleString()}` : `$${(course.priceCents / 100).toFixed(2)}`
                        ) : (
                          'Loading...'
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
    
  );
}
