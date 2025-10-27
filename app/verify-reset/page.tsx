"use client"
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";

export default function VerifyReset() {
  const [otp, setOtp] = useState(Array(5).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const router = useRouter();
  const params = useSearchParams();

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

  const resetPassword = () => {
      const token = otp.join('');
      if (token.length < otp.length) return;
      router.push(`/reset-password?token=${encodeURIComponent(token)}`)
  }
  const resendCode = async () => {
      try {
        // If email is passed in URL we will use it; otherwise no-op client placeholder
        const email = params.get('email') || ''
        if (!email) return; // avoid accidental spam; require email context
        await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) })
      } catch {}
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
                    <img src="images/verify/mail.png" className="auth-msg-icon" />
                    <h4 className="auth-page-title text-center mt-4">Password Reset</h4>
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
                          <button type="button" className="auth-btn" onClick={resetPassword}>Continue</button>
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group text-center">
                          <p className="form-label">Didn’t receive code? <a onClick={resendCode} className="auth-link" href="javascript:void(0)"> Resend Code</a></p>
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="form-group text-center">
                          <Link href="/signin" className="auth-link"> Back to login </Link>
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
