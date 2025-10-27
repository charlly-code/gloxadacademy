"use client"
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
 
 export default function VerifyEmail() {
  const [otp, setOtp] = useState(Array(6).fill(""));
   const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState<string | null>(null);
 
   const router = useRouter();
 
   const handleChange = (value: string, index: number) => {
     if (/^\d?$/.test(value)) {
       const newOtp = [...otp];
       newOtp[index] = value;
       setOtp(newOtp);
 
       if (value && index < otp.length - 1) {
         inputRefs.current[index + 1]?.focus();
       }
     }
   };
 
   const handleKeyDown = (
     e: React.KeyboardEvent<HTMLInputElement>,
     index: number
   ) => {
     if (e.key === "Backspace" && !otp[index] && index > 0) {
       inputRefs.current[index - 1]?.focus();
     }
   };
 
   const verifyAccount = async () => {
       const token = otp.join('');
       if (token.length < otp.length) { setError('Please enter the full code'); return; }
       try {
         setLoading(true); setError(null);
         const res = await fetch('/api/auth/verify-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
         const data = await res.json();
         if (!res.ok) throw new Error(data?.error || 'Verification failed');
         router.push('/verified');
       } catch (e:any) { setError(e?.message || 'Failed'); } finally { setLoading(false) }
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
                     <img src="images/verify/mail.png" className="auth-msg-icon" />
                     <h4 className="auth-page-title text-center mt-4">Verify your email.</h4>
                     <p className="auth-desc">Please enter the verification code sent to mich******@gmail.com</p>
                     <form className="auth-form mt-4">
                       <div className="form-group flex justify-center mt-3">
                         {otp.map((digit, index) => (
                           <input
                             key={index}
                             type="text"
                             value={digit}
                             maxLength={1}
                             onChange={(e) => handleChange(e.target.value, index)}
                             onKeyDown={(e) => handleKeyDown(e, index)}
                             ref={(el) => {
                               inputRefs.current[index] = el;
                             }}
                             className="verify-input"
                           />
                         ))}
                       </div>
                       <div className="mt-5">
                         <div className="form-group">
                           <button type="button" className="auth-btn" onClick={verifyAccount} disabled={loading}>{loading ? 'Verifying...' : 'Verify Email'}</button>
                         </div>
                         {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
                       </div>
                       <div className="mt-5">
                         <div className="form-group text-center">
                           <p className="form-label">Didn’t receive code? <Link href="#" className="auth-link"> Resend Code</Link></p>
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
