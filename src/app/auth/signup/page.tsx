"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { useArka } from "@/lib/store";
import { evaluatePasswordStrength, sanitizeText } from "@/lib/security";
import { cn } from "@/lib/format";

export default function SignUpPage() {
  const router = useRouter();
  const { notify } = useArka();
  const [country, setCountry] = useState("IR");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [refCode, setRefCode] = useState("arka73");

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile.trim()) {
      notify("وارد کردن شماره موبایل یا ایمیل الزامی است.", "error");
      return;
    }
    if (!strength.valid) {
      notify(`رمز عبور قوی نیست: ${strength.missing.join("، ")}`, "error");
      return;
    }
    notify("ثبت‌نام دمو انجام شد؛ به مرحله احراز هویت جیبیت منتقل می‌شوید.", "success");
    router.push("/panel/account");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] px-4 py-10">
      <div className="surface-card w-full max-w-md rounded-2xl p-6 md:p-8">
        <div className="mb-6">
          <Link href="/">
            <ArkaLogo />
          </Link>
        </div>
        <h1 className="text-[20px] font-bold">ایجاد حساب کاربری آرکا</h1>
        <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
          احراز هویت پایه از طریق جیبیت (FourFactor) در کمتر از ۳ دقیقه.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">کشور محل سکونت</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            >
              <option value="IR">ایران (کاوه‌نگار + جیبیت)</option>
              <option value="CA">کانادا (Twilio + Plaid)</option>
              <option value="OTHER">سایر کشورها (Twilio)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">شماره موبایل یا ایمیل</label>
            <input
              autoComplete="username"
              value={mobile}
              onChange={(e) => setMobile(sanitizeText(e.target.value, 80))}
              placeholder="09120000000"
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">رمز عبور</label>
            <input
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="حداقل ۱۰ کاراکتر ترکیبی"
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    strength.score >= level
                      ? strength.score === 4
                        ? "bg-[#00B87C]"
                        : strength.score >= 2
                        ? "bg-[#D4A853]"
                        : "bg-[#F04452]"
                      : "bg-[var(--bg-elevated)]"
                  )}
                />
              ))}
            </div>
            {password.length > 0 && !strength.valid && (
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                موارد لازم: {strength.missing.join(" · ")}
              </p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">کد معرف (اختیاری)</label>
            <input
              value={refCode}
              onChange={(e) => setRefCode(sanitizeText(e.target.value, 24).replace(/[^A-Za-z0-9_-]/g, ""))}
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
          </div>
          <button type="submit" className="btn-primary w-full rounded-lg py-2.5 text-[14px] font-semibold">
            ساخت حساب و ادامه احراز هویت
          </button>
        </form>

        <p className="mt-5 text-center text-[12px] text-[var(--text-subtle)]">
          قبلاً ثبت‌نام کرده‌اید؟{" "}
          <Link href="/auth/signin" className="font-medium text-[var(--text-main)] underline">
            ورود به حساب
          </Link>
        </p>
      </div>
    </div>
  );
}
