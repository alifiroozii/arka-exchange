"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ShieldAlert, Lock, CheckCircle2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn, formatCompactTmn, formatMoney } from "@/lib/format";

const TABS = [
  "اطلاعات پایه",
  "کیف‌پول‌ها",
  "تراکنش‌ها",
  "سفارشات اسپات",
  "پوزیشن‌های تعهدی",
  "احراز هویت",
  "حساب‌های بانکی",
  "زیرمجموعه‌ها",
  "لاگ ورود و IP",
  "یادداشت‌های ریسک",
];

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>();
  const { adminUsers, orders, transactions, bankCards, updateAdminUserKyc, toggleUserSuspicious, notify } = useArka();
  const [tabIdx, setTabIdx] = useState(0);

  const user = adminUsers.find((u) => u.id === params?.id) ?? adminUsers[0];

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/users"
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 hover:bg-[var(--bg-elevated)]"
            >
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold">{user.name}</h1>
                <span className="font-mono-ltr rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                  {user.id}
                </span>
                {user.suspicious && (
                  <span className="rounded-full bg-[#F04452]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#F04452]">
                    پرچم AML
                  </span>
                )}
              </div>
              <div className="font-mono-ltr mt-0.5 text-[12px] text-[var(--text-muted)]">
                {user.email} · {user.mobile}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => toggleUserSuspicious(user.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4A853]/40 bg-[#D4A853]/10 px-3 py-1.5 text-[12px] text-[#D4A853]"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {user.suspicious ? "رفع هشدار AML" : "ثبت هشدار AML"}
            </button>
            <button
              onClick={() => notify(`قفل برداشت ۲۴ ساعته برای ${user.id} اعمال و در Audit Log ثبت شد.`, "warning")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F04452]/40 bg-[#F04452]/10 px-3 py-1.5 text-[12px] text-[#F04452]"
            >
              <Lock className="h-3.5 w-3.5" />
              قفل برداشت ۲۴ساعته
            </button>
          </div>
        </div>

        {/* 10 CRM Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-hairline)] pb-px">
          {TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => setTabIdx(i)}
              className={cn(
                "shrink-0 border-b-2 px-3 py-2 text-[12px] font-medium transition",
                tabIdx === i
                  ? "border-[#00B87C] text-[var(--text-main)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          {tabIdx === 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-[12px]">
              {[
                { l: "ارزش کل دارایی", v: formatCompactTmn(user.equityTmn) },
                { l: "حجم معاملات ۳۰ روزه", v: formatCompactTmn(user.volume30dTmn) },
                { l: "سطح کارمزد", v: `Tier ${user.commissionTier}` },
                { l: "کد ملی", v: user.nationalId, mono: true },
                { l: "تاریخ عضویت", v: user.registeredAt, mono: true },
                { l: "کد معرف", v: user.referralCode, mono: true },
                { l: "سرویس احراز هویت", v: user.kycProvider },
                { l: "آخرین آیپی ورود", v: user.lastLoginIp, mono: true },
                { l: "دستگاه", v: user.lastDevice, mono: true },
              ].map((item) => (
                <div key={item.l} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">{item.l}</div>
                  <div className={cn("mt-1 font-semibold", item.mono && "font-mono-ltr")}>{item.v}</div>
                </div>
              ))}
            </div>
          )}

          {tabIdx === 5 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[14px] font-bold">وضعیت فعلی: {user.kycLevel}</div>
                  <div className="text-[12px] text-[var(--text-muted)]">{user.kycProvider}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => updateAdminUserKyc(user.id, "level2")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#00B87C] px-3.5 py-2 text-[12px] font-bold text-[#0A0B0E]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    تایید سطح ۲
                  </button>
                  <button
                    onClick={() => updateAdminUserKyc(user.id, "level1")}
                    className="rounded-lg border border-[#F04452]/40 px-3.5 py-2 text-[12px] text-[#F04452]"
                  >
                    رد و بازگشت به سطح ۱
                  </button>
                </div>
              </div>
            </div>
          )}

          {tabIdx === 2 && (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[12px]">
                <thead className="text-[11px] text-[var(--text-muted)] border-b border-[var(--border-hairline)]">
                  <tr>
                    <th className="py-2">شناسه</th>
                    <th className="py-2">کوین/شبکه</th>
                    <th className="py-2">جهت</th>
                    <th className="py-2">مقدار</th>
                    <th className="py-2">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="font-mono-ltr py-2.5">{tx.id}</td>
                      <td className="font-mono-ltr py-2.5">{tx.coin} · {tx.network}</td>
                      <td className="py-2.5">{tx.direction === "deposit" ? "واریز" : "برداشت"}</td>
                      <td className="font-mono-ltr py-2.5">{formatMoney(tx.net, tx.coin === "TMN" ? "TMN" : "ASSET")}</td>
                      <td className="py-2.5 text-[11px] text-[var(--text-muted)]">{tx.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tabIdx === 6 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {bankCards.map((c) => (
                <div key={c.id} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="text-[13px] font-bold">{c.bankName}</div>
                  <div className="font-mono-ltr mt-1.5 text-[14px]">{c.cardNumber}</div>
                  <div className="font-mono-ltr text-[11px] text-[var(--text-muted)]">{c.iban}</div>
                </div>
              ))}
            </div>
          )}

          {tabIdx === 9 && (
            <div className="space-y-2">
              {user.notes.map((n, i) => (
                <div key={i} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-[12px]">
                  {n}
                </div>
              ))}
            </div>
          )}

          {![0, 2, 5, 6, 9].includes(tabIdx) && (
            <div className="py-6 text-center text-[13px] text-[var(--text-muted)]">
              خلاصه داده «{TABS[tabIdx]}» برای {user.name}: {orders.length} سفارش ثبت‌شده، {user.invitedCount} زیرمجموعه فعال، آیپی آخر <span className="font-mono-ltr">{user.lastLoginIp}</span>.
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
