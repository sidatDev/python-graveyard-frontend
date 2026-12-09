// app\admin\login\page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { loginUser } from "@/services/auth";

const REMEMBERED_EMAIL_KEY = "remembered_admin_email";
const SESSION_SECONDS_DEFAULT = 21600; // 6 hours
const SESSION_SECONDS_REMEMBER = 2592000; // 30 days

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (savedEmail) {
      const frame = requestAnimationFrame(() => {
        setEmail(savedEmail);
        setRememberMe(true);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { access_token, user } = await loginUser({
        email,
        password,
        remember_me: rememberMe,
      });

      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }

      const maxAge = rememberMe ? SESSION_SECONDS_REMEMBER : SESSION_SECONDS_DEFAULT;
      document.cookie = `token=${access_token}; path=/; max-age=${maxAge}`;

      // For client-side UI only (Header, dashboard) — not used for route protection.
      const localStorageUser = {
        full_name: user.full_name,
        is_super_admin: user.is_super_admin,
        role_id: user.role_id,
      };
      localStorage.setItem("user", JSON.stringify(localStorageUser));

      if (user.is_super_admin) {
        router.push("/admin/super-admin/dashboard");
      } else {
        router.push("/admin/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT SIDE */}
        <div className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
          <div className="w-full max-w-md">

            <h1 className="text-3xl font-bold text-gray-900">
              Log In
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Login to your admin account
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-900"
                >
                  Email Address *
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 w-full rounded-xl border border-gray-200 px-4 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-gray-900"
                >
                  Password *
                </label>

                <div className="relative">

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 w-full rounded-xl border border-gray-200 px-4 pr-16 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>

                </div>
              </div>

              {/* REMEMBER ME */}
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 accent-black"
                  />
                  <span>Remember me (30 days)</span>
                </label>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-black font-medium text-white hover:bg-black/90 disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

            </form>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="relative hidden min-h-screen items-center justify-center p-8 lg:flex">

          <div className="relative h-full min-h-[600px] w-full overflow-hidden rounded-2xl">

            <Image
              src="/admin-login-bg.png"
              alt="Aerial view of the cemetery"
              fill
              priority
              className="object-cover"
            />

          </div>

        </div>

      </div>
    </main>
  );
}