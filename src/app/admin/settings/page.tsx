"use client";

import React, { useState } from "react";
import { Lock, SlidersHorizontal, Save } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

export default function AdminSettingsPage() {
  const { markets, notify } = useArka();
  const [tab, setTab] = useState<"vault" | "events" | "tiers" | "symbols" | "pairs">("vault");

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">تنظیمات سیستم، مراجع Vault و بازارساز</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              هیچ کلید یا رمز خامی در پایگاه‌داده یا UI ذخیره نمی‌شود — تمامی اتصال‌ها فقط از مرجع <span className="font-mono-ltr">vault://</span> استفاده می‌کنند
            </p>
          </div>
          <button
            onClick={() => notify("تغییرات تنظیمات به صف تایید Checker ارسال شد.", "warning")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]"
          >
            <Save className="h-3.5 w-3.5" />
            ثبت برای تایید Checker
          </button>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]">
          {[
            { k: "vault", label: "اتصالات و اسرار (Vault)" },
            { k: "events", label: "اعلان‌های رویدادی" },
            { k: "tiers", label: "سطوح کارمزد و ریفرال" },
            { k: "symbols", label: "درایور ارزهای پایه" },
            { k: "pairs", label: "جفت‌ارزها و بازارساز" },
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

        {tab === "vault" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[
              { name: "Jibit FourFactor & Identified Deposit", ref: "vault://secret/arka/jibit-prod" },
              { name: "Bitycle Custody HMAC Signer", ref: "vault://secret/arka/bitycle-hmac" },
              { name: "Vandar IPG Gateway", ref: "vault://secret/arka/vandar-ipg" },
              { name: "Nitrimo AI Multi-Agent Engine", ref: "vault://secret/arka/nitrimo-api" },
              { name: "Wallex Liquidity Bridge", ref: "vault://secret/arka/wallex-quote" },
              { name: "SMS & Telegram Alerts Bot", ref: "vault://secret/arka/notify-gateway" },
            ].map((item) => (
              <div key={item.name} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-bold">{item.name}</span>
                  <Lock className="h-3.5 w-3.5 text-[#00B87C]" />
                </div>
                <div className="font-mono-ltr mt-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--accent-buy)]">
                  {item.ref}
                </div>
                <div className="mt-1.5 text-[10px] text-[var(--text-muted)]">چرخش خودکار کلید: هر ۳۰ روز (Rotate Ready)</div>
              </div>
            ))}
          </div>
        )}

        {tab === "events" && (
          <div className="space-y-2.5 max-w-3xl">
            {[
              { ev: "تکمیل واریز شناسه‌دار جیبیت", ch: "SMS + Push + Telegram" },
              { ev: "ثبت درخواست برداشت بالای سقف خودکار", ch: "PagerOps + Telegram Admin" },
              { ev: "تغییر وضعیت RPC بلاکچین به Degraded", ch: "PagerOps + Webhook" },
              { ev: "ورود از آیپی یا دستگاه جدید", ch: "Email + SMS" },
            ].map((e) => (
              <div key={e.ev} className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <span className="text-[13px] font-medium">{e.ev}</span>
                <span className="font-mono-ltr rounded bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[#00B87C]">{e.ch}</span>
              </div>
            ))}
          </div>
        )}

        {tab === "tiers" && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 text-[13px] text-[var(--text-muted)] space-y-2">
            <div className="text-[var(--text-main)] font-bold">پیکربندی Maker / Taker و ریفرال</div>
            <p>برخلاف کارمزد ثابت قدیمی، آرکا از جدول پلکانی حجمی ۳۰ روزه (Maker از 0.02% تا 0.10% و Taker از 0.06% تا 0.18%) با سقف تقسیم ریفرال ۳۰٪ پشتیبانی می‌کند.</p>
          </div>
        )}

        {tab === "symbols" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { sym: "USDT", src: "Wallex", drv: "Bitycle / FullNode" },
              { sym: "BTC", src: "KuCoin + Wallex", drv: "FullNode (SegWit)" },
              { sym: "PAXG", src: "Gold Oracle + Binance", drv: "Bitycle (ERC20)" },
            ].map((s) => (
              <div key={s.sym} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="font-mono-ltr text-[16px] font-bold">{s.sym}</div>
                <div className="mt-1 text-[12px] text-[var(--text-muted)]">منبع قیمت: {s.src}</div>
                <div className="font-mono-ltr mt-1 text-[11px] text-[#D4A853]">{s.drv}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "pairs" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">جفت‌ارز</th>
                  <th className="px-3 py-3 font-medium">منبع نقدینگی</th>
                  <th className="px-3 py-3 font-medium">اسپرد</th>
                  <th className="px-3 py-3 font-medium">Maker / Taker</th>
                  <th className="px-4 py-3 font-medium">ربات بازارساز</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {markets.map((m) => (
                  <tr key={m.symbol}>
                    <td className="font-mono-ltr px-4 py-3 font-bold">{m.displaySymbol}</td>
                    <td className="px-3 py-3 text-[var(--text-muted)]">{m.marketSource}</td>
                    <td className="font-mono-ltr px-3 py-3">{m.spreadPct.toFixed(2)}%</td>
                    <td className="font-mono-ltr px-3 py-3">{m.makerFeePct}% / {m.takerFeePct}%</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          m.makerBotEnabled ? "bg-[#00B87C]/15 text-[#00B87C]" : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                        )}
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        {m.makerBotEnabled ? "فعال" : "خاموش"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
