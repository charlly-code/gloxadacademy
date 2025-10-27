"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ResetPassword() {
  const router = useRouter();
  const params = useSearchParams();
  const [showPassword, setShowPassword] = useState(false); // ✅ FIXED: Now inside the component
  const [token, setToken] = useState(params.get('token') || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetPassword = async () => {
    if (!password || password !== confirmPassword) { setError('Passwords do not match'); return; }
    try {
      setLoading(true); setError(null);
      const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to reset');
      router.push("/reset-password-success");
    } catch (e:any) { setError(e?.message || 'Failed'); } finally { setLoading(false) }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-[60px] pb-[60px]">
        {/* Column 1 */}
        <div className="p-4">
          <img
            src="images/forgot-password/image.png"
            className="auth-page-banner"
            alt="Gloxad signup banner"
          />
        </div>

        {/* Column 2 */}
        <div className="p-4 rounded pt-[150px]">
          <div className="signup-form">
            <h4 className="auth-page-title text-center mt-4">
              Reset your Password
            </h4>
            <p className="auth-desc">
              Enter a new password for your account
            </p>

            <form className="auth-form mt-4">
              {/* Token (auto-filled from URL if present) */}
              {!(params.get('token')) && (
                <div className="form-group mt-3">
                  <label className="form-label">Reset Token</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Paste the reset token from your email"
                    value={token}
                    onChange={(e)=>setToken(e.target.value)}
                  />
                </div>
              )}
              {/* Password */}
              <div className="form-group mt-3 relative">
                <label className="form-label">Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input pr-[40px]"
                  placeholder="Enter Password"
                  value={password}
                  onChange={(e)=>setPassword(e.target.value)}
                />
                <div
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-9 cursor-pointer"
                >
                  <img
                    src={
                      showPassword
                        ? "images/sign-up/show.png"
                        : "images/sign-up/hide.png"
                    }
                    className="hide-icon w-5 h-5"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div className="form-group mt-3 relative">
                <label className="form-label">Confirm Password</label>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input pr-[40px]"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e)=>setConfirmPassword(e.target.value)}
                />
                <div
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-9 cursor-pointer"
                >
                  <img
                    src={
                      showPassword
                        ? "images/sign-up/show.png"
                        : "images/sign-up/hide.png"
                    }
                    className="hide-icon w-5 h-5"
                  />
                </div>
              </div>

              {/* Reset Button */}
              <div className="mt-5">
                <button
                  type="button"
                  className="auth-btn"
                  onClick={resetPassword}
                  disabled={loading}
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
                {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
              </div>

              {/* Back to Login */}
              <div className="mt-5 text-center">
                <Link href="/signin" className="auth-link">
                  Back to login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
