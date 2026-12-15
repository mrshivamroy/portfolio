"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    document.title = "Reset Password | Shivam Roy";
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Reset your admin password for Shivam Roy's portfolio."
      );
    }
  }, []);

  const handleReset = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!password || !confirmPassword) {
      setStatus("Please fill both fields");
      return;
    }

    if (password !== confirmPassword) {
      setStatus("Passwords do not match");
      return;
    }

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setStatus("Password updated successfully. Redirecting...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setStatus(err.message || "Failed to reset password");
    }
  };

  if (!token) {
    return <p className="text-center mt-10">Invalid reset link.</p>;
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-700/70 rounded-2xl p-8 shadow-2xl">
        <h2 className="text-xl font-bold text-slate-50 mb-5 pb-3 border-b border-slate-700/60">
          Reset Password
        </h2>

        <form onSubmit={handleReset} className="space-y-4">
          <input
            type="password"
            placeholder="New Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-sky-400 transition-all"
            required
          />

          <input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            className="w-full bg-slate-950/70 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-sky-400 transition-all"
            required
          />

          <button
            type="submit"
            className="w-full px-4 py-3 text-sm font-semibold text-white rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 transition-all shadow-lg"
          >
            Reset Password
          </button>

          {status && <p className="text-sm text-sky-300 text-center mt-2">{status}</p>}
        </form>
      </div>
    </div>
  );
}
