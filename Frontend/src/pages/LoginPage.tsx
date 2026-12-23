
import React, { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000/api/v1/auth";

const LoginPage: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password and Reset Password states
  const [pageMode, setPageMode] = useState<"auth" | "forgot" | "reset">(
    () =>
      new URLSearchParams(window.location.search).has("token")
        ? "reset"
        : "auth"
  );

  const [forgotEmail, setForgotEmail] = useState("");
  const [resetToken, setResetToken] = useState(
    new URLSearchParams(window.location.search).get("token") || ""
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [tokenChecking, setTokenChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";

      const payload = isRegister
        ? {
          full_name: fullName,
          email: email,
          password: password,
        }
        : {
          email: email,
          password: password,
        };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      if (isRegister) {
        setSuccess("Registration successful! Please login now.");
        setIsRegister(false);
        setFullName("");
        setPassword("");
      } else {
        // Save the access token after successful login
        localStorage.setItem("access_token", data.access_token);

        setSuccess("Login successful!");

        // Change this path to your actual dashboard route if needed
        window.location.href = "/dashboard";
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Verify reset token when Reset Password page opens
  useEffect(() => {
    if (pageMode !== "reset") return;

    if (!resetToken) {
      setError("Reset token is missing. Please request a new reset link.");
      return;
    }

    const verifyToken = async () => {
      setTokenChecking(true);
      setError("");
      setSuccess("");

      try {
        const response = await fetch(
          `${API_URL}/verify-reset-token?token=${encodeURIComponent(resetToken)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : "Invalid or expired reset link."
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to verify reset link."
        );
      } finally {
        setTokenChecking(false);
      }
    };

    verifyToken();
  }, [pageMode, resetToken]);

  // Forgot Password API
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: forgotEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to process your request."
        );
      }

      setSuccess(
        data.message ||
        "If an account exists with this email, a password reset link has been sent."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset Password API
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: resetToken,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Unable to reset password."
        );
      }

      setSuccess(
        data.message || "Password reset successfully! Please login."
      );

      setNewPassword("");
      setConfirmPassword("");
      setResetToken("");

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

      setPageMode("auth");
      setIsRegister(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="srcsp-auth-page">
      <style>{`
        html, body, #root {
          width: 100% !important;
          max-width: 100% !important;
          height: 100vh !important;
          height: 100dvh !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          text-align: left !important;
          overflow: hidden !important;
          background: #0b1220 !important;
        }

        .srcsp-auth-page,
        .srcsp-auth-page * {
          box-sizing: border-box;
        }

        .srcsp-auth-page {
          position: relative;
          width: 100%;
          height: 100vh;
          height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 16px;
          font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
          color-scheme: light;
          overflow: hidden;
          background: radial-gradient(circle at 18% 20%, rgba(37, 99, 235, 0.28), transparent 45%),
                      radial-gradient(circle at 82% 80%, rgba(14, 165, 233, 0.22), transparent 45%),
                      linear-gradient(145deg, #090f1d 0%, #0f1d38 50%, #13294b 100%);
        }

        .srcsp-bg-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px);
          background-size: 40px 40px;
          mask-image: radial-gradient(circle at center, black 45%, transparent 90%);
          pointer-events: none;
        }

        .srcsp-card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 430px;
          background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.9);
          border-radius: 22px;
          padding: 22px 30px 18px;
          box-shadow: 0 25px 60px -12px rgba(0, 0, 0, 0.45),
                      0 8px 20px -4px rgba(15, 23, 42, 0.2);
        }

        .srcsp-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 14px;
        }

        .srcsp-brand-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .srcsp-brand-icon {
          width: 38px;
          height: 38px;
          border-radius: 11px;
          background: linear-gradient(135deg, #2563eb, #06b6d4);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);
          flex-shrink: 0;
        }

        .srcsp-brand-name {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: 0.4px;
          color: #1d4ed8;
          line-height: 1.1;
        }

        .srcsp-brand-tag {
          font-size: 12.5px;
          color: #64748b;
          font-weight: 500;
        }

        .srcsp-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #f1f5f9;
          padding: 4px;
          border-radius: 12px;
          margin-bottom: 14px;
        }

        .srcsp-tab {
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 13.5px;
          font-weight: 600;
          padding: 9px 12px;
          border-radius: 9px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .srcsp-tab.active {
          background: #ffffff;
          color: #0f172a;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
        }

        .srcsp-card-header {
          margin-bottom: 14px;
        }

        .srcsp-title {
          font-size: 22px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 4px 0;
          letter-spacing: -0.02em;
        }

        .srcsp-description {
          font-size: 14px;
          color: #64748b;
          margin: 0;
          line-height: 1.5;
        }

        .srcsp-alert {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 11px;
          font-size: 13px;
          line-height: 1.4;
          margin-bottom: 12px;
          font-weight: 500;
        }

        .srcsp-alert-error {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #b91c1c;
        }

        .srcsp-alert-success {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
        }

        .srcsp-field {
          margin-bottom: 12px;
        }

        .srcsp-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #334155;
          margin-bottom: 5px;
        }

        .srcsp-input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .srcsp-input-icon {
          position: absolute;
          left: 13px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        .srcsp-input {
          width: 100%;
          height: 42px;
          padding: 0 42px 0 40px;
          background-color: #ffffff !important;
          color: #0f172a !important;
          border: 1.5px solid #cbd5e1;
          border-radius: 11px;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          color-scheme: light;
        }

        .srcsp-input::placeholder {
          color: #94a3b8;
          opacity: 1;
        }

        .srcsp-input:hover {
          border-color: #94a3b8;
        }

        .srcsp-input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
        }

        .srcsp-input:-webkit-autofill,
        .srcsp-input:-webkit-autofill:hover,
        .srcsp-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
          -webkit-text-fill-color: #0f172a !important;
          transition: background-color 5000s ease-in-out 0s;
        }

        .srcsp-eye-btn {
          position: absolute;
          right: 10px;
          background: transparent;
          border: none;
          color: #64748b;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          border-radius: 8px;
          transition: color 0.15s ease, background 0.15s ease;
        }

        .srcsp-eye-btn:hover {
          color: #0f172a;
          background: #f1f5f9;
        }

        .srcsp-hint {
          font-size: 12px;
          color: #64748b;
          margin-top: 5px;
        }

        .srcsp-submit-btn {
          width: 100%;
          height: 44px;
          margin-top: 4px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          color: #ffffff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 8px 20px -4px rgba(37, 99, 235, 0.45);
          transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
        }

        .srcsp-submit-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 12px 24px -4px rgba(37, 99, 235, 0.55);
        }

        .srcsp-submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .srcsp-submit-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .srcsp-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: srcsp-spin 0.7s linear infinite;
        }

        @keyframes srcsp-spin {
          to { transform: rotate(360deg); }
        }

        .srcsp-switch {
          text-align: center;
          margin-top: 14px;
          font-size: 13.5px;
          color: #64748b;
        }

        .srcsp-switch button {
          background: none;
          border: none;
          padding: 0;
          color: #2563eb;
          font-weight: 600;
          font-size: 13.5px;
          cursor: pointer;
        }

        .srcsp-switch button:hover {
          text-decoration: underline;
        }

        .srcsp-footer {
          text-align: center;
          color: #94a3b8;
          font-size: 12px;
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid #f1f5f9;
        }

        @media (max-width: 480px) {
          .srcsp-card {
            padding: 20px 18px 16px;
          }
        }

        @media (max-height: 680px) {
          .srcsp-card {
            padding: 18px 26px 14px;
          }
          .srcsp-brand {
            margin-bottom: 10px;
          }
          .srcsp-tabs {
            margin-bottom: 10px;
          }
          .srcsp-card-header {
            margin-bottom: 10px;
          }
          .srcsp-field {
            margin-bottom: 9px;
          }
          .srcsp-input {
            height: 38px;
          }
          .srcsp-submit-btn {
            height: 40px;
          }
          .srcsp-switch {
            margin-top: 10px;
          }
          .srcsp-footer {
            margin-top: 10px;
            padding-top: 10px;
          }
        }
      `}</style>

      <div className="srcsp-bg-grid" />

      <div className="srcsp-card">
        <div className="srcsp-brand">
          <div className="srcsp-brand-row">
            <div className="srcsp-brand-icon" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17h14v-5l-2-5H7L5 12v5z" />
                <circle cx="7.5" cy="17.5" r="1.5" />
                <circle cx="16.5" cy="17.5" r="1.5" />
                <path d="M5 12h14" />
              </svg>
            </div>
            <span className="srcsp-brand-name">SRSCP</span>
          </div>
          <div className="srcsp-brand-tag">Smart Ride-Sharing &amp; Carpooling Platform</div>
        </div>

        {/* FORGOT PASSWORD PAGE */}
        {pageMode === "forgot" && (
          <>
            <div className="srcsp-card-header">
              <h2 className="srcsp-title">Forgot Password?</h2>
              <p className="srcsp-description">
                Enter your registered email address. We will send you a password reset link.
              </p>
            </div>

            {error && (
              <div className="srcsp-alert srcsp-alert-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="srcsp-alert srcsp-alert-success" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleForgotPassword}>
              <div className="srcsp-field">
                <label className="srcsp-label" htmlFor="forgot-email">
                  Email Address
                </label>
                <input
                  id="forgot-email"
                  className="srcsp-input"
                  type="email"
                  placeholder="name@example.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="srcsp-submit-btn"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

            <div className="srcsp-switch">
              <button
                type="button"
                onClick={() => {
                  setPageMode("auth");
                  setError("");
                  setSuccess("");
                }}
              >
                Back to Login
              </button>
            </div>
          </>
        )}

        {/* RESET PASSWORD PAGE */}
        {pageMode === "reset" && (
          <>
            <div className="srcsp-card-header">
              <h2 className="srcsp-title">Reset Password</h2>
              <p className="srcsp-description">
                Enter your new password below.
              </p>
            </div>

            {tokenChecking && (
              <div className="srcsp-alert">
                Verifying your reset link...
              </div>
            )}

            {error && (
              <div className="srcsp-alert srcsp-alert-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="srcsp-alert srcsp-alert-success" role="status">
                {success}
              </div>
            )}

            {!tokenChecking && !error && (
              <form onSubmit={handleResetPassword}>
                <div className="srcsp-field">
                  <label className="srcsp-label" htmlFor="new-password">
                    New Password
                  </label>
                  <input
                    id="new-password"
                    className="srcsp-input"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>

                <div className="srcsp-field">
                  <label className="srcsp-label" htmlFor="confirm-password">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-password"
                    className="srcsp-input"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={8}
                    required
                  />
                </div>

                <div className="srcsp-hint">
                  Password must be at least 8 characters long.
                </div>

                <button
                  type="submit"
                  className="srcsp-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Updating..." : "Reset Password"}
                </button>
              </form>
            )}

            {error && (
              <div className="srcsp-switch">
                <button
                  type="button"
                  onClick={() => {
                    setPageMode("forgot");
                    setError("");
                    setSuccess("");
                  }}
                >
                  Request a new reset link
                </button>
              </div>
            )}
          </>
        )}

        {/* EXISTING LOGIN AND REGISTER PAGE */}
        {pageMode === "auth" && (
          <>
            <div className="srcsp-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                className={`srcsp-tab ${!isRegister ? "active" : ""}`}
                onClick={() => {
                  setIsRegister(false);
                  setError("");
                  setSuccess("");
                }}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={`srcsp-tab ${isRegister ? "active" : ""}`}
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                  setSuccess("");
                }}
              >
                Register
              </button>
            </div>

            <div className="srcsp-card-header">
              <h2 className="srcsp-title">
                {isRegister ? "Create an Account" : "Welcome Back"}
              </h2>
              <p className="srcsp-description">
                {isRegister
                  ? "Register to get started with your journey."
                  : "Login to continue to your SRSCP account."}
              </p>
            </div>

            {error && (
              <div className="srcsp-alert srcsp-alert-error" role="alert">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="srcsp-alert srcsp-alert-success" role="status">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <div className="srcsp-field">
                  <label className="srcsp-label" htmlFor="srcsp-fullname">
                    Full Name
                  </label>
                  <div className="srcsp-input-wrap">
                    <span className="srcsp-input-icon" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      id="srcsp-fullname"
                      className="srcsp-input"
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="srcsp-field">
                <label className="srcsp-label" htmlFor="srcsp-email">
                  Email Address
                </label>
                <div className="srcsp-input-wrap">
                  <span className="srcsp-input-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </span>
                  <input
                    id="srcsp-email"
                    className="srcsp-input"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="srcsp-field">
                <label className="srcsp-label" htmlFor="srcsp-password">
                  Password
                </label>
                <div className="srcsp-input-wrap">
                  <span className="srcsp-input-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </span>
                  <input
                    id="srcsp-password"
                    className="srcsp-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="srcsp-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {isRegister && (
                  <div className="srcsp-hint">
                    Must be at least 8 characters long.
                  </div>
                )}

                {!isRegister && (
                  <div style={{ textAlign: "right", marginTop: "-4px", marginBottom: "12px" }}>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotEmail(email);
                        setPageMode("forgot");
                        setError("");
                        setSuccess("");
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#2563eb",
                        fontSize: "13px",
                        fontWeight: 600,
                        cursor: "pointer",
                        padding: 0,
                      }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="srcsp-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="srcsp-spinner" aria-hidden="true" />
                    <span>Please wait...</span>
                  </>
                ) : isRegister ? (
                  "Create Account"
                ) : (
                  "Login"
                )}
              </button>
            </form>

            <div className="srcsp-switch">
              {isRegister
                ? "Already have an account? "
                : "Don't have an account? "}
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError("");
                  setSuccess("");
                }}
              >
                {isRegister ? "Login" : "Register"}
              </button>
            </div>
          </>
        )}

        <div className="srcsp-footer">
          © 2026 SRSCP. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
