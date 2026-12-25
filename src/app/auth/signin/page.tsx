"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { useArka } from "@/lib/store";

export default function SignInPage() {
  const router = useRouter();
  const { notify } = useArka();
  const [identifier, setIdentifier] = useState("ali.demo@arka.ir");
  const [password, setPassword] = useState("••••••••");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    notify("ورود دمو با موفقیت انجام شد.", "success");
    router.push("/panel");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-10">
      <div className="surface-card w-full max-w-md rounded-2xl p-6 md:p-8">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <ArkaLogo />
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-buy-soft)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--accent-buy)]">
            <ShieldCheck className="h-3 w-3" />
            HttpOnly Cookie Ready
          </span>
        </div>

        <h1 className="text-[20px] font-bold">ورود به حساب آرکا</h1>
        <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
          نشست کاربری در نسخه عملیاتی صرفاً با کوکی امن و تایید دومرحله‌ای مدیریت می‌شود.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">
              ایمیل یا شماره موبایل
            </label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none focus:border-[var(--border-strong)]"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <label className="text-[var(--text-subtle)]">رمز عبور</label>
              <Link href="/auth/forgot" className="text-[var(--accent-buy)] hover:underline">
                فراموشی رمز؟
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none focus:border-[var(--border-strong)]"
            />
          </div>

          <button type="submit" className="btn-primary flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-[14px] font-semibold">
            ورود به پنل کاربری
            <ArrowLeft className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[var(--border-hairline)] pt-5">
          <Link
            href="/panel"
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 text-center text-[12px] font-medium hover:border-[var(--border-strong)]"
          >
            دموی کاربر
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-[var(--accent-gold)]/30 bg-[var(--accent-gold-soft)] py-2 text-center text-[12px] font-medium text-[var(--accent-gold)]"
          >
            دموی مدیریت
          </Link>
        </div>

        <p className="mt-5 text-center text-[12px] text-[var(--text-subtle)]">
          حساب کاربری ندارید؟{" "}
          <Link href="/auth/signup" className="font-medium text-[var(--text-main)] underline">
            ثبت‌نام سریع
          </Link>
        </p>
      </div>
    </div>
  );
}
