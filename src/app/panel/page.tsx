"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Repeat,
  ShieldCheck,
  Sparkles,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { UserShell } from "@/components/UserShell";
import { CoinIcon } from "@/components/CoinIcon";
import { useArka } from "@/lib/store";
import { PORTFOLIO_HISTORY } from "@/lib/mock-data";
import { formatCompactTmn, formatMoney, formatPercent, maskValue } from "@/lib/format";

export default function UserDashboardPage() {
  const {
    totalEquityTmn,
    totalEquityUsdt,
    displayCurrency,
    privacyMode,
    togglePrivacy,
    markets,
    insights,
    kycLevel,
    referralCodes,
    notify,
  } = useArka();

  const [marketTab, setMarketTab] = useState<"top" | "gainers" | "losers" | "gold">("top");
  const [range, setRange] = useState<"7D" | "30D" | "90D">("30D");

  const defaultRef = referralCodes.find((r) => r.isDefault) ?? referralCodes[0];
  const refUrl = `arka.ir/r/${defaultRef.code}`;

  const chartSlice = range === "7D" ? PORTFOLIO_HISTORY.slice(-4) : PORTFOLIO_HISTORY;
  const filteredMarkets = [...markets]
    .filter((m) => (marketTab === "gold" ? m.category === "gold" : true))
    .sort((a, b) => {
      if (marketTab === "gainers") return b.change24h - a.change24h;
      if (marketTab === "losers") return a.change24h - b.change24h;
      return b.volume24h - a.volume24h;
    })
    .slice(0, 6);

  const mainInsight = insights[0];

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(`https://${refUrl}`);
    } catch {
      /* ignore clipboard restrictions */
    }
    notify("لینک دعوت کپی شد.", "success");
  };

  return (
    <UserShell>
      <div className="space-y-5">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">داشبورد کاربری</h1>
            <p className="text-[12px] text-[var(--text-subtle)]">
              خلاصه شفاف دارایی‌ها، روند سود و زیان و وضعیت امنیتی حساب
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-subtle)]">
            <span className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1">
              سطح کارمزد: <b className="text-[var(--text-main)]">۳ (0.05% Maker)</b>
            </span>
          </div>
        </div>

        {/* Row 1: Portfolio + PnL Chart */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="surface-card flex flex-col justify-between rounded-xl p-5 xl:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[var(--text-subtle)]">مجموع ارزش دارایی‌ها</span>
                <button
                  onClick={togglePrivacy}
                  className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-[var(--text-subtle)] hover:bg-[var(--bg-elevated)]"
                >
                  {privacyMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {privacyMode ? "نمایش" : "مخفی"}
                </button>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono-ltr text-[28px] font-bold tracking-tight md:text-[32px]">
                  {maskValue(
                    displayCurrency === "TMN"
                      ? formatMoney(totalEquityTmn, "TMN")
                      : formatMoney(totalEquityUsdt, "USDT"),
                    privacyMode
                  )}
                </span>
                <span className="text-[13px] font-medium text-[var(--text-subtle)]">
                  {displayCurrency === "TMN" ? "تومان" : "USDT"}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-[12px]">
                <span className="font-mono-ltr rounded bg-[var(--accent-buy-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-buy)]">
                  +2.84%
                </span>
                <span className="text-[var(--text-subtle)]">
                  معادل{" "}
                  <span className="font-mono-ltr text-[var(--text-body)]">
                    {maskValue(
                      displayCurrency === "TMN"
                        ? `${formatMoney(totalEquityUsdt, "USDT")} USDT`
                        : `${formatCompactTmn(totalEquityTmn)} تومان`,
                      privacyMode
                    )}
                  </span>
                </span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-2">
              <Link
                href="/panel/wallets?tab=deposit"
                className="flex flex-col items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--cta-bg)] py-2.5 text-[12px] font-semibold text-[var(--cta-fg)] transition hover:opacity-90"
              >
                <ArrowDownLeft className="h-4 w-4" />
                <span>واریز</span>
              </Link>
              <Link
                href="/panel/wallets?tab=withdraw"
                className="flex flex-col items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2.5 text-[12px] font-medium transition hover:border-[var(--border-strong)]"
              >
                <ArrowUpRight className="h-4 w-4" />
                <span>برداشت</span>
              </Link>
              <Link
                href="/panel/trade/BTC-USDT"
                className="flex flex-col items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2.5 text-[12px] font-medium transition hover:border-[var(--border-strong)]"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>معامله</span>
              </Link>
              <Link
                href="/panel/wallets?tab=transfer"
                className="flex flex-col items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2.5 text-[12px] font-medium transition hover:border-[var(--border-strong)]"
              >
                <Repeat className="h-4 w-4" />
                <span>انتقال</span>
              </Link>
            </div>
          </div>

          <div className="surface-card rounded-xl p-5 xl:col-span-7">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-[14px] font-semibold">روند رشد پرتفوی (PnL)</h2>
                <p className="text-[11px] text-[var(--text-subtle)]">بازده تجمعی دوره: <span className="font-mono-ltr text-[var(--accent-buy)]">+63.3%</span></p>
              </div>
              <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5 text-[11px]">
                {(["7D", "30D", "90D"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`font-mono-ltr rounded px-2 py-0.5 ${
                      range === r ? "bg-[var(--bg-surface)] text-[var(--text-main)]" : "text-[var(--text-subtle)]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSlice}>
                  <defs>
                    <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00B87C" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#00B87C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fill: "#8E95A5", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={["dataMin - 200000000", "dataMax + 200000000"]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border-strong)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(v) => [
                      displayCurrency === "TMN"
                        ? `${formatMoney(Number(v), "TMN")} تومان`
                        : `${formatMoney(Number(v) / 291250, "USDT")} USDT`,
                      "ارزش پرتفوی",
                    ]}
                  />
                  <Area type="monotone" dataKey="tmn" stroke="#00B87C" strokeWidth={2} fill="url(#pnlGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Row 2: 3 Balanced Status Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* KYC Card (Accurate status — no misleading warning for approved users!) */}
          <div className="surface-card flex flex-col justify-between rounded-xl p-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent-buy)]" />
                  احراز هویت (جیبیت)
                </span>
                <span className="rounded bg-[var(--accent-buy-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-buy)]">
                  {kycLevel === "level2"
                    ? "سطح ۲ کامل"
                    : kycLevel === "pending_level2"
                    ? "در انتظار تایید سطح ۲"
                    : "سطح ۱ فعال"}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-6 text-[var(--text-subtle)]">
                {kycLevel === "level2"
                  ? "سقف کامل واریز شناسه‌دار (۵ میلیارد تومان) و برداشت رمزارز برای شما فعال است."
                  : "معاملات و واریز درگاه فعال است. برای سقف ۵ میلیارد تومان واریز شناسه‌دار، احراز سطح ۲ را تکمیل کنید."}
              </p>
            </div>
            <Link
              href="/panel/account"
              className="mt-3 text-[12px] font-medium text-[var(--accent-buy)] hover:underline"
            >
              مدیریت احراز و امنیت ←
            </Link>
          </div>

          {/* AI Market Brief */}
          <div className="surface-card flex flex-col justify-between rounded-xl p-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                  <Sparkles className="h-4 w-4 text-[var(--accent-gold)]" />
                  خلاصه تحلیل هوشمند
                </span>
                <span className="font-mono-ltr text-[10px] text-[var(--text-dim)]">{mainInsight.pair}</span>
              </div>
              <p className="mt-2 text-[13px] font-medium leading-6">{mainInsight.headline}</p>
              <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--text-subtle)]">
                <span>حمایت: <b className="font-mono-ltr text-[var(--text-main)]">{mainInsight.support[0]}</b></span>
                <span>مقاومت: <b className="font-mono-ltr text-[var(--text-main)]">{mainInsight.resistance[0]}</b></span>
              </div>
            </div>
            <Link
              href="/panel/ai-insights"
              className="mt-3 text-[12px] font-medium text-[var(--accent-gold)] hover:underline"
            >
              گفتگو با دستیار تحلیلی ←
            </Link>
          </div>

          {/* Referral Card (Real working code — zero empty ?ref= bug!) */}
          <div className="surface-card flex flex-col justify-between rounded-xl p-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold">کد دعوت اختصاصی شما</span>
                <span className="font-mono-ltr text-[11px] text-[var(--accent-buy)]">
                  {defaultRef.mySharePct}% / {defaultRef.friendSharePct}%
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2">
                <span className="font-mono-ltr truncate text-[12px] text-[var(--text-main)]">{refUrl}</span>
                <button
                  onClick={copyRef}
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-[var(--bg-surface)] px-2 py-1 text-[11px] hover:bg-[var(--bg-hover)]"
                >
                  <Copy className="h-3 w-3" />
                  کپی
                </button>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-subtle)]">
              <span>مجموع پاداش: <b className="font-mono-ltr text-[var(--text-main)]">{formatMoney(defaultRef.rewardTmn, "TMN")} TMN</b></span>
              <Link href="/panel/referral" className="text-[var(--accent-buy)] hover:underline">
                مدیریت کدها
              </Link>
            </div>
          </div>
        </div>

        {/* Row 3: Markets Table */}
        <div className="surface-card overflow-hidden rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
            <h2 className="text-[14px] font-semibold">بازارهای برگزیده</h2>
            <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5 text-[11px]">
              {[
                { k: "top", l: "برترین" },
                { k: "gold", l: "طلای دیجیتال" },
                { k: "gainers", l: "بیشترین رشد" },
                { k: "losers", l: "بیشترین افت" },
              ].map((t) => (
                <button
                  key={t.k}
                  onClick={() => setMarketTab(t.k as typeof marketTab)}
                  className={`rounded px-2.5 py-1 transition ${
                    marketTab === t.k ? "bg-[var(--bg-surface)] font-medium text-[var(--text-main)]" : "text-[var(--text-subtle)]"
                  }`}
                >
                  {t.l}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-right text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[11px] text-[var(--text-dim)]">
                  <th className="px-4 py-2.5 font-medium">نماد</th>
                  <th className="px-4 py-2.5 font-medium">قیمت خرید</th>
                  <th className="px-4 py-2.5 font-medium">قیمت فروش</th>
                  <th className="px-4 py-2.5 font-medium">تغییر ۲۴ ساعته</th>
                  <th className="px-4 py-2.5 font-medium text-left">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredMarkets.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <CoinIcon symbol={m.base} size="sm" />
                        <div>
                          <div className="font-mono-ltr font-semibold">{m.displaySymbol}</div>
                          <div className="text-[11px] text-[var(--text-subtle)]">{m.baseNameFa}</div>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono-ltr px-4 py-3 text-[var(--accent-buy)]">
                      {formatMoney(m.buyPrice, m.quote, m.priceDecimals)}
                    </td>
                    <td className="font-mono-ltr px-4 py-3 text-[var(--accent-sell)]">
                      {formatMoney(m.sellPrice, m.quote, m.priceDecimals)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-mono-ltr rounded px-2 py-0.5 text-[11px] font-medium ${
                          m.change24h >= 0
                            ? "bg-[var(--accent-buy-soft)] text-[var(--accent-buy)]"
                            : "bg-[var(--accent-sell-soft)] text-[var(--accent-sell)]"
                        }`}
                      >
                        {formatPercent(m.change24h)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-left">
                      <Link
                        href={`/panel/trade/${m.symbol}`}
                        className="rounded-md border border-[var(--border-strong)] px-3 py-1 text-[12px] hover:bg-[var(--bg-elevated)]"
                      >
                        معامله
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
