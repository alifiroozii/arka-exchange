"use client";

import React from "react";
import { OctagonAlert, ShieldCheck, Server, Lock, Wifi } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

export default function AdminSecurityPage() {
  const { globalCircuitBreaker, toggleGlobalCircuitBreaker } = useArka();

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">مرکز عملیات امنیت، دواپس و معماری هیبرید</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            Circuit Breaker سراسری برداشت، سلامت تونل WireGuard ایران ↔ اروپا، WAF و وضعیت بکاپ‌های WORM
          </p>
        </div>

        {/* Global Circuit Breaker */}
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-5",
            globalCircuitBreaker
              ? "border-[#F04452] bg-[#F04452]/10"
              : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
          )}
        >
          <div className="flex items-start gap-3">
            <OctagonAlert className={cn("mt-0.5 h-6 w-6", globalCircuitBreaker ? "text-[#F04452]" : "text-[#D4A853]")} />
            <div>
              <div className="text-[15px] font-bold">
                کلید قطع اضطراری سراسری (Global Withdrawal Circuit Breaker)
              </div>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                با فعال‌سازی این کلید، ارسال تمام تراکنش‌های خروجی از کیف‌پول‌های گرم فوراً متوقف می‌شود و فقط برداشت با امضای سخت‌افزاری سرد مجاز می‌ماند.
              </p>
            </div>
          </div>
          <button
            onClick={toggleGlobalCircuitBreaker}
            className={cn(
              "rounded-lg px-5 py-2.5 text-[13px] font-bold transition",
              globalCircuitBreaker ? "bg-[#00B87C] text-[#0A0B0E]" : "bg-[#F04452] text-white"
            )}
          >
            {globalCircuitBreaker ? "بازگشایی سرویس برداشت" : "توقف فوری تمام برداشت‌ها"}
          </button>
        </div>

        {/* Infrastructure Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              title: "زون ایران (API کاربر، احراز هویت و جیبیت)",
              status: "Healthy · 99.98%",
              icon: Server,
              details: "سرور اختصاصی دیتاسنتر داخلی پشت WAF سخت‌گیرانه + Rate-Limit روی احراز هویت (5 req/min)",
            },
            {
              title: "زون اروپا (ایندکسر، بایتیکل و Signer سرد)",
              status: "WireGuard Active · 38ms",
              icon: Wifi,
              details: "ارتباط ایزوله فقط از طریق تونل mTLS + WireGuard بدون پورت عمومی باز",
            },
            {
              title: "سخت‌سازی وب، CSP و هسته Next.js 16.5.3",
              status: "A+ Grade · Strict CSP",
              icon: ShieldCheck,
              details:
                "Next.js 16.5.3 + React 19.3.1 · CSP سخت‌گیرانه بدون unsafe-eval در Production، هدرهای HSTS/COOP/CORP/X-Frame-Options: DENY، no-store روی پنل و ادمین، و X-Robots-Tag: noindex.",
            },
            {
              title: "لایه مرزی proxy.ts و اعتبارسنجی Zod v4",
              status: "Active · Zero Wildcard",
              icon: Lock,
              details:
                "مسدودسازی متدهای TRACE/TRACK/CONNECT، جلوگیری از Path Traversal و Open Redirect، بررسی Same-Origin ضد CSRF، خنثی‌سازی Bidi/XSS و CSV Formula Injection، و چک‌سام IBAN/Luhn/کدملی/آدرس رمزارز.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[14px] font-bold">
                    <Icon className="h-4 w-4 text-[#00B87C]" />
                    {card.title}
                  </div>
                  <span className="font-mono-ltr rounded-full bg-[#00B87C]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#00B87C]">
                    {card.status}
                  </span>
                </div>
                <p className="text-[12px] leading-6 text-[var(--text-muted)]">{card.details}</p>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
