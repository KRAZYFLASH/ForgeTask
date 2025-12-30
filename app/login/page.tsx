// app/login/page.tsx (Next.js App Router)
// Pastikan Tailwind sudah aktif.

import React from "react";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#fbf5ef]">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -right-24 top-24 h-64 w-64 rounded-full bg-gradient-to-br from-orange-400 via-pink-500 to-yellow-300 opacity-80 blur-[2px]" />
      <div className="pointer-events-none absolute left-20 top-24 h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 opacity-70" />
      <div className="pointer-events-none absolute left-40 top-44 h-6 w-6 rounded-full bg-gradient-to-br from-yellow-300 to-orange-500 opacity-70" />
      <div className="pointer-events-none absolute left-14 bottom-28 h-10 w-10 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 opacity-60" />

      <main className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4">
        {/* Top brand */}
        <div className="mb-8 flex flex-col items-center">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-block h-4 w-4 rounded-full bg-gradient-to-br from-orange-400 via-pink-500 to-yellow-300" />
            <span className="text-lg font-semibold text-gray-800">Task Forge</span>
          </div>
          <h1 className="text-center text-4xl font-extrabold tracking-tight text-gray-800">
            Welcome to Our Task Management Platform
          </h1>
        </div>

        {/* Login card */}
        <section className="w-full max-w-lg">
          <div className="rounded-xl bg-white/90 p-8 shadow-[0_18px_60px_rgba(0,0,0,0.12)] backdrop-blur">
            <form className="space-y-5">
              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-gray-400">
                    {/* user icon */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                    >
                      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
                      <path d="M4 20a8 8 0 0 1 16 0v1H4Z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    placeholder="Enter Your Email"
                    className="w-full rounded-md border border-gray-300 bg-white py-3 pl-12 pr-4 text-gray-800 placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-200"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-gray-400">
                    {/* lock icon */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="h-5 w-5"
                    >
                      <path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4Z" />
                    </svg>
                  </div>
                  <input
                    type="password"
                    placeholder="Enter Your Password"
                    className="w-full rounded-md border border-gray-300 bg-white py-3 pl-12 pr-4 text-gray-800 placeholder:text-gray-400 outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-200"
                  />
                </div>
              </div>

              {/* Button */}
              <button
                type="button"
                className="mt-2 w-full rounded-full bg-gradient-to-r from-green-500 to-green-600 py-3 font-semibold text-white shadow-[0_10px_25px_rgba(34,197,94,0.35)] transition hover:brightness-105 active:scale-[0.99]"
              >
                Sign in
              </button>

              {/* Links */}
              <div className="flex items-center justify-between pt-1 text-sm">
                <a
                  href="#"
                  className="font-medium text-blue-600 hover:underline"
                >
                  Don&apos;t have an account?
                </a>
                <a
                  href="#"
                  className="font-medium text-blue-600 hover:underline"
                >
                  Forgot password?
                </a>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
