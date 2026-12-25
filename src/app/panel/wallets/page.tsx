"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Copy,
  Check,
  Sparkles,
  ShieldAlert,
  Lock,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { UserShell } from "@/components/UserShell";
import { CoinIcon } from "@/components/CoinIcon";
import { QrCodeSvg } from "@/components/QrCodeSvg";
import { useArka } from "@/lib/store";
import { validateCryptoAddress } from "@/lib/security";
import { cn, formatCompactTmn, formatMoney, maskValue } from "@/lib/format";

const PIE_COLORS = ["#00B87C", "#D4A853", "#627EEA", "#F7931A", "#9CA3AF", "#38BDF8", "#F04452"];

export default function WalletsPage() {
  const {
    wallets,
    transactions,
    totalEquityTmn,
    totalEquityUsdt,
    privacyMode,
    emergencyLock,
    globalCircuitBreaker,
    transferBetweenBuckets,
    convertDustToUsdt,
    submitWithdrawal,
    submitFiatDeposit,
    notify,
  } = useArka();

  const [tab, setTab] = useState<"overview" | "deposit" | "withdraw" | "transfer" | "history">("overview");
  const [selectedCoin, setSelectedCoin] = useState("USDT");
  const [networkIdx, setNetworkIdx] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  // Fiat deposit
  const [fiatMethod, setFiatMethod] = useState<"gateway" | "identified">("identified");
  const [fiatAmount, setFiatAmount] = useState("25000000");

  // Withdraw
  const [wdAddr, setWdAddr] = useState("");
  const [wdAmount, setWdAmount] = useState("");
  const [wdOtp, setWdOtp] = useState("");

  // Transfer
  const [tfCoin, setTfCoin] = useState("USDT");
  const [tfFrom, setTfFrom] = useState<"spot" | "futures" | "earn">("spot");
  const [tfTo, setTfTo] = useState<"spot" | "futures" | "earn">("futures");
  const [tfAmount, setTfAmount] = useState("250");

  const activeWallet = wallets.find((w) => w.coin === selectedCoin) ?? wallets[1];
  const activeNet = activeWallet.networks[networkIdx] ?? activeWallet.networks[0];

  const allocationData = useMemo(() => {
    return wallets
      .map((w) => {
        const sum =
          w.buckets.spot + w.buckets.spotBlocked + w.buckets.futures + w.buckets.futuresBlocked + w.buckets.earn;
        return { name: w.coin, value: Math.round(sum * w.tmnRate) };
      })
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [wallets]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    notify("در حافظه کپی شد.", "info");
    setTimeout(() => setCopied(null), 1600);
  };

  const wdCheck = useMemo(() => {
    if (!wdAddr.trim()) return null;
    return validateCryptoAddress(activeNet.code, wdAddr);
  }, [activeNet.code, wdAddr]);

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const addrCheck = validateCryptoAddress(activeNet.code, wdAddr);
    if (!addrCheck.valid) {
      notify(addrCheck.reason ?? "آدرس مقصد نامعتبر است.", "error");
      return;
    }
    if (!/^\d{6}$/.test(wdOtp.trim())) {
      notify("کد تایید دومرحله‌ای (2FA) باید دقیقاً ۶ رقم عددی باشد.", "error");
      return;
    }
    const ok = submitWithdrawal(activeWallet.coin, activeNet.code, wdAddr.trim(), Number(wdAmount), activeNet.withdrawFee);
    if (ok) {
      setWdAmount("");
      setWdOtp("");
      setTab("history");
    }
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferBetweenBuckets(tfCoin, tfFrom, tfTo, Number(tfAmount))) {
      setTfAmount("");
    }
  };

  return (
    <UserShell>
      <div className="space-y-5">
        {/* Header & Equity Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div>
            <div className="text-[12px] text-[var(--text-muted)]">مجموع ارزش دارایی در ۳ کیف‌پول (اسپات، تعهدی، خزانه)</div>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="font-mono-ltr text-[26px] font-bold">
                {maskValue(`${formatMoney(totalEquityTmn, "TMN")} TMN`, privacyMode)}
              </span>
              <span className="font-mono-ltr text-[13px] text-[var(--text-muted)]">
                ≈ {maskValue(`${formatMoney(totalEquityUsdt, "USDT")} USDT`, privacyMode)}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setTab("deposit")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]"
            >
              <ArrowDownLeft className="h-4 w-4" />
              واریز
            </button>
            <button
              onClick={() => setTab("withdraw")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] px-4 py-2 text-[12px] font-semibold hover:bg-[var(--bg-elevated)]"
            >
              <ArrowUpRight className="h-4 w-4" />
              برداشت
            </button>
            <button
              onClick={() => setTab("transfer")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-[12px] hover:bg-[var(--bg-elevated)]"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              انتقال داخلی
            </button>
            <button
              onClick={convertDustToUsdt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4A853]/40 bg-[#D4A853]/10 px-3.5 py-2 text-[12px] text-[#D4A853]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              تبدیل خُردها
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]">
          {[
            { k: "overview", label: "نمای کلی دارایی‌ها" },
            { k: "deposit", label: "واریز ریالی و رمزارز" },
            { k: "withdraw", label: "برداشت امن" },
            { k: "transfer", label: "انتقال بین کیف‌ها" },
            { k: "history", label: "تاریخچه تراکنش‌ها" },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={cn(
                "border-b-2 px-4 py-2.5 text-[13px] font-medium transition",
                tab === t.k
                  ? "border-[#00B87C] text-[var(--text-main)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="overflow-x-auto">
                <table className="w-full text-right text-[12px]">
                  <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-4 py-3 font-medium">دارایی</th>
                      <th className="px-3 py-3 font-medium">اسپات</th>
                      <th className="px-3 py-3 font-medium">تعهدی</th>
                      <th className="px-3 py-3 font-medium">خزانه / Earn</th>
                      <th className="px-3 py-3 font-medium">ارزش تومانی</th>
                      <th className="px-4 py-3 font-medium text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {wallets.map((w) => {
                      const totalCoin =
                        w.buckets.spot + w.buckets.spotBlocked + w.buckets.futures + w.buckets.futuresBlocked + w.buckets.earn;
                      const valueTmn = totalCoin * w.tmnRate;
                      return (
                        <tr key={w.coin} className="hover:bg-[var(--bg-elevated)]/40">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <CoinIcon symbol={w.coin} size="sm" />
                              <div>
                                <div className="font-mono-ltr font-bold">{w.coin}</div>
                                <div className="text-[11px] text-[var(--text-muted)]">{w.nameFa}</div>
                              </div>
                            </div>
                          </td>
                          <td className="font-mono-ltr px-3 py-3">
                            <div>{maskValue(formatMoney(w.buckets.spot, w.isFiat ? "TMN" : "ASSET"), privacyMode)}</div>
                            {w.buckets.spotBlocked > 0 && (
                              <div className="text-[10px] text-[#D4A853]">
                                قفل: {formatMoney(w.buckets.spotBlocked, w.isFiat ? "TMN" : "ASSET")}
                              </div>
                            )}
                          </td>
                          <td className="font-mono-ltr px-3 py-3 text-[var(--text-muted)]">
                            {maskValue(formatMoney(w.buckets.futures, w.isFiat ? "TMN" : "ASSET"), privacyMode)}
                          </td>
                          <td className="font-mono-ltr px-3 py-3">
                            <div>{maskValue(formatMoney(w.buckets.earn, w.isFiat ? "TMN" : "ASSET"), privacyMode)}</div>
                            {w.buckets.earnApy > 0 && (
                              <div className="text-[10px] text-[#00B87C]">APY {w.buckets.earnApy}%</div>
                            )}
                          </td>
                          <td className="font-mono-ltr px-3 py-3 font-medium">
                            {maskValue(formatCompactTmn(valueTmn), privacyMode)}
                          </td>
                          <td className="px-4 py-3 text-left">
                            <div className="inline-flex gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedCoin(w.coin);
                                  setNetworkIdx(0);
                                  setTab("deposit");
                                }}
                                className="rounded border border-[#00B87C]/40 px-2 py-1 text-[10px] text-[#00B87C] hover:bg-[#00B87C]/10"
                              >
                                واریز
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedCoin(w.coin);
                                  setNetworkIdx(0);
                                  setTab("withdraw");
                                }}
                                className="rounded border border-[var(--border-hairline)] px-2 py-1 text-[10px] hover:bg-[var(--bg-elevated)]"
                              >
                                برداشت
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Allocation Chart */}
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <h3 className="mb-3 text-[13px] font-bold">توزیع سبد دارایی</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={allocationData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {allocationData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border-strong)",
                        color: "var(--text-main)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(v) => [formatCompactTmn(Number(v ?? 0)), "ارزش"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2">
                {allocationData.slice(0, 5).map((d, i) => {
                  const pct = totalEquityTmn > 0 ? (d.value / totalEquityTmn) * 100 : 0;
                  return (
                    <div key={d.name} className="flex items-center justify-between text-[12px]">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="font-mono-ltr font-medium">{d.name}</span>
                      </div>
                      <span className="font-mono-ltr text-[var(--text-muted)]">{pct.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === "deposit" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
              <div className="mb-2 px-2 text-[11px] font-medium text-[var(--text-muted)]">انتخاب دارایی</div>
              <div className="space-y-1">
                {wallets.map((w) => (
                  <button
                    key={w.coin}
                    onClick={() => {
                      setSelectedCoin(w.coin);
                      setNetworkIdx(0);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-right transition",
                      selectedCoin === w.coin ? "bg-[var(--bg-elevated)] font-semibold" : "hover:bg-[var(--bg-canvas)]"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <CoinIcon symbol={w.coin} size="xs" />
                      <span className="text-[13px]">{w.nameFa}</span>
                    </div>
                    <span className="font-mono-ltr text-[11px] text-[var(--text-muted)]">{w.coin}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              {activeWallet.isFiat ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setFiatMethod("identified")}
                      className={cn(
                        "rounded-lg border px-4 py-2 text-[13px] font-semibold transition",
                        fiatMethod === "identified"
                          ? "border-[#00B87C] bg-[#00B87C]/10 text-[#00B87C]"
                          : "border-[var(--border-hairline)] text-[var(--text-muted)]"
                      )}
                    >
                      واریز شناسه‌دار جیبیت (تا ۵ میلیارد)
                    </button>
                    <button
                      onClick={() => setFiatMethod("gateway")}
                      className={cn(
                        "rounded-lg border px-4 py-2 text-[13px] font-semibold transition",
                        fiatMethod === "gateway"
                          ? "border-[#00B87C] bg-[#00B87C]/10 text-[#00B87C]"
                          : "border-[var(--border-hairline)] text-[var(--text-muted)]"
                      )}
                    >
                      درگاه بانکی وندار (شاپرک)
                    </button>
                  </div>

                  {fiatMethod === "identified" && (
                    <div className="grid gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-[12px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">شماره شبا اختصاصی آرکا</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-ltr font-semibold">IR020170000000321456789012</span>
                          <button
                            onClick={() => handleCopy("IR020170000000321456789012", "iban")}
                            className="rounded border border-[var(--border-hairline)] p-1"
                          >
                            {copied === "iban" ? <Check className="h-3.5 w-3.5 text-[#00B87C]" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[var(--text-muted)]">شناسه واریز اختصاصی شما</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-ltr font-bold text-[#D4A853]">98421077315</span>
                          <button
                            onClick={() => handleCopy("98421077315", "payid")}
                            className="rounded border border-[var(--border-hairline)] p-1"
                          >
                            {copied === "payid" ? <Check className="h-3.5 w-3.5 text-[#00B87C]" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 max-w-md">
                    <label className="block">
                      <span className="mb-1 block text-[12px] text-[var(--text-muted)]">مبلغ واریز (تومان)</span>
                      <input
                        type="number"
                        value={fiatAmount}
                        onChange={(e) => setFiatAmount(e.target.value)}
                        className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-[15px] outline-none"
                      />
                    </label>
                    <button
                      onClick={() => submitFiatDeposit(fiatMethod, Number(fiatAmount))}
                      className="rounded-lg bg-[#00B87C] px-5 py-2.5 text-[13px] font-bold text-[#0A0B0E]"
                    >
                      شبیه‌سازی تایید واریز {fiatMethod === "identified" ? "شناسه‌دار" : "درگاه بانکی"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="mb-2 text-[12px] text-[var(--text-muted)]">انتخاب شبکه بلاکچین</div>
                    <div className="flex flex-wrap gap-2">
                      {activeWallet.networks.map((n, i) => (
                        <button
                          key={n.code}
                          onClick={() => setNetworkIdx(i)}
                          className={cn(
                            "rounded-lg border px-3 py-1.5 text-[12px] transition",
                            networkIdx === i
                              ? "border-[#00B87C] bg-[#00B87C]/10 text-[#00B87C]"
                              : "border-[var(--border-hairline)] text-[var(--text-muted)]"
                          )}
                        >
                          <span className="font-mono-ltr font-bold">{n.code}</span>
                          <span className="mr-1.5 text-[10px] opacity-75">({n.driver})</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-[170px_minmax(0,1fr)] items-center">
                    <div className="flex justify-center rounded-xl border border-[var(--border-hairline)] bg-white p-2.5">
                      <QrCodeSvg value={activeNet.address} size={146} />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <div className="mb-1 text-[11px] text-[var(--text-muted)]">
                          آدرس اختصاصی Watch-Only روی شبکه <span className="font-mono-ltr font-semibold">{activeNet.code}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5">
                          <span className="font-mono-ltr break-all text-[12px] font-medium">{activeNet.address}</span>
                          <button
                            onClick={() => handleCopy(activeNet.address, "addr")}
                            className="shrink-0 rounded border border-[var(--border-hairline)] p-1.5 hover:bg-[var(--bg-elevated)]"
                          >
                            {copied === "addr" ? <Check className="h-4 w-4 text-[#00B87C]" /> : <Copy className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {activeNet.memo && (
                        <div>
                          <div className="mb-1 text-[11px] text-[#D4A853]">ممو / تگ الزامی (Memo/Tag)</div>
                          <div className="flex items-center justify-between rounded-lg border border-[#D4A853]/30 bg-[#D4A853]/5 px-3 py-2">
                            <span className="font-mono-ltr text-[13px] font-bold text-[#D4A853]">{activeNet.memo}</span>
                            <button onClick={() => handleCopy(activeNet.memo!, "memo")} className="p-1">
                              {copied === "memo" ? <Check className="h-3.5 w-3.5 text-[#00B87C]" /> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3 text-[11px] text-[var(--text-muted)]">
                        <div>
                          حداقل واریز:{" "}
                          <span className="font-mono-ltr text-[var(--text-main)]">
                            {activeNet.minDeposit} {activeWallet.coin}
                          </span>
                        </div>
                        <div>زمان تایید: {activeNet.eta}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "withdraw" && (
          <div className="max-w-2xl rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            {(emergencyLock || globalCircuitBreaker) && (
              <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-[var(--accent-sell)]/40 bg-[var(--accent-sell-soft)] p-3 text-[12px] text-[var(--accent-sell)]">
                <Lock className="h-4 w-4 shrink-0" />
                {globalCircuitBreaker
                  ? "برداشت‌های خروجی به دلیل فعال بودن Circuit Breaker سراسری متوقف است."
                  : "قفل اضطراری حساب فعال است. برای برداشت ابتدا از نوار بالا قفل را غیرفعال کنید."}
              </div>
            )}

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-[12px] text-[var(--text-muted)]">دارایی</span>
                  <select
                    value={selectedCoin}
                    onChange={(e) => {
                      setSelectedCoin(e.target.value);
                      setNetworkIdx(0);
                    }}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] outline-none"
                  >
                    {wallets.map((w) => (
                      <option key={w.coin} value={w.coin}>
                        {w.nameFa} ({w.coin})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] text-[var(--text-muted)]">شبکه / مسیر تسویه</span>
                  <select
                    value={networkIdx}
                    onChange={(e) => setNetworkIdx(Number(e.target.value))}
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] outline-none"
                  >
                    {activeWallet.networks.map((n, i) => (
                      <option key={n.code} value={i}>
                        {n.code} — Fee: {n.withdrawFee}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-[12px] text-[var(--text-muted)]">
                  {activeWallet.isFiat ? "شماره شبا تایید‌شده (IR...)" : "آدرس مقصد بلاکچین"}
                </span>
                <input
                  value={wdAddr}
                  onChange={(e) => setWdAddr(e.target.value)}
                  placeholder={activeWallet.isFiat ? "IR820560081180001234567801" : "T... / 0x... / bc1q..."}
                  className={cn(
                    "font-mono-ltr w-full rounded-lg border bg-[var(--bg-canvas)] px-3 py-2.5 text-[13px] outline-none",
                    wdCheck
                      ? wdCheck.valid
                        ? "border-[#00B87C]/60"
                        : "border-[#F04452]/70"
                      : "border-[var(--border-hairline)]"
                  )}
                />
                {wdCheck && (
                  <span
                    className={cn(
                      "mt-1 block text-[11px]",
                      wdCheck.valid ? "text-[#00B87C]" : "text-[#F04452]"
                    )}
                  >
                    {wdCheck.valid
                      ? `فرمت آدرس / شبا روی شبکه ${activeNet.code} معتبر است.`
                      : wdCheck.reason}
                  </span>
                )}
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 flex justify-between text-[12px] text-[var(--text-muted)]">
                    <span>مقدار برداشت</span>
                    <span className="font-mono-ltr">
                      قابل برداشت: {formatMoney(activeWallet.buckets.spot, activeWallet.isFiat ? "TMN" : "ASSET")}
                    </span>
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={wdAmount}
                    onChange={(e) => setWdAmount(e.target.value)}
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] text-[var(--text-muted)]">کد تایید دومرحله‌ای (TOTP / 2FA)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="one-time-code"
                    value={wdOtp}
                    onChange={(e) => setWdOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="123456"
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px] tracking-widest outline-none"
                  />
                </label>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-[var(--accent-gold)]/35 bg-[var(--accent-gold-soft)] p-3 text-[11px] text-[var(--accent-gold)]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  برداشت‌های معادل ۵,۰۰۰ USDT به بالا به‌صورت خودکار به صف تایید دونفره (Maker-Checker) و بررسی امنیتی ارجاع می‌شوند.
                </span>
              </div>

              <button
                type="submit"
                disabled={emergencyLock || globalCircuitBreaker}
                className="w-full rounded-lg bg-[#00B87C] py-2.5 text-[13px] font-bold text-[#0A0B0E] disabled:opacity-40"
              >
                ثبت درخواست برداشت امن ({activeNet.code})
              </button>
            </form>
          </div>
        )}

        {tab === "transfer" && (
          <div className="max-w-lg rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <h3 className="mb-4 text-[15px] font-bold">انتقال آنی و بدون کارمزد بین کیف‌پول‌ها</h3>
            <form onSubmit={handleTransfer} className="space-y-3.5">
              <label className="block">
                <span className="mb-1 block text-[12px] text-[var(--text-muted)]">دارایی</span>
                <select
                  value={tfCoin}
                  onChange={(e) => setTfCoin(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px]"
                >
                  {wallets.map((w) => (
                    <option key={w.coin} value={w.coin}>
                      {w.nameFa} ({w.coin})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-[12px] text-[var(--text-muted)]">از کیف‌پول</span>
                  <select
                    value={tfFrom}
                    onChange={(e) => setTfFrom(e.target.value as typeof tfFrom)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px]"
                  >
                    <option value="spot">اسپات</option>
                    <option value="futures">تعهدی</option>
                    <option value="earn">خزانه / Earn</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-[12px] text-[var(--text-muted)]">به کیف‌پول</span>
                  <select
                    value={tfTo}
                    onChange={(e) => setTfTo(e.target.value as typeof tfTo)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px]"
                  >
                    <option value="futures">تعهدی</option>
                    <option value="spot">اسپات</option>
                    <option value="earn">خزانه / Earn</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="mb-1 block text-[12px] text-[var(--text-muted)]">مقدار</span>
                <input
                  type="number"
                  step="any"
                  value={tfAmount}
                  onChange={(e) => setTfAmount(e.target.value)}
                  className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[13px]"
                />
              </label>
              <button type="submit" className="w-full rounded-lg bg-[#00B87C] py-2.5 text-[13px] font-bold text-[#0A0B0E]">
                انجام انتقال داخلی آنی
              </button>
            </form>
          </div>
        )}

        {tab === "history" && (
          <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[12px]">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">شناسه</th>
                    <th className="px-3 py-3 font-medium">نوع</th>
                    <th className="px-3 py-3 font-medium">دارایی / شبکه</th>
                    <th className="px-3 py-3 font-medium">مقدار خالص</th>
                    <th className="px-3 py-3 font-medium">مسیر / روش</th>
                    <th className="px-3 py-3 font-medium">مرجع تراکنش</th>
                    <th className="px-3 py-3 font-medium">وضعیت</th>
                    <th className="px-4 py-3 font-medium">زمان</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="font-mono-ltr px-4 py-3 text-[var(--text-muted)]">{tx.id}</td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                            tx.direction === "deposit" ? "bg-[#00B87C]/15 text-[#00B87C]" : "bg-[#F04452]/15 text-[#F04452]"
                          )}
                        >
                          {tx.direction === "deposit" ? "واریز" : "برداشت"}
                        </span>
                      </td>
                      <td className="font-mono-ltr px-3 py-3 font-medium">
                        {tx.coin} · {tx.network}
                      </td>
                      <td className="font-mono-ltr px-3 py-3">
                        {formatMoney(tx.net, tx.coin === "TMN" ? "TMN" : "ASSET")}
                      </td>
                      <td className="px-3 py-3 text-[11px] text-[var(--text-muted)]">{tx.method}</td>
                      <td className="font-mono-ltr px-3 py-3 text-[11px] text-[var(--text-muted)]">{tx.txRef}</td>
                      <td className="px-3 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-medium",
                            tx.status === "completed"
                              ? "bg-[#00B87C]/15 text-[#00B87C]"
                              : tx.status === "maker_checker"
                              ? "bg-[#D4A853]/15 text-[#D4A853]"
                              : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                          )}
                        >
                          {tx.status === "completed" ? "تکمیل" : tx.status === "maker_checker" ? "تایید دوامضایی" : "در حال بررسی"}
                        </span>
                      </td>
                      <td className="font-mono-ltr px-4 py-3 text-[11px] text-[var(--text-muted)]">{tx.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </UserShell>
  );
}
