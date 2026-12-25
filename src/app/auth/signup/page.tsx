"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { useArka } from "@/lib/store";

export default function SignUpPage() {
  const router = useRouter();
  const { notify } = useArka();
  const [country, setCountry] = useState("IR");
  const [mobile, setMobile] = useState("");
  const [refCode, setRefCode] = useState("arka73");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="09120000000"
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">رمز عبور</label>
            <input
              type="password"
              placeholder="حداقل ۱۰ کاراکتر ترکیبی"
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-[var(--text-subtle)]">کد معرف (اختیاری)</label>
            <input
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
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
