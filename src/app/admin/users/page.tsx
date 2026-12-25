"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, ShieldAlert, ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn, formatCompactTmn, formatMoney } from "@/lib/format";

export default function AdminUsersPage() {
  const { adminUsers, toggleUserSuspicious } = useArka();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "suspicious" | "pending_level2">("all");

  const rows = adminUsers.filter((u) => {
    if (filter === "suspicious" && !u.suspicious) return false;
    if (filter === "pending_level2" && u.kycLevel !== "pending_level2") return false;
    if (
      search &&
      !u.name.includes(search) &&
      !u.email.toLowerCase().includes(search.toLowerCase()) &&
      !u.id.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">مدیریت کاربران و CRM ۳۶۰ درجه</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              مشاهده پروفایل مالی، وضعیت AML، احراز هویت جیبیت و کنترل محدودیت برداشت
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <div className="flex gap-1.5 text-[12px]">
            {[
              { k: "all", label: "همه کاربران" },
              { k: "pending_level2", label: "در انتظار سطح ۲" },
              { k: "suspicious", label: "هشدار ریسک / AML" },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setFilter(t.k as typeof filter)}
                className={cn(
                  "rounded-lg px-3 py-1.5 transition",
                  filter === t.k ? "bg-[var(--bg-elevated)] font-semibold" : "text-[var(--text-muted)]"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="نام، ایمیل یا شناسه..."
              className="w-44 bg-transparent text-[12px] outline-none"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">کاربر</th>
                  <th className="px-3 py-3 font-medium">موبایل / کدملی</th>
                  <th className="px-3 py-3 font-medium">احراز هویت</th>
                  <th className="px-3 py-3 font-medium">ارزش دارایی</th>
                  <th className="px-3 py-3 font-medium">حجم ۳۰ روز</th>
                  <th className="px-3 py-3 font-medium">وضعیت ریسک</th>
                  <th className="px-4 py-3 font-medium text-left">پرونده</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {rows.map((u) => (
                  <tr key={u.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{u.name}</div>
                      <div className="font-mono-ltr text-[11px] text-[var(--text-muted)]">
                        {u.id} · {u.email}
                      </div>
                    </td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px]">
                      <div>{u.mobile}</div>
                      <div className="text-[var(--text-muted)]">{u.nationalId}</div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium",
                          u.kycLevel === "level2"
                            ? "bg-[#00B87C]/15 text-[#00B87C]"
                            : u.kycLevel === "pending_level2"
                            ? "bg-[#D4A853]/15 text-[#D4A853]"
                            : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                        )}
                      >
                        {u.kycLevel === "level2" ? "سطح ۲ تایید" : u.kycLevel === "pending_level2" ? "بررسی سطح ۲" : "سطح ۱"}
                      </span>
                    </td>
                    <td className="font-mono-ltr px-3 py-3">
                      <div>{formatCompactTmn(u.equityTmn)}</div>
                      <div className="text-[10px] text-[var(--text-muted)]">${formatMoney(u.equityUsdt, "USDT")}</div>
                    </td>
                    <td className="font-mono-ltr px-3 py-3 text-[var(--text-muted)]">
                      {formatCompactTmn(u.volume30dTmn)}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        onClick={() => toggleUserSuspicious(u.id)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium",
                          u.suspicious
                            ? "bg-[#F04452]/15 text-[#F04452]"
                            : "bg-[#00B87C]/10 text-[#00B87C]"
                        )}
                      >
                        {u.suspicious && <ShieldAlert className="h-3 w-3" />}
                        {u.suspicious ? "مشکوک (AML)" : "عادی"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-left">
                      <Link
                        href={`/admin/users/${u.id}`}
                        className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] hover:bg-[var(--bg-elevated)]"
                      >
                        بررسی
                        <ArrowLeft className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
