"use client";

import React, { useState } from "react";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { FaUser } from "react-icons/fa";
import { HiOutlineLockClosed } from "react-icons/hi2";
import { MdArrowForward, MdEvent } from "react-icons/md";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { userUserServices } from "@/services/userServices";
import Logo from "@/public/assets/logo/dnklogo_1.webp";

const EventLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errMessage, setErrMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { loginUser } = userUserServices();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrMessage("");
    setLoading(true);

    try {
      const data = { email: username, password };
      const response = await loginUser(data);

      if (response?.sucess) {
        localStorage.setItem("login", true);
        router.push("/roadshow");
      } else {
        setErrMessage(response?.data?.message || "Invalid email or password.");
      }
    } catch (err) {
      setErrMessage(
        err?.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#070C16] px-4 py-12">
      {/* Ambient glows & subtle grid */}
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-teal-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#CE8745]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:28px_28px] opacity-30"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-[420px]">
        {/* Brand */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <Image src={Logo} alt="DNK Real Estate" className="w-[140px]" priority />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-300">
            <MdEvent className="text-xs" /> Roadshow Portal
          </span>
        </div>

        {/* Auth Card */}
        <div className="rounded-3xl border border-white/10 bg-[#0F172A]/85 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <h1 className="mb-1 text-center text-xl font-bold tracking-tight text-white">
            Sign in to Roadshow Console
          </h1>
          <p className="mb-6 text-center text-sm text-slate-400">
            Manage events, registrations, invitations &amp; meetings
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email / Username */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Email or Username
              </label>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 transition-all focus-within:border-teal-500/70 focus-within:ring-4 focus-within:ring-teal-500/15">
                <FaUser className="shrink-0 text-sm text-slate-500" />
                <input
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="you@dnkre.com"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-teal-400 transition-colors hover:text-teal-300"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2.5 transition-all focus-within:border-teal-500/70 focus-within:ring-4 focus-within:ring-teal-500/15">
                <HiOutlineLockClosed className="shrink-0 text-base text-slate-500" />
                <input
                  className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="shrink-0 text-slate-500 transition-colors hover:text-white"
                  tabIndex={-1}
                >
                  {showPass ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
            </div>

            {/* Error Alert */}
            {errMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300"
              >
                {errMessage}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/30 transition-all hover:from-teal-500 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In <MdArrowForward className="text-base" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.08] pt-4 text-center">
            <Link
              href="/admin"
              className="text-xs font-medium text-slate-400 transition-colors hover:text-white"
            >
              Looking for the Website CMS? Go to Admin Login →
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-slate-500">
          DNK Real Estate LLC · Roadshow &amp; Events Suite
        </p>
      </div>
    </div>
  );
};

export default EventLogin;
