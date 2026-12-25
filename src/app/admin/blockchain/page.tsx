"use client";

import React from "react";
import { ShieldCheck, Lock, ArrowDownToLine, Pause, Play, AlertTriangle } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn, formatMoney } from "@/lib/format";

export default function AdminBlockchainPage() {
  const { nodes, vaultBuckets, triggerColdSweep, toggleNodeStatus } = useArka();

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">خزانه سرد سه‌لایه و مانیتورینگ ۱۱ شبکه بلاکچین</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              معماری Watch-Only با صفر قابلیت Export کلید خصوصی — Sweep خودکار فقط به آدرس‌های ثابت Multisig
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00B87C]/40 bg-[#00B87C]/10 px-3 py-1 text-[12px] font-semibold text-[#00B87C]">
            <Lock className="h-3.5 w-3.5" />
            Private Key Export: DISABLED BY DESIGN
          </span>
        </div>

        {/* 3-Tier Cold Vault & Watch-Only Sweep Console */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {vaultBuckets.map((v) => {
            const total = v.coldMultisig + v.warmWallet + v.hotWallet + v.depositWatchOnly;
            const coldPct = Math.round((v.coldMultisig / total) * 100);
            const warmPct = Math.round((v.warmWallet / total) * 100);
            const hotPct = Math.round((v.hotWallet / total) * 100);
            return (
              <div key={v.coin} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-ltr text-[16px] font-bold">{v.coin}</span>
                      <span className="text-[12px] text-[var(--text-muted)]">{v.nameFa}</span>
                    </div>
                    <div className="font-mono-ltr mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {v.multisigScheme}
                    </div>
                  </div>
                  <span className="font-mono-ltr rounded-full border border-[#00B87C]/30 bg-[#00B87C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#00B87C]">
                    PoR {v.proofRatioPct.toFixed(2)}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-[11px]">
                  <div className="rounded-lg border border-[#00B87C]/25 bg-[#00B87C]/5 p-2.5">
                    <div className="text-[#00B87C]">Cold ({coldPct}%)</div>
                    <div className="font-mono-ltr mt-1 font-bold">{formatMoney(v.coldMultisig, "ASSET")}</div>
                  </div>
                  <div className="rounded-lg border border-[#D4A853]/25 bg-[#D4A853]/5 p-2.5">
                    <div className="text-[#D4A853]">Warm ({warmPct}%)</div>
                    <div className="font-mono-ltr mt-1 font-bold">{formatMoney(v.warmWallet, "ASSET")}</div>
                  </div>
                  <div className="rounded-lg border border-[#F04452]/25 bg-[#F04452]/5 p-2.5">
                    <div className="text-[#F04452]">Hot ({hotPct}% / سقف {v.hotCapPct}%)</div>
                    <div className="font-mono-ltr mt-1 font-bold">{formatMoney(v.hotWallet, "ASSET")}</div>
                  </div>
                  <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5">
                    <div className="text-[var(--text-muted)]">Watch-Only Deposit</div>
                    <div className="font-mono-ltr mt-1 font-bold">{formatMoney(v.depositWatchOnly, "ASSET")}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-3">
                  <div className="min-w-0">
                    <div className="text-[10px] text-[var(--text-muted)]">آدرس ثابت خزانه سرد (Allowlisted)</div>
                    <div className="font-mono-ltr truncate text-[11px]">{v.coldAddress}</div>
                  </div>
                  <button
                    onClick={() => triggerColdSweep(v.coin)}
                    disabled={v.depositWatchOnly <= 0}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#00B87C] px-3 py-1.5 text-[11px] font-bold text-[#0A0B0E] disabled:opacity-40"
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                    Sweep به خزانه سرد
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 11 Blockchain Nodes Monitor */}
        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
            <h2 className="text-[14px] font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#00B87C]" />
              وضعیت ایندکسر و RPC شبکه‌های بلاکچین ({nodes.length} شبکه)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">شبکه</th>
                  <th className="px-3 py-3 font-medium">درایور</th>
                  <th className="px-3 py-3 font-medium">مرجع RPC</th>
                  <th className="px-3 py-3 font-medium">بلاک پردازش‌شده</th>
                  <th className="px-3 py-3 font-medium">تاخیر (Lag)</th>
                  <th className="px-3 py-3 font-medium">Gas / Fee</th>
                  <th className="px-3 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium text-left">کنترل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {nodes.map((n) => (
                  <tr key={n.chain} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="font-mono-ltr px-4 py-3 font-bold">{n.chain}</td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px] text-[var(--text-muted)]">{n.driver}</td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px] text-[var(--text-muted)]">{n.rpcEndpoint}</td>
                    <td className="font-mono-ltr px-3 py-3">{n.processedBlock.toLocaleString("en-US")}</td>
                    <td className="font-mono-ltr px-3 py-3">
                      <span className={n.lagBlocks > 5 ? "text-[#D4A853] font-semibold" : "text-[#00B87C]"}>
                        {n.lagBlocks} blk
                      </span>
                    </td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px]">{n.gasGweiOrSun}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          n.status === "active"
                            ? "bg-[#00B87C]/15 text-[#00B87C]"
                            : n.status === "degraded"
                            ? "bg-[#D4A853]/15 text-[#D4A853]"
                            : "bg-[#F04452]/15 text-[#F04452]"
                        )}
                      >
                        {n.status === "degraded" && <AlertTriangle className="h-3 w-3" />}
                        {n.status === "active" ? "فعال" : n.status === "degraded" ? "کندی RPC" : "متوقف"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-left">
                      <button
                        onClick={() => toggleNodeStatus(n.chain)}
                        className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 text-[10px] hover:bg-[var(--bg-elevated)]"
                      >
                        {n.status === "paused" ? (
                          <>
                            <Play className="h-3 w-3 text-[#00B87C]" /> فعال‌سازی
                          </>
                        ) : (
                          <>
                            <Pause className="h-3 w-3 text-[#D4A853]" /> توقف
                          </>
                        )}
                      </button>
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
