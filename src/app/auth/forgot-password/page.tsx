'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-lg border border-slate-200 p-8 text-center">
        <h1 className="text-2xl font-extrabold text-[#06295c] mb-2">Reset Password</h1>
        <p className="text-sm text-slate-500 mb-6">Enter your email and we&apos;ll send you instructions to reset your password.</p>

        {submitted ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-medium">
            If an account exists with {email}, password reset instructions have been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#06295c]"
                placeholder="you@example.com"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#06295c] text-white py-3 rounded-xl font-bold hover:bg-blue-900 transition shadow-md"
            >
              Send Reset Instructions
            </button>
          </form>
        )}

        <div className="mt-6">
          <Link href="/auth/login" className="text-sm text-blue-600 font-semibold hover:underline">
            &larr; Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}