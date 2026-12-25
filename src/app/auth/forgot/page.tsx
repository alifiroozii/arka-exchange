"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { useArka } from "@/lib/store";
import { sanitizeText } from "@/lib/security";

export default function ForgotPasswordPage() {
  const { notify } = useArka();
  const [identifier, setIdentifier] = useState("");
  const [sent, setSent] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-10">
      <div className="surface-card w-full max-w-md rounded-2xl p-6 md:p-8">
        <div className="mb-6">
          <Link href="/">
            <ArkaLogo />
          </Link>
        </div>
        <h1 className="text-[20px] font-bold">بازیابی رمز عبور</h1>
        <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
          پس از تغییر رمز عبور، برای محافظت از دارایی‌ها، برداشت به مدت ۲۴ ساعت قفل می‌شود.
        </p>
        {sent ? (
          <div className="mt-6 rounded-lg border border-[var(--accent-buy)]/40 bg-[var(--accent-buy-soft)] p-4 text-[13px] text-[var(--accent-buy)]">
            در صورت وجود حساب کاربری با این مشخصات، کد تایید بازیابی (دمو) ارسال می‌شود.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (cooldown > 0) return;
              const next = attempts + 1;
              setAttempts(next);
              if (next >= 5) {
                setCooldown(30);
                setAttempts(0);
                notify("محدودیت نرخ درخواست فعال شد؛ لطفاً ۳۰ ثانیه صبر کنید.", "warning");
                return;
              }
              if (!identifier.trim()) {
                notify("ایمیل یا شماره موبایل را وارد کنید.", "error");
                return;
              }
              setSent(true);
              notify("درخواست بازیابی ثبت شد (حالت دمو).", "info");
            }}
            className="mt-6 space-y-4"
          >
            <input
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(sanitizeText(e.target.value, 80))}
              placeholder="ایمیل یا شماره موبایل"
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
            <button
              type="submit"
              disabled={cooldown > 0}
              className="btn-primary w-full rounded-lg py-2.5 text-[14px] font-semibold disabled:opacity-50"
            >
              {cooldown > 0 ? `صبر کنید (${cooldown} ثانیه)` : "ارسال کد تایید"}
            </button>
          </form>
        )}
        <Link href="/auth/signin" className="mt-5 block text-center text-[12px] text-[var(--text-subtle)] hover:text-[var(--text-main)]">
          بازگشت به صفحه ورود
        </Link>
      </div>
    </div>
  );
}
