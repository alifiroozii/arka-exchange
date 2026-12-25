"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

export default function AdminKycPage() {
  const { adminUsers, updateAdminUserKyc } = useArka();

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">صف بررسی احراز هویت سطح ۲</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            همگام با استعلام خودکار جیبیت (FourFactor + Card-to-IBAN) و مدارک ویدیویی کاربران
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {adminUsers.map((u) => (
            <div
              key={u.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link href={`/admin/users/${u.id}`} className="text-[15px] font-bold hover:text-[#00B87C]">
                    {u.name}
                  </Link>
                  <div className="font-mono-ltr text-[11px] text-[var(--text-muted)]">
                    {u.id} · NID: {u.nationalId}
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                    u.kycLevel === "level2"
                      ? "bg-[#00B87C]/15 text-[#00B87C]"
                      : u.kycLevel === "pending_level2"
                      ? "bg-[#D4A853]/15 text-[#D4A853]"
                      : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                  )}
                >
                  {u.kycLevel === "level2" ? "تاییدشده سطح ۲" : u.kycLevel === "pending_level2" ? "در صف بررسی" : "سطح ۱"}
                </span>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]">
                <ShieldCheck className="h-4 w-4 text-[#00B87C]" />
                <span>{u.kycProvider}</span>
              </div>

              <p className="text-[12px] text-[var(--text-muted)]">{u.notes[0]}</p>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => updateAdminUserKyc(u.id, "level2")}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#00B87C] py-2 text-[12px] font-bold text-[#0A0B0E]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  تایید نهایی
                </button>
                <button
                  onClick={() => updateAdminUserKyc(u.id, "level1")}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#F04452]/40 py-2 text-[12px] text-[#F04452]"
                >
                  <XCircle className="h-4 w-4" />
                  رد مدرک
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
