"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "../../shared/api";

export default function SecurityLoginPage() {
  const router = useRouter();
  const authApiUrl = `${API_BASE_URL}/api/auth`;
  const showDemoCredentials = process.env.NODE_ENV !== "production";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("security_token");
    if (!token) return;

    fetch(`${authApiUrl}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.ok) {
          router.replace("/security");
        } else {
          localStorage.removeItem("security_token");
          localStorage.removeItem("security_user");
        }
      })
      .catch(() => {
        // Ignore network errors while checking existing session
      });
  }, [authApiUrl, router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${authApiUrl}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Invalid login credentials.");
      }

      localStorage.setItem("security_token", result.token);
      localStorage.setItem("security_user", JSON.stringify(result.user));
      router.replace("/security");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check if the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
        {/* Brand */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#527FA3] to-[#438F96] text-xl font-bold text-white shadow-sm">
            +
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Campus Shield
            </h1>
            <p className="text-xs text-slate-500">
              Security Response Portal
            </p>
          </div>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Security Officer Login
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to monitor and respond to campus emergency requests.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="security-username"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Username
            </label>
            <input
              id="security-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter security username"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="security-password"
              className="mb-1.5 block text-sm font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="security-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 pr-16 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#416B9B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#345780] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        {showDemoCredentials && (
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
                  Demo Credentials
                </p>
                <p className="mt-1 text-xs text-slate-700">
                  Username: <code className="font-semibold">security</code> ·
                  Password: <code className="font-semibold">security123</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUsername("security");
                  setPassword("security123");
                  setError("");
                }}
                className="shrink-0 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Fill
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <Link href="/" className="font-semibold hover:text-slate-800">
            ← Home Dashboard
          </Link>
          <Link href="/student" className="font-semibold hover:text-slate-800">
            Student Portal →
          </Link>
        </div>
      </div>
    </main>
  );
}
