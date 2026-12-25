"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { useArka } from "@/lib/store";

export default function ForgotPasswordPage() {
  const { notify } = useArka();
  const [sent, setSent] = useState(false);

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
            کد تایید بازیابی (دمو) به ایمیل/شماره شما ارسال شد.
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              notify("کد بازیابی ارسال شد (حالت دمو).", "info");
            }}
            className="mt-6 space-y-4"
          >
            <input
              placeholder="ایمیل یا شماره موبایل"
              className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px] outline-none"
            />
            <button type="submit" className="btn-primary w-full rounded-lg py-2.5 text-[14px] font-semibold">
              ارسال کد تایید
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
