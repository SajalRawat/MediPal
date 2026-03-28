"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Mail, Phone, ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase";

export default function SignupPage() {
  const [method, setMethod] = useState<"email" | "phone">("phone");
  const [value, setValue] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const opts = method === "phone"
        ? { phone: value }
        : { email: value };
      const { error: otpError } = await supabase.auth.signInWithOtp(opts);
      if (otpError) throw otpError;
      setOtpSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const opts = method === "phone"
        ? { phone: value, token: otp, type: "sms" as const }
        : { email: value, token: otp, type: "email" as const };
      const { error: verifyError } = await supabase.auth.verifyOtp(opts);
      if (verifyError) throw verifyError;
      window.location.href = "/onboarding";
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-50 via-white to-violet-50">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 shadow-lg shadow-primary/20">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome to MediPal
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Your AI-powered medical report companion
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          {!otpSent ? (
            <>
              {/* Method Toggle */}
              <div className="flex bg-slate-100 rounded-xl p-1 mb-6">
                <button
                  onClick={() => setMethod("phone")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${
                    method === "phone"
                      ? "bg-white shadow-sm text-primary"
                      : "text-slate-500"
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  Phone
                </button>
                <button
                  onClick={() => setMethod("email")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${
                    method === "email"
                      ? "bg-white shadow-sm text-primary"
                      : "text-slate-500"
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  Email
                </button>
              </div>

              <form onSubmit={handleSendOTP}>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  {method === "phone" ? "Phone Number" : "Email Address"}
                </label>
                <input
                  id="auth-input"
                  type={method === "phone" ? "tel" : "email"}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={
                    method === "phone" ? "+91 98765 43210" : "you@example.com"
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  required
                />
                <button
                  type="submit"
                  disabled={loading || !value}
                  className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Send OTP <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <p className="text-sm text-slate-600 mb-4">
                We sent a code to{" "}
                <span className="font-semibold text-slate-800">{value}</span>
              </p>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Enter OTP
              </label>
              <input
                id="otp-input"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                maxLength={6}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center text-lg tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                required
              />
              <button
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Verify & Continue <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full mt-2 py-2 text-sm text-muted hover:text-foreground transition"
              >
                Change {method === "phone" ? "number" : "email"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-muted mt-6">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-primary font-medium hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
