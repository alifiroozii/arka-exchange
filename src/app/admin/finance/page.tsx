"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle, Download, Landmark, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { FEE_TIERS } from "@/lib/mock-data";
import { cn, formatMoney } from "@/lib/format";

export default function AdminFinancePage() {
  const { makerChecker, resolveMakerChecker, transactions, orders, vaultBuckets, notify } = useArka();
  const [tab, setTab] = useState<"mc" | "tx" | "orders" | "fees" | "backups">("mc");

  const pendingMc = makerChecker.filter((m) => m.status === "pending").length;

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">حسابداری، دفترکل و صف تایید دونفره</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              کنترل Maker-Checker برای برداشت‌های کلان، اصلاحات دستی، کارمزدها و گزارش‌های مالی رمزگذاری‌شده
            </p>
          </div>
          <button
            onClick={() => notify("گزارش جامع حسابداری (امضاشده) برای دانلود آماده شد.", "success")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12px] font-medium hover:border-[var(--border-strong)]"
          >
            <Download className="h-3.5 w-3.5" />
            خروجی دفترکل (CSV)
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D4A853]/30 bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>در صف تایید Maker-Checker</span>
              <ShieldAlert className="h-4 w-4 text-[#D4A853]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[24px] font-bold text-[#D4A853]">{pendingMc}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
              <span>جمع تراکنش‌های ثبت‌شده</span>
              <Landmark className="h-4 w-4 text-[#00B87C]" />
            </div>
            <div className="font-mono-ltr mt-2 text-[24px] font-bold">{transactions.length}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="text-[12px] text-[var(--text-muted)]">نسبت میانگین اثبات ذخایر</div>
            <div className="font-mono-ltr mt-2 text-[24px] font-bold text-[#00B87C]">
              {(vaultBuckets.reduce((s, v) => s + v.proofRatioPct, 0) / vaultBuckets.length).toFixed(2)}%
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]">
          {[
            { k: "mc", label: `صف Maker-Checker (${pendingMc})` },
            { k: "tx", label: "تراکنش‌ها" },
            { k: "orders", label: "سفارشات اسپات و تعهدی" },
            { k: "fees", label: "دفترکل و سطوح کارمزد" },
            { k: "backups", label: "خروجی و بکاپ‌های رمزگذاری‌شده" },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={cn(
                "border-b-2 px-4 py-2.5 text-[12px] font-medium transition",
                tab === t.k ? "border-[#00B87C] text-[var(--text-main)]" : "border-transparent text-[var(--text-muted)]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "mc" && (
          <div className="space-y-3">
            {makerChecker.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-ltr text-[11px] text-[var(--text-muted)]">{m.id}</span>
                    <span className="text-[14px] font-bold">{m.title}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        m.riskLevel === "critical"
                          ? "bg-[#F04452]/15 text-[#F04452]"
                          : m.riskLevel === "high"
                          ? "bg-[#D4A853]/15 text-[#D4A853]"
                          : "bg-[#38BDF8]/15 text-[#38BDF8]"
                      )}
                    >
                      ریسک: {m.riskLevel}
                    </span>
                  </div>
                  <div className="text-[12px] text-[var(--text-muted)]">
                    مقصد: <span className="text-[var(--text-main)]">{m.target}</span> · مبلغ:{" "}
                    <span className="font-mono-ltr font-bold text-[#00B87C]">{m.amountLabel}</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Maker: {m.makerAdmin} · دلیل: {m.reason}
                  </div>
                </div>

                {m.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => resolveMakerChecker(m.id, "approved")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#00B87C] px-3.5 py-2 text-[12px] font-bold text-[#0A0B0E]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      امضای Checker و تایید
                    </button>
                    <button
                      onClick={() => resolveMakerChecker(m.id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F04452]/40 px-3.5 py-2 text-[12px] text-[#F04452]"
                    >
                      <XCircle className="h-4 w-4" />
                      رد درخواست
                    </button>
                  </div>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-semibold",
                      m.status === "approved" ? "bg-[#00B87C]/15 text-[#00B87C]" : "bg-[#F04452]/15 text-[#F04452]"
                    )}
                  >
                    {m.status === "approved" ? "تایید دوامضایی شد" : "رد شده"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "tx" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[12px]">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">شناسه</th>
                    <th className="px-3 py-3 font-medium">کاربر</th>
                    <th className="px-3 py-3 font-medium">دارایی / شبکه</th>
                    <th className="px-3 py-3 font-medium">مقدار خالص</th>
                    <th className="px-3 py-3 font-medium">روش</th>
                    <th className="px-4 py-3 font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="font-mono-ltr px-4 py-3 text-[var(--text-muted)]">{tx.id}</td>
                      <td className="px-3 py-3">{tx.userName ?? "—"}</td>
                      <td className="font-mono-ltr px-3 py-3">{tx.coin} · {tx.network}</td>
                      <td className="font-mono-ltr px-3 py-3">{formatMoney(tx.net, tx.coin === "TMN" ? "TMN" : "ASSET")}</td>
                      <td className="px-3 py-3 text-[11px] text-[var(--text-muted)]">{tx.method}</td>
                      <td className="px-4 py-3 text-[11px]">{tx.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">شناسه</th>
                  <th className="px-3 py-3 font-medium">جفت‌ارز</th>
                  <th className="px-3 py-3 font-medium">بازار</th>
                  <th className="px-3 py-3 font-medium">سمت</th>
                  <th className="px-3 py-3 font-medium">کل</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono-ltr px-4 py-3">{o.id}</td>
                    <td className="font-mono-ltr px-3 py-3 font-semibold">{o.pair}</td>
                    <td className="px-3 py-3">{o.market}</td>
                    <td className="px-3 py-3">{o.side}</td>
                    <td className="font-mono-ltr px-3 py-3">{formatMoney(o.total, o.pair.endsWith("TMN") ? "TMN" : "USDT")}</td>
                    <td className="px-4 py-3 text-[11px]">{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "fees" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">سطح</th>
                  <th className="px-3 py-3 font-medium">حجم ۳۰ روزه</th>
                  <th className="px-3 py-3 font-medium">Maker</th>
                  <th className="px-3 py-3 font-medium">Taker</th>
                  <th className="px-4 py-3 font-medium">مزیت تسویه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {FEE_TIERS.map((f) => (
                  <tr key={f.tier}>
                    <td className="px-4 py-3 font-semibold">{f.tier}</td>
                    <td className="px-3 py-3 text-[var(--text-muted)]">{f.volume}</td>
                    <td className="font-mono-ltr px-3 py-3 text-[#00B87C]">{f.maker}</td>
                    <td className="font-mono-ltr px-3 py-3 text-[#D4A853]">{f.taker}</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{f.withdrawNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "backups" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { name: "بکاپ روزانه دفترکل (AES-256 + WORM)", meta: "امروز ۰۳:۰۰ بامداد · ۴۸۲ MB · Object Lock فعال" },
              { name: "Snapshot پایگاه‌داده تراکنش‌ها", meta: "هر ۶ ساعت · رمزگذاری KMS خارجی" },
            ].map((b) => (
              <div key={b.name} className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div>
                  <div className="text-[13px] font-bold">{b.name}</div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">{b.meta}</div>
                </div>
                <button
                  onClick={() => notify("گزارش تاییدیه سلامت بکاپ دریافت شد.", "success")}
                  className="rounded-lg border border-[var(--border-hairline)] px-3 py-1.5 text-[11px] hover:bg-[var(--bg-elevated)]"
                >
                  تایید هش
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
