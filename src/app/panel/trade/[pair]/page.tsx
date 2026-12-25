"use client";

import React, { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronDown,
  Zap,
  CandlestickChart,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  X,
} from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { CoinIcon } from "@/components/CoinIcon";
import { TradingChart } from "@/components/TradingChart";
import { useArka } from "@/lib/store";
import { generateOrderBook } from "@/lib/mock-data";
import { cn, formatMoney, formatPercent } from "@/lib/format";

const SPOT_TYPES = [
  { key: "limit", label: "محدود" },
  { key: "market", label: "بازار" },
  { key: "stop-limit", label: "استاپ‌لیمیت" },
  { key: "stop-market", label: "استاپ‌مارکت" },
  { key: "oco", label: "OCO" },
] as const;

export default function TradePairPage() {
  const params = useParams<{ pair: string }>();
  const router = useRouter();
  const { markets, wallets, orders, placeOrder, cancelOrder, privacyMode, notify } = useArka();

  const pairParam = (params?.pair ?? "BTC-USDT").toUpperCase();
  const market = markets.find((m) => m.symbol === pairParam) ?? markets[4] ?? markets[0];

  const [mode, setMode] = useState<"pro" | "easy">("pro");
  const [marketMode, setMarketMode] = useState<"spot" | "futures">("spot");
  const [spotType, setSpotType] = useState<(typeof SPOT_TYPES)[number]["key"]>("limit");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [futSide, setFutSide] = useState<"long" | "short">("long");
  const [pairMenuOpen, setPairMenuOpen] = useState(false);

  const [priceInput, setPriceInput] = useState(String(market.last));
  const [stopInput, setStopInput] = useState(String(Number((market.last * 0.985).toFixed(market.priceDecimals))));
  const [amountInput, setAmountInput] = useState(market.quote === "TMN" ? "10" : "0.01");
  const [pct, setPct] = useState(0);

  // Futures state
  const [leverage, setLeverage] = useState(3);
  const [collateralInput, setCollateralInput] = useState("250");
  const [tpInput, setTpInput] = useState("");
  const [slInput, setSlInput] = useState("");

  // Easy mode state
  const [easyAmount, setEasyAmount] = useState(market.quote === "TMN" ? "5000000" : "250");
  const [bottomTab, setBottomTab] = useState<"open" | "positions" | "history">("open");

  const orderBook = useMemo(
    () => generateOrderBook(market.last, market.spreadPct, market.priceDecimals),
    [market.last, market.spreadPct, market.priceDecimals]
  );

  const baseWallet = wallets.find((w) => w.coin === market.base);
  const quoteWallet = wallets.find((w) => w.coin === market.quote);
  const availBase = baseWallet?.buckets.spot ?? 0;
  const availQuote = quoteWallet?.buckets.spot ?? 0;
  const availFutures = wallets.find((w) => w.coin === "USDT")?.buckets.futures ?? 0;

  const effectivePrice = spotType === "market" ? market.last : Number(priceInput) || market.last;
  const numericAmount = Number(amountInput) || 0;
  const totalVal = effectivePrice * numericAmount;
  const estFeePct = spotType === "limit" ? market.makerFeePct : market.takerFeePct;
  const estFee = (totalVal * estFeePct) / 100;

  const numericCollateral = Number(collateralInput) || 0;
  const futNotional = numericCollateral * leverage;
  const futAmount = market.last > 0 ? futNotional / market.last : 0;
  const liqPrice =
    futSide === "long"
      ? market.last * (1 - 0.9 / Math.max(leverage, 1))
      : market.last * (1 + 0.9 / Math.max(leverage, 1));

  const handleSelectPair = (sym: string) => {
    setPairMenuOpen(false);
    const next = markets.find((m) => m.symbol === sym);
    if (next) {
      setPriceInput(String(next.last));
      setStopInput(String(Number((next.last * 0.985).toFixed(next.priceDecimals))));
      setAmountInput(next.quote === "TMN" ? "10" : "0.01");
      if (!next.hasFutures && marketMode === "futures") {
        setMarketMode("spot");
      }
    }
    router.push(`/panel/trade/${sym}`);
  };

  const applyPct = (p: number) => {
    setPct(p);
    if (side === "buy") {
      const budget = (availQuote * p) / 100;
      const amt = effectivePrice > 0 ? budget / effectivePrice : 0;
      setAmountInput(amt > 0 ? amt.toFixed(market.amountDecimals) : "0");
    } else {
      const amt = (availBase * p) / 100;
      setAmountInput(amt > 0 ? amt.toFixed(market.amountDecimals) : "0");
    }
  };

  const submitSpot = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount <= 0) {
      notify("لطفاً مقدار سفارش را وارد کنید.", "error");
      return;
    }
    placeOrder({
      pair: market.displaySymbol,
      market: "spot",
      type: spotType,
      side,
      price: effectivePrice,
      stopPrice: spotType === "stop-limit" || spotType === "stop-market" || spotType === "oco" ? Number(stopInput) : undefined,
      amount: numericAmount,
      total: totalVal,
      fee: estFee,
      feeRole: spotType === "limit" ? "Maker" : "Taker",
    });
  };

  const submitFutures = (e: React.FormEvent) => {
    e.preventDefault();
    if (!market.hasFutures) {
      notify("بازار تعهدی برای این جفت‌ارز فعال نیست.", "warning");
      return;
    }
    if (numericCollateral < (market.minCollateral ?? 5)) {
      notify(`حداقل وثیقه ${market.minCollateral ?? 5} تتر است.`, "error");
      return;
    }
    placeOrder({
      pair: market.displaySymbol,
      market: "futures",
      type: "market",
      side: futSide,
      price: market.last,
      amount: Number(futAmount.toFixed(market.amountDecimals)),
      total: futNotional,
      fee: futNotional * (market.takerFeePct / 100),
      feeRole: "Taker",
      leverage,
      collateral: numericCollateral,
      liqPrice: Number(liqPrice.toFixed(market.priceDecimals)),
      tp: tpInput ? Number(tpInput) : undefined,
      sl: slInput ? Number(slInput) : undefined,
    });
  };

  const submitEasy = () => {
    const val = Number(easyAmount) || 0;
    if (val <= 0) {
      notify("مبلغ تبدیل را وارد کنید.", "error");
      return;
    }
    const amt = side === "buy" ? val / market.buyPrice : val;
    placeOrder({
      pair: market.displaySymbol,
      market: "spot",
      type: "market",
      side,
      price: side === "buy" ? market.buyPrice : market.sellPrice,
      amount: Number(amt.toFixed(market.amountDecimals)),
      total: side === "buy" ? val : val * market.sellPrice,
      fee: val * (market.takerFeePct / 100),
      feeRole: "Taker",
    });
  };

  const openSpotOrders = orders.filter((o) => o.market === "spot" && o.status === "open");
  const openPositions = orders.filter((o) => o.market === "futures" && o.status === "open");
  const historyOrders = orders.filter((o) => o.status !== "open");

  return (
    <UserShell fullBleed>
      <div className="flex flex-col border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        {/* Compact Pair Ticker Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setPairMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 transition hover:border-[var(--border-strong)]"
              >
                <CoinIcon symbol={market.base} size="sm" />
                <div className="text-right">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-ltr text-[14px] font-bold">{market.displaySymbol}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">{market.baseNameFa}</div>
                </div>
              </button>

              {pairMenuOpen && (
                <div className="absolute right-0 top-12 z-40 w-72 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
                  <div className="border-b border-[var(--border-hairline)] px-3 py-2 text-[11px] text-[var(--text-muted)]">
                    انتخاب بازار معاملاتی
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-hairline)]">
                    {markets.map((m) => (
                      <button
                        key={m.symbol}
                        onClick={() => handleSelectPair(m.symbol)}
                        className={cn(
                          "flex w-full items-center justify-between px-3 py-2 text-right transition hover:bg-[var(--bg-elevated)]",
                          m.symbol === market.symbol && "bg-[var(--bg-elevated)]"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <CoinIcon symbol={m.base} size="xs" />
                          <div>
                            <div className="font-mono-ltr text-[12px] font-semibold">{m.displaySymbol}</div>
                            <div className="text-[10px] text-[var(--text-muted)]">{m.baseNameFa}</div>
                          </div>
                        </div>
                        <div className="text-left">
                          <div className="font-mono-ltr text-[12px]">
                            {formatMoney(m.last, m.quote, m.priceDecimals)}
                          </div>
                          <div
                            className={cn(
                              "font-mono-ltr text-[10px]",
                              m.change24h >= 0 ? "text-[#00B87C]" : "text-[#F04452]"
                            )}
                          >
                            {formatPercent(m.change24h)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div>
              <div
                className={cn(
                  "font-mono-ltr text-[18px] font-bold leading-tight",
                  market.change24h >= 0 ? "text-[#00B87C]" : "text-[#F04452]"
                )}
              >
                {formatMoney(market.last, market.quote, market.priceDecimals)}
                <span className="ml-1 text-[11px] font-normal text-[var(--text-muted)]">{market.quote}</span>
              </div>
              <div
                className={cn(
                  "font-mono-ltr text-[11px]",
                  market.change24h >= 0 ? "text-[#00B87C]" : "text-[#F04452]"
                )}
              >
                {formatPercent(market.change24h)} (۲۴ساعت)
              </div>
            </div>

            <div className="hidden items-center gap-5 border-r border-[var(--border-hairline)] pr-4 text-[11px] md:flex">
              <div>
                <div className="text-[var(--text-muted)]">سقف ۲۴ساعت</div>
                <div className="font-mono-ltr font-medium">
                  {formatMoney(market.high24h, market.quote, market.priceDecimals)}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">کف ۲۴ساعت</div>
                <div className="font-mono-ltr font-medium">
                  {formatMoney(market.low24h, market.quote, market.priceDecimals)}
                </div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">اسپرد</div>
                <div className="font-mono-ltr font-medium">{market.spreadPct.toFixed(2)}%</div>
              </div>
              <div>
                <div className="text-[var(--text-muted)]">کارمزد Maker/Taker</div>
                <div className="font-mono-ltr font-medium">
                  {market.makerFeePct}% / {market.takerFeePct}%
                </div>
              </div>
            </div>
          </div>

          {/* Easy <-> Pro toggle */}
          <div className="flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5 text-[12px]">
            <button
              onClick={() => setMode("easy")}
              className={cn(
                "flex items-center gap-1 rounded-md px-3 py-1 transition",
                mode === "easy" ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-main)]" : "text-[var(--text-muted)]"
              )}
            >
              <Zap className="h-3.5 w-3.5 text-[#D4A853]" />
              معامله آسان
            </button>
            <button
              onClick={() => setMode("pro")}
              className={cn(
                "flex items-center gap-1 rounded-md px-3 py-1 transition",
                mode === "pro" ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-main)]" : "text-[var(--text-muted)]"
              )}
            >
              <CandlestickChart className="h-3.5 w-3.5 text-[#00B87C]" />
              حرفه‌ای (Pro)
            </button>
          </div>
        </div>
      </div>

      {mode === "easy" ? (
        <div className="mx-auto max-w-xl px-4 py-8">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[16px] font-bold">تبدیل سریع {market.baseNameFa}</h2>
              <span className="rounded-full border border-[#00B87C]/30 bg-[#00B87C]/10 px-2.5 py-0.5 text-[11px] text-[#00B87C]">
                تسویه آنی
              </span>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-[var(--bg-canvas)] p-1">
              <button
                onClick={() => setSide("buy")}
                className={cn(
                  "rounded-md py-2 text-[13px] font-semibold transition",
                  side === "buy" ? "bg-[#00B87C] text-[#0A0B0E]" : "text-[var(--text-muted)]"
                )}
              >
                خرید {market.base}
              </button>
              <button
                onClick={() => setSide("sell")}
                className={cn(
                  "rounded-md py-2 text-[13px] font-semibold transition",
                  side === "sell" ? "bg-[#F04452] text-white" : "text-[var(--text-muted)]"
                )}
              >
                فروش {market.base}
              </button>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 flex justify-between text-[11px] text-[var(--text-muted)]">
                  <span>{side === "buy" ? `پرداخت (${market.quote})` : `فروش (${market.base})`}</span>
                  <span className="font-mono-ltr">
                    موجودی:{" "}
                    {privacyMode
                      ? "••••"
                      : side === "buy"
                      ? formatMoney(availQuote, market.quote)
                      : formatMoney(availBase, "ASSET", market.amountDecimals)}
                  </span>
                </div>
                <input
                  type="number"
                  value={easyAmount}
                  onChange={(e) => setEasyAmount(e.target.value)}
                  className="font-mono-ltr w-full bg-transparent text-[20px] font-bold outline-none"
                />
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 text-[11px] text-[var(--text-muted)]">دریافت تخمینی</div>
                <div className="font-mono-ltr text-[20px] font-bold text-[#00B87C]">
                  {side === "buy"
                    ? `${((Number(easyAmount) || 0) / market.buyPrice).toFixed(market.amountDecimals)} ${market.base}`
                    : `${formatMoney((Number(easyAmount) || 0) * market.sellPrice, market.quote, market.priceDecimals)} ${market.quote}`}
                </div>
              </div>

              <div className="flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                <span>نرخ تضمین‌شده</span>
                <span className="font-mono-ltr text-[var(--text-main)]">
                  {formatMoney(side === "buy" ? market.buyPrice : market.sellPrice, market.quote, market.priceDecimals)} {market.quote}
                </span>
              </div>

              <button
                onClick={submitEasy}
                className={cn(
                  "w-full rounded-xl py-3 text-[14px] font-bold transition",
                  side === "buy"
                    ? "bg-[#00B87C] text-[#0A0B0E] hover:opacity-95"
                    : "bg-[#F04452] text-white hover:opacity-95"
                )}
              >
                {side === "buy" ? `تایید خرید آنی ${market.base}` : `تایید فروش آنی ${market.base}`}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Pro Terminal Grid — Submit buttons stay ABOVE the fold on desktop */
        <div className="grid grid-cols-1 gap-px bg-[var(--border-hairline)] xl:grid-cols-[minmax(0,1fr)_270px_330px]">
          {/* Column 1: Chart + Orders Table */}
          <div className="flex flex-col bg-[var(--bg-canvas)]">
            <div className="p-3">
              <TradingChart
                symbol={market.displaySymbol}
                basePrice={market.last}
                quote={market.quote}
                priceDecimals={market.priceDecimals}
                domesticEnabled={market.domesticEnabled}
                marketSource={market.marketSource}
              />
            </div>

            {/* Bottom Tabs */}
            <div className="flex-1 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4">
                <div className="flex gap-5 text-[12px]">
                  {[
                    { k: "open", label: `سفارشات باز اسپات (${openSpotOrders.length})` },
                    { k: "positions", label: `پوزیشن‌های تعهدی (${openPositions.length})` },
                    { k: "history", label: `تاریخچه معاملات (${historyOrders.length})` },
                  ].map((t) => (
                    <button
                      key={t.k}
                      onClick={() => setBottomTab(t.k as typeof bottomTab)}
                      className={cn(
                        "border-b-2 py-2.5 font-medium transition",
                        bottomTab === t.k
                          ? "border-[#00B87C] text-[var(--text-main)]"
                          : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <Link href="/panel/orders" className="text-[11px] text-[#00B87C] hover:underline">
                  مشاهده همه
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-[12px]">
                  <thead className="border-b border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)]">
                    <tr>
                      <th className="px-4 py-2 font-medium">بازار / نوع</th>
                      <th className="px-3 py-2 font-medium">سمت</th>
                      <th className="px-3 py-2 font-medium">قیمت</th>
                      <th className="px-3 py-2 font-medium">مقدار</th>
                      <th className="px-3 py-2 font-medium">کل / سودوزیان</th>
                      <th className="px-3 py-2 font-medium">وضعیت</th>
                      <th className="px-4 py-2 font-medium text-left">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    {(bottomTab === "open"
                      ? openSpotOrders
                      : bottomTab === "positions"
                      ? openPositions
                      : historyOrders
                    ).map((o) => (
                      <tr key={o.id} className="hover:bg-[var(--bg-elevated)]/50">
                        <td className="px-4 py-2.5">
                          <div className="font-mono-ltr font-semibold">{o.pair}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">
                            {o.market === "futures" ? `تعهدی ${o.leverage}x` : o.type.toUpperCase()}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={cn(
                              "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                              o.side === "buy" || o.side === "long"
                                ? "bg-[#00B87C]/15 text-[#00B87C]"
                                : "bg-[#F04452]/15 text-[#F04452]"
                            )}
                          >
                            {o.side === "buy" ? "خرید" : o.side === "sell" ? "فروش" : o.side === "long" ? "لانگ" : "شورت"}
                          </span>
                        </td>
                        <td className="font-mono-ltr px-3 py-2.5">
                          {formatMoney(o.price, o.pair.endsWith("TMN") ? "TMN" : "USDT")}
                        </td>
                        <td className="font-mono-ltr px-3 py-2.5">{o.amount}</td>
                        <td className="font-mono-ltr px-3 py-2.5">
                          {o.market === "futures" && o.pnl !== undefined ? (
                            <span className={o.pnl >= 0 ? "text-[#00B87C]" : "text-[#F04452]"}>
                              {o.pnl >= 0 ? "+" : ""}
                              {o.pnl.toFixed(2)} USDT
                            </span>
                          ) : (
                            formatMoney(o.total, o.pair.endsWith("TMN") ? "TMN" : "USDT")
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-[11px] text-[var(--text-muted)]">
                          {o.status === "open" ? "باز" : o.status === "filled" ? "تکمیل‌شده" : "لغوشده"}
                        </td>
                        <td className="px-4 py-2.5 text-left">
                          {o.status === "open" && (
                            <button
                              onClick={() => cancelOrder(o.id)}
                              className="inline-flex items-center gap-1 rounded border border-[#F04452]/30 px-2 py-0.5 text-[10px] text-[#F04452] hover:bg-[#F04452]/10"
                            >
                              <X className="h-3 w-3" />
                              لغو
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {(bottomTab === "open"
                      ? openSpotOrders
                      : bottomTab === "positions"
                      ? openPositions
                      : historyOrders
                    ).length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-[12px] text-[var(--text-muted)]">
                          موردی برای نمایش در این بخش وجود ندارد.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Column 2: Order Book (Fixed headers: قیمت | مقدار | مجموع + depth bars) */}
          <div className="flex flex-col bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-3 py-2.5">
              <span className="text-[12px] font-semibold">دفتر سفارشات</span>
              <span className="font-mono-ltr text-[10px] text-[var(--text-muted)]">{market.marketSource}</span>
            </div>
            <div className="grid grid-cols-3 border-b border-[var(--border-hairline)] px-3 py-1.5 text-[10px] text-[var(--text-muted)]">
              <span className="text-right">قیمت ({market.quote})</span>
              <span className="text-center">مقدار ({market.base})</span>
              <span className="text-left">مجموع</span>
            </div>

            <div className="flex flex-col divide-y divide-transparent py-1">
              {orderBook.asks.slice(2).map((row, idx) => (
                <button
                  key={`a-${idx}`}
                  onClick={() => setPriceInput(String(row.price))}
                  className="relative grid grid-cols-3 items-center px-3 py-[3px] text-[11px] hover:bg-[var(--bg-elevated)]"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#F04452]/12"
                    style={{ width: `${Math.min(100, (row.total / orderBook.maxTotal) * 100)}%` }}
                  />
                  <span className="font-mono-ltr relative text-right text-[#F04452]">
                    {formatMoney(row.price, market.quote, market.priceDecimals)}
                  </span>
                  <span className="font-mono-ltr relative text-center text-[var(--text-main)]">{row.amount.toFixed(4)}</span>
                  <span className="font-mono-ltr relative text-left text-[var(--text-muted)]">{row.total.toFixed(3)}</span>
                </button>
              ))}
            </div>

            <div className="my-1 flex items-center justify-between border-y border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className={cn("font-mono-ltr text-[14px] font-bold", market.change24h >= 0 ? "text-[#00B87C]" : "text-[#F04452]")}>
                {formatMoney(market.last, market.quote, market.priceDecimals)}
              </span>
              <span className="text-[10px] text-[var(--text-muted)]">اسپرد {market.spreadPct.toFixed(2)}%</span>
            </div>

            <div className="flex flex-col py-1">
              {orderBook.bids.slice(0, 8).map((row, idx) => (
                <button
                  key={`b-${idx}`}
                  onClick={() => setPriceInput(String(row.price))}
                  className="relative grid grid-cols-3 items-center px-3 py-[3px] text-[11px] hover:bg-[var(--bg-elevated)]"
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#00B87C]/12"
                    style={{ width: `${Math.min(100, (row.total / orderBook.maxTotal) * 100)}%` }}
                  />
                  <span className="font-mono-ltr relative text-right text-[#00B87C]">
                    {formatMoney(row.price, market.quote, market.priceDecimals)}
                  </span>
                  <span className="font-mono-ltr relative text-center text-[var(--text-main)]">{row.amount.toFixed(4)}</span>
                  <span className="font-mono-ltr relative text-left text-[var(--text-muted)]">{row.total.toFixed(3)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Column 3: Compact Order Ticket — ALWAYS above the fold on desktop */}
          <div className="flex flex-col bg-[var(--bg-surface)] p-3.5">
            {/* Spot / Futures switcher */}
            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-[var(--bg-canvas)] p-1 text-[12px]">
              <button
                onClick={() => setMarketMode("spot")}
                className={cn(
                  "rounded-md py-1.5 font-semibold transition",
                  marketMode === "spot" ? "bg-[var(--bg-elevated)] text-[var(--text-main)]" : "text-[var(--text-muted)]"
                )}
              >
                اسپات (Spot)
              </button>
              <button
                onClick={() => {
                  if (!market.hasFutures) {
                    notify("بازار تعهدی فقط روی جفت‌ارزهای منتخب تتری فعال است.", "info");
                    return;
                  }
                  setMarketMode("futures");
                }}
                className={cn(
                  "rounded-md py-1.5 font-semibold transition",
                  marketMode === "futures" ? "bg-[var(--bg-elevated)] text-[#D4A853]" : "text-[var(--text-muted)]",
                  !market.hasFutures && "opacity-45"
                )}
              >
                تعهدی (Futures)
              </button>
            </div>

            {marketMode === "spot" ? (
              <form onSubmit={submitSpot} className="flex flex-col gap-2.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSide("buy")}
                    className={cn(
                      "rounded-lg py-2 text-[13px] font-bold transition",
                      side === "buy" ? "bg-[#00B87C] text-[#0A0B0E]" : "border border-[var(--border-hairline)] text-[var(--text-muted)]"
                    )}
                  >
                    خرید {market.base}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSide("sell")}
                    className={cn(
                      "rounded-lg py-2 text-[13px] font-bold transition",
                      side === "sell" ? "bg-[#F04452] text-white" : "border border-[var(--border-hairline)] text-[var(--text-muted)]"
                    )}
                  >
                    فروش {market.base}
                  </button>
                </div>

                {/* 5 Order Types */}
                <div className="flex flex-wrap gap-1">
                  {SPOT_TYPES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSpotType(t.key)}
                      className={cn(
                        "rounded px-2 py-1 text-[10px] font-medium transition",
                        spotType === t.key
                          ? "bg-[var(--bg-elevated)] text-[var(--text-main)] border border-[var(--border-strong)]"
                          : "text-[var(--text-muted)] border border-transparent hover:border-[var(--border-hairline)]"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>موجودی در دسترس</span>
                  <span className="font-mono-ltr text-[var(--text-main)]">
                    {privacyMode
                      ? "••••"
                      : side === "buy"
                      ? `${formatMoney(availQuote, market.quote)} ${market.quote}`
                      : `${formatMoney(availBase, "ASSET", market.amountDecimals)} ${market.base}`}
                  </span>
                </div>

                {(spotType === "stop-limit" || spotType === "stop-market" || spotType === "oco") && (
                  <label className="block">
                    <span className="mb-1 block text-[10px] text-[var(--text-muted)]">قیمت توقف (Stop)</span>
                    <div dir="ltr" className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5">
                      <input
                        type="number"
                        step="any"
                        value={stopInput}
                        onChange={(e) => setStopInput(e.target.value)}
                        className="font-mono-ltr min-w-0 flex-1 bg-transparent text-left text-[13px] outline-none"
                      />
                      <span className="font-mono-ltr shrink-0 text-[10px] text-[var(--text-muted)]">{market.quote}</span>
                    </div>
                  </label>
                )}

                <label className="block">
                  <span className="mb-1 block text-[10px] text-[var(--text-muted)]">
                    {spotType === "market" ? "قیمت (بهترین نرخ بازار)" : "قیمت سفارش"}
                  </span>
                  <div dir="ltr" className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5">
                    <input
                      type="number"
                      step="any"
                      disabled={spotType === "market"}
                      value={spotType === "market" ? market.last : priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      className="font-mono-ltr min-w-0 flex-1 bg-transparent text-left text-[13px] outline-none disabled:opacity-60"
                    />
                    <span className="font-mono-ltr shrink-0 text-[10px] text-[var(--text-muted)]">{market.quote}</span>
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1 block text-[10px] text-[var(--text-muted)]">مقدار</span>
                  <div dir="ltr" className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5">
                    <input
                      type="number"
                      step="any"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="font-mono-ltr min-w-0 flex-1 bg-transparent text-left text-[13px] outline-none"
                    />
                    <span className="font-mono-ltr shrink-0 text-[10px] text-[var(--text-muted)]">{market.base}</span>
                  </div>
                </label>

                {/* Percentage quick pills */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[25, 50, 75, 100].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyPct(p)}
                      className={cn(
                        "font-mono-ltr rounded border py-1 text-[10px] transition",
                        pct === p
                          ? "border-[#00B87C] bg-[#00B87C]/10 text-[#00B87C]"
                          : "border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)]"
                      )}
                    >
                      {p}%
                    </button>
                  ))}
                </div>

                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">ارزش کل</span>
                    <span className="font-mono-ltr font-medium">
                      {formatMoney(totalVal, market.quote)} {market.quote}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">
                      کارمزد ({spotType === "limit" ? "Maker" : "Taker"} {estFeePct}%)
                    </span>
                    <span className="font-mono-ltr text-[var(--text-muted)]">
                      {formatMoney(estFee, market.quote)} {market.quote}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn(
                    "w-full rounded-lg py-2.5 text-[13px] font-bold transition",
                    side === "buy"
                      ? "bg-[#00B87C] text-[#0A0B0E] hover:opacity-95"
                      : "bg-[#F04452] text-white hover:opacity-95"
                  )}
                >
                  {side === "buy" ? `ثبت سفارش خرید ${market.base}` : `ثبت سفارش فروش ${market.base}`}
                </button>
              </form>
            ) : (
              <form onSubmit={submitFutures} className="flex flex-col gap-2.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFutSide("long")}
                    className={cn(
                      "flex items-center justify-center gap-1 rounded-lg py-2 text-[13px] font-bold transition",
                      futSide === "long" ? "bg-[#00B87C] text-[#0A0B0E]" : "border border-[var(--border-hairline)] text-[var(--text-muted)]"
                    )}
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    لانگ (Long)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFutSide("short")}
                    className={cn(
                      "flex items-center justify-center gap-1 rounded-lg py-2 text-[13px] font-bold transition",
                      futSide === "short" ? "bg-[#F04452] text-white" : "border border-[var(--border-hairline)] text-[var(--text-muted)]"
                    )}
                  >
                    <TrendingDown className="h-3.5 w-3.5" />
                    شورت (Short)
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span>موجودی کیف تعهدی</span>
                  <span className="font-mono-ltr text-[var(--text-main)]">
                    {privacyMode ? "••••" : `${formatMoney(availFutures, "USDT")} USDT`}
                  </span>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-[var(--text-muted)]">اهرم (Isolated)</span>
                    <span className="font-mono-ltr font-bold text-[#D4A853]">{leverage}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={market.maxLeverageLong ?? 10}
                    value={leverage}
                    onChange={(e) => setLeverage(Number(e.target.value))}
                    className="w-full accent-[#D4A853]"
                  />
                </div>

                <label className="block">
                  <span className="mb-1 block text-[10px] text-[var(--text-muted)]">وثیقه (USDT)</span>
                  <input
                    type="number"
                    value={collateralInput}
                    onChange={(e) => setCollateralInput(e.target.value)}
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[13px] outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="mb-1 block text-[10px] text-[var(--text-muted)]">حد سود (TP)</span>
                    <input
                      type="number"
                      placeholder="اختیاری"
                      value={tpInput}
                      onChange={(e) => setTpInput(e.target.value)}
                      className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[12px] outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-[10px] text-[var(--text-muted)]">حد ضرر (SL)</span>
                    <input
                      type="number"
                      placeholder="اختیاری"
                      value={slInput}
                      onChange={(e) => setSlInput(e.target.value)}
                      className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[12px] outline-none"
                    />
                  </label>
                </div>

                <div className="rounded-lg border border-[#D4A853]/30 bg-[#D4A853]/5 px-3 py-2 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">ارزش پوزیشن</span>
                    <span className="font-mono-ltr">{formatMoney(futNotional, "USDT")} USDT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1 text-[#D4A853]">
                      <ShieldAlert className="h-3 w-3" />
                      قیمت لیکوئیدیشن تخمینی
                    </span>
                    <span className="font-mono-ltr font-semibold text-[#F04452]">
                      {formatMoney(liqPrice, "USDT", market.priceDecimals)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className={cn(
                    "w-full rounded-lg py-2.5 text-[13px] font-bold transition",
                    futSide === "long"
                      ? "bg-[#00B87C] text-[#0A0B0E] hover:opacity-95"
                      : "bg-[#F04452] text-white hover:opacity-95"
                  )}
                >
                  {futSide === "long" ? `باز کردن پوزیشن لانگ ${leverage}x` : `باز کردن پوزیشن شورت ${leverage}x`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </UserShell>
  );
}
