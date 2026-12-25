"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Landmark,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { ADMIN_VOLUME_SERIES } from "@/lib/mock-data";

export default function AdminDashboardPage() {
  const { makerChecker, adminUsers, tickets, nodes, vaultBuckets, globalCircuitBreaker } = useArka();

  const pendingMc = makerChecker.filter((m) => m.status === "pending").length;
  const pendingKyc = adminUsers.filter((u) => u.kycLevel === "pending_level2").length;
  const openTickets = tickets.filter((t) => !t.status.includes("Closed")).length;
  const activeNodes = nodes.filter((n) => n.status === "active").length;
  const avgPoR =
    vaultBuckets.reduce((s, v) => s + v.proofRatioPct, 0) / Math.max(vaultBuckets.length, 1);

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">داشبورد اجرایی و کنترل عملیات آرکا</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              وضعیت زنده اثبات ذخایر (PoR)، صف تایید دونفره (Maker-Checker)، احراز هویت و نودهای بلاکچین
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold ${
              globalCircuitBreaker
                ? "border-[var(--accent-sell)]/40 bg-[var(--accent-sell-soft)] text-[var(--accent-sell)]"
                : "border-[#00B87C]/40 bg-[#00B87C]/10 text-[#00B87C]"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {globalCircuitBreaker ? "Circuit Breaker فعال (برداشت متوقف)" : `نسبت اثبات ذخایر (PoR): ${avgPoR.toFixed(2)}%`}
          </span>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/admin/finance"
            className="rounded-xl border border-[#D4A853]/30 bg-[var(--bg-surface)] p-4 transition hover:border-[#D4A853]"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>صف تایید دوامضایی (Maker-Checker)</span>
              <Landmark className="h-4 w-4 text-[#D4A853]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[26px] font-bold text-[#D4A853]">{pendingMc}</div>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
              نیازمند امضای Checker <ArrowLeft className="h-3 w-3" />
            </div>
          </Link>

          <Link
            href="/admin/kyc"
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>صف احراز هویت سطح ۲</span>
              <ShieldCheck className="h-4 w-4 text-[#00B87C]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[26px] font-bold">{pendingKyc}</div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)]">همگام‌سازی‌شده با جیبیت FourFactor</div>
          </Link>

          <Link
            href="/admin/support"
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>تیکت‌های باز پشتیبانی</span>
              <Users className="h-4 w-4 text-[#38BDF8]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[26px] font-bold">{openTickets}</div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)]">میانگین زمان پاسخ: ۱۴ دقیقه</div>
          </Link>

          <Link
            href="/admin/blockchain"
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--border-strong)]"
          >
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>ایندکسرهای فعال بلاکچین</span>
              <Cpu className="h-4 w-4 text-[#00B87C]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[26px] font-bold">
              {activeNodes}/{nodes.length}
            </div>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-[#D4A853]">
              <AlertTriangle className="h-3 w-3" />
              {nodes.length - activeNodes} شبکه در حالت هشدار/تعمیر
            </div>
          </Link>
        </div>

        {/* PoR Bar */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[14px] font-bold">تفکیک ذخایر ۳ لایه (Cold / Warm / Hot) در برابر تعهدات</h2>
            <Link href="/admin/blockchain" className="text-[12px] text-[#00B87C] hover:underline">
              باز کردن کنسول خزانه سرد ←
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            {vaultBuckets.map((v) => {
              const totalAssets = v.coldMultisig + v.warmWallet + v.hotWallet + v.depositWatchOnly;
              const coldPct = Math.round((v.coldMultisig / totalAssets) * 100);
              const warmPct = Math.round((v.warmWallet / totalAssets) * 100);
              const hotPct = Math.max(1, 100 - coldPct - warmPct);
              return (
                <div key={v.coin} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-ltr font-bold">{v.coin}</span>
                    <span className="font-mono-ltr text-[11px] font-semibold text-[#00B87C]">
                      PoR {v.proofRatioPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div className="bg-[#00B87C]" style={{ width: `${coldPct}%` }} title="Cold" />
                    <div className="bg-[#D4A853]" style={{ width: `${warmPct}%` }} title="Warm" />
                    <div className="bg-[#F04452]" style={{ width: `${hotPct}%` }} title="Hot" />
                  </div>
                  <div className="mt-2 flex justify-between font-mono-ltr text-[10px] text-[var(--text-muted)]">
                    <span>Cold {coldPct}%</span>
                    <span>Warm {warmPct}%</span>
                    <span>Hot {hotPct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h3 className="mb-3 text-[14px] font-bold">روند حجم معاملات (میلیارد تومان)</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ADMIN_VOLUME_SERIES}>
                  <defs>
                    <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00B87C" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00B87C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                  <XAxis dataKey="day" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text-main)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="volumeB" name="حجم (میلیارد)" stroke="#00B87C" strokeWidth={2} fill="url(#volGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h3 className="mb-3 text-[14px] font-bold">درآمد کارمزد روزانه (میلیون تومان)</h3>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ADMIN_VOLUME_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                  <XAxis dataKey="day" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text-main)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="feeM" name="کارمزد (میلیون)" fill="#D4A853" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
