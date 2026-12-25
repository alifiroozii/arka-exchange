"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Layers,
  ArrowLeft,
  ArrowDownUp,
  Sparkles,
  CheckCircle2,
  Sun,
  Moon,
  ChevronDown,
} from "lucide-react";
import { ArkaLogo } from "@/components/brand/ArkaLogo";
import { CoinIcon } from "@/components/CoinIcon";
import { useArka } from "@/lib/store";
import { FEE_TIERS, USDT_TMN_RATE } from "@/lib/mock-data";
import { formatCompactTmn, formatMoney, formatPercent } from "@/lib/format";

function MiniSparkline({ points, positive }: { points: number[]; positive: boolean }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(max - min, 0.0001);
  const coords = points
    .map((p, i) => `${(i / (points.length - 1)) * 72},${24 - ((p - min) / range) * 20 - 2}`)
    .join(" ");
  return (
    <svg width="72" height="24" viewBox="0 0 72 24" className="overflow-visible">
      <polyline
        fill="none"
        stroke={positive ? "var(--accent-buy)" : "var(--accent-sell)"}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

const FAQS = [
  {
    q: "دارایی کاربران در آرکا کجا و چگونه نگهداری می‌شود؟",
    a: "بیش از ۹۰ درصد دارایی‌ها در کیف پول‌های سرد کاملاً آفلاین (Air-Gapped) با معماری چندامضایی 2-of-3 و 3-of-5 نگهداری می‌شوند. آدرس‌های واریز Watch-Only هستند و هیچ کلید خصوصی روی سرور وب وجود ندارد.",
  },
  {
    q: "تفاوت واریز درگاه شاپرکی با واریز شناسه‌دار جیبیت چیست؟",
    a: "واریز با درگاه بانکی (وندار) آنی و تا سقف ۲۵ میلیون تومان است؛ اما واریز شناسه‌دار ساتنا/پایا از طریق جیبیت پس از تطبیق کد ملی و شبا تا سقف ۵ میلیارد تومان در روز فعال می‌شود.",
  },
  {
    q: "بخش تحلیل هوشمند بازار دقیقاً چه کاری انجام می‌دهد؟",
    a: "با الهام از مدل‌های تحلیل چندلایه (نیتریمو)، وضعیت تکنیکال، حباب قیمتی داخلی، نرخ دلار و ریسک هر دارایی به‌صورت سناریومحور و همراه با هشدار سطوح کلیدی ارائه می‌شود.",
  },
  {
    q: "ساختار کارمزد Maker و Taker در آرکا چگونه محاسبه می‌شود؟",
    a: "سفارش‌گذاران (Maker) که به عمق بازار نقدینگی اضافه می‌کنند کارمزد کمتری پرداخت می‌کنند (از ۰.۱۰٪ تا ۰.۰۲٪ در سطوح VIP) و سفارشات آنی (Taker) کارمزد پلکانی شفاف دارند.",
  },
];

export default function LandingPage() {
  const { markets, insights, theme, toggleTheme } = useArka();
  const [tmnInput, setTmnInput] = useState("50000000");
  const [targetCoin, setTargetCoin] = useState<"USDT" | "PAXG" | "BTC">("USDT");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const amountNum = Number(tmnInput.replace(/,/g, "")) || 0;
  const targetRate = useMemo(() => {
    if (targetCoin === "USDT") return USDT_TMN_RATE;
    if (targetCoin === "PAXG") return 804_500_000;
    return 14_672_000_000;
  }, [targetCoin]);
  const feeTmn = amountNum * 0.0005;
  const received = amountNum > 0 ? (amountNum - feeTmn) / targetRate : 0;

  const featuredMarkets = markets.slice(0, 6);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-8">
            <Link href="/">
              <ArkaLogo />
            </Link>
            <nav className="hidden items-center gap-6 text-[13px] text-[var(--text-subtle)] md:flex">
              <a href="#markets" className="transition hover:text-[var(--text-main)]">
                بازارها
              </a>
              <Link href="/panel/trade/BTC-USDT" className="transition hover:text-[var(--text-main)]">
                معامله حرفه‌ای
              </Link>
              <Link href="/panel/wallets" className="transition hover:text-[var(--text-main)]">
                خزانه طلا
              </Link>
              <a href="#security" className="transition hover:text-[var(--text-main)]">
                امنیت سرد
              </a>
              <a href="#fees" className="transition hover:text-[var(--text-main)]">
                کارمزدها
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-lg border border-[var(--border-hairline)] p-2 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              aria-label="تغییر تم"
              title={theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              href="/auth/signin"
              className="rounded-lg border border-[var(--border-hairline)] px-3.5 py-2 text-[13px] font-medium text-[var(--text-main)] transition hover:bg-[var(--bg-elevated)]"
            >
              ورود
            </Link>
            <Link
              href="/panel"
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold"
            >
              <span>شروع معاملات</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero with architectural monolith visual */}
      <section className="relative overflow-hidden border-b border-[var(--border-hairline)]">
        <div className="pointer-events-none absolute inset-0 bg-transparent">
          <img
            src="/images/arka-vault-hero.jpg"
            alt="معماری خزانه سرد آرکا"
            className="h-full w-full object-cover object-left opacity-[0.08] dark:opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[var(--bg-canvas)] via-[var(--bg-canvas)]/92 to-[var(--bg-canvas)]/65 dark:via-[var(--bg-canvas)]/88 dark:to-[var(--bg-canvas)]/35" />
        </div>

        <div className="relative mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-16 md:px-6 lg:grid-cols-12 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/90 px-3 py-1 text-[11px] font-medium text-[var(--text-body)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-buy)]" />
              اثبات ذخایر زنده: <span className="font-mono-ltr font-semibold text-[var(--accent-buy)]">104.2%</span>
              <span className="text-[var(--text-dim)]">|</span>
              کیف‌پول سرد Multisig
            </div>

            <h1 className="max-w-2xl text-[34px] font-bold leading-[1.3] tracking-tight text-[var(--text-main)] md:text-[46px]">
              خزانه امن معاملات رمزارز و طلای دیجیتال
            </h1>

            <p className="max-w-xl text-[15px] leading-8 text-[var(--text-subtle)]">
              ترکیب انضباط مهندسی نهادی، کیف‌پول سرد سه‌لایه، احراز هویت چهارعاملی{" "}
              <strong className="text-[var(--text-main)]">جیبیت</strong>، کاستدی{" "}
              <strong className="text-[var(--text-main)]">بایتیکل</strong> و تحلیل هوشمند چندلایه بازار — بدون شلوغی، بدون افزونگی.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/auth/signup"
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-3 text-[14px] font-semibold"
              >
                ساخت حساب کاربری
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/panel/trade/BTC-USDT"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-5 py-3 text-[14px] font-medium text-[var(--text-main)] transition hover:bg-[var(--bg-elevated)]"
              >
                مشاهده ترمینال حرفه‌ای
              </Link>
              <Link
                href="/admin"
                className="text-[13px] text-[var(--accent-gold)] underline-offset-4 hover:underline"
              >
                دموی پنل مدیریت ←
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-[12px] text-[var(--text-subtle)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-buy)]" />
                کارمزد Maker از 0.02%
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-buy)]" />
                واریز شناسه‌دار تا ۵ میلیارد تومان
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-buy)]" />
                تایید دونفره Maker-Checker
              </span>
            </div>
          </div>

          {/* Instant Converter Card */}
          <div className="lg:col-span-5">
            <div className="surface-card rounded-xl p-5 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-[15px] font-semibold text-[var(--text-main)]">مبدل لحظه‌ای آرکا</h2>
                  <p className="text-[11px] text-[var(--text-subtle)]">محاسبه شفاف نرخ مرجع و کارمزد</p>
                </div>
                <span className="font-mono-ltr rounded border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--text-subtle)]">
                  LIVE ORACLE
                </span>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-subtle)]">
                    <span>پرداخت می‌کنم</span>
                    <span>حداقل: 100,000 تومان</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <input
                      value={tmnInput}
                      onChange={(e) => setTmnInput(e.target.value.replace(/[^\d]/g, ""))}
                      className="font-mono-ltr w-full bg-transparent text-[20px] font-semibold text-[var(--text-main)] outline-none"
                      placeholder="50000000"
                    />
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12px] font-medium">
                      <CoinIcon symbol="TMN" size="xs" />
                      تومان
                    </span>
                  </div>
                </div>

                <div className="flex justify-center">
                  <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-subtle)]">
                    <ArrowDownUp className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
                  <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--text-subtle)]">
                    <span>دریافت می‌کنم (خالص)</span>
                    <div className="flex items-center gap-1">
                      {(["USDT", "PAXG", "BTC"] as const).map((c) => (
                        <button
                          key={c}
                          onClick={() => setTargetCoin(c)}
                          className={`font-mono-ltr rounded px-1.5 py-0.5 text-[10px] transition ${
                            targetCoin === c
                              ? "bg-[var(--cta-bg)] text-[var(--cta-fg)] font-semibold"
                              : "bg-[var(--bg-surface)] text-[var(--text-subtle)]"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-mono-ltr text-[20px] font-semibold text-[var(--accent-buy)]">
                      {formatMoney(received, "ASSET", targetCoin === "USDT" ? 2 : 5)}
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono-ltr text-[12px] font-medium">
                      <CoinIcon symbol={targetCoin} size="xs" />
                      {targetCoin}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-3 text-[12px]">
                  <div className="flex items-center justify-between text-[var(--text-subtle)]">
                    <span>نرخ هر واحد</span>
                    <span className="font-mono-ltr text-[var(--text-main)]">
                      {formatMoney(targetRate, "TMN")} TMN
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[var(--text-subtle)]">
                    <span>کارمزد تخمینی (0.05%)</span>
                    <span className="font-mono-ltr text-[var(--text-main)]">
                      {formatMoney(feeTmn, "TMN")} TMN
                    </span>
                  </div>
                </div>

                <Link
                  href={`/panel/trade/${targetCoin}-TMN`}
                  className="btn-primary block w-full rounded-lg py-3 text-center text-[14px] font-semibold"
                >
                  ادامه خرید {targetCoin === "PAXG" ? "طلای دیجیتال" : targetCoin}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Markets Table */}
      <section id="markets" className="mx-auto max-w-[1280px] px-4 py-16 md:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[22px] font-bold">بازارهای زنده رمزارز و طلا</h2>
            <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
              دقت عددی استاندارد بر اساس tickSize هر نماد، بدون ارقام اضافی و با اردربوک عمیق
            </p>
          </div>
          <Link
            href="/panel/markets"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent-buy)] hover:underline"
          >
            مشاهده همه بازارها
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="surface-card overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-right">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[11px] text-[var(--text-dim)]">
                  <th className="px-4 py-3 font-medium">نماد</th>
                  <th className="px-4 py-3 font-medium">آخرین قیمت</th>
                  <th className="px-4 py-3 font-medium">تغییر ۲۴ ساعته</th>
                  <th className="px-4 py-3 font-medium">روند ۷ روز</th>
                  <th className="px-4 py-3 font-medium">حجم ۲۴ ساعته</th>
                  <th className="px-4 py-3 font-medium text-left">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {featuredMarkets.map((m) => (
                  <tr key={m.id} className="transition hover:bg-[var(--bg-elevated)]/50">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <CoinIcon symbol={m.base} size="md" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono-ltr text-[13px] font-semibold">
                              {m.displaySymbol}
                            </span>
                            {m.category === "gold" && (
                              <span className="rounded bg-[var(--accent-gold-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-gold)]">
                                طلا
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[var(--text-subtle)]">{m.baseNameFa}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-mono-ltr text-[13px] font-medium">
                        {formatMoney(m.last, m.quote, m.priceDecimals)}{" "}
                        <span className="text-[11px] text-[var(--text-dim)]">{m.quote}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-mono-ltr inline-flex rounded px-2 py-0.5 text-[12px] font-medium ${
                          m.change24h >= 0
                            ? "bg-[var(--accent-buy-soft)] text-[var(--accent-buy)]"
                            : "bg-[var(--accent-sell-soft)] text-[var(--accent-sell)]"
                        }`}
                      >
                        {formatPercent(m.change24h)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <MiniSparkline points={m.sparkline} positive={m.change24h >= 0} />
                    </td>
                    <td className="px-4 py-3.5 text-[12px] text-[var(--text-subtle)]">
                      {m.volumeUnit === "TMN" ? (
                        formatCompactTmn(m.volume24h)
                      ) : (
                        <span className="font-mono-ltr">
                          {formatMoney(m.volume24h / 1_000_000, "USDT", 1)}M USDT
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-left">
                      <Link
                        href={`/panel/trade/${m.symbol}`}
                        className="inline-flex rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-[12px] font-medium transition hover:bg-[var(--bg-elevated)]"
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
      </section>

      {/* 3-Tier Cold Storage Bento */}
      <section id="security" className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/50">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono-ltr text-[11px] font-semibold tracking-wider text-[var(--accent-gold)]">
                3-TIER CUSTODY ARCHITECTURE
              </span>
              <h2 className="mt-1 text-[22px] font-bold">معماری کیف‌پول سرد سه‌لایه و اثبات ذخایر</h2>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-[12px]">
              نسبت پوشش ذخایر لحظه‌ای:{" "}
              <span className="font-mono-ltr font-bold text-[var(--accent-buy)]">104.2%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="surface-card rounded-xl p-5">
              <div className="mb-4 inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5 text-[var(--text-main)]">
                <Layers className="h-5 w-5" />
              </div>
              <h3 className="text-[15px] font-semibold">لایه ۱: آدرس‌های Watch-Only</h3>
              <p className="mt-2 text-[13px] leading-7 text-[var(--text-subtle)]">
                تولید آدرس واریز با xpub و درایور بایتیکل بدون نگهداری کلید خصوصی روی سرور وب. Sweep خودکار فقط به آدرس‌های ثابت Allowlist مجاز است.
              </p>
            </div>

            <div className="surface-card rounded-xl p-5">
              <div className="mb-4 inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5 text-[var(--accent-buy)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-[15px] font-semibold">لایه ۲: کیف‌پول گرم محدودشده (۷٪)</h3>
              <p className="mt-2 text-[13px] leading-7 text-[var(--text-subtle)]">
                امضای ایزوله روی شبکه خصوصی WireGuard با سقف خروجی ساعتی، تایید دونفره Maker-Checker و قطع‌کننده اضطراری (Circuit Breaker).
              </p>
            </div>

            <div className="surface-card rounded-xl p-5">
              <div className="mb-4 inline-flex rounded-lg border border-[var(--accent-gold)]/30 bg-[var(--accent-gold-soft)] p-2.5 text-[var(--accent-gold)]">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="text-[15px] font-semibold">لایه ۳: خزانه سرد Multisig (۹۳٪)</h3>
              <p className="mt-2 text-[13px] leading-7 text-[var(--text-subtle)]">
                نگهداری آفلاین (Air-Gapped) با چندامضایی 3-of-5 روی Safe و P2WSH/PSBT سخت‌افزاری، کاملاً جدا از اینترنت و غیرقابل استخراج از پنل ادمین.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Market Insights Preview + Ecosystem Partners */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 md:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-buy)]">
              <Sparkles className="h-3.5 w-3.5" />
              هوش تحلیلی چندلایه (الهام از نیتریمو)
            </div>
            <h2 className="mt-1 text-[22px] font-bold">سناریوی بازار پیش از معامله، نه سیگنال خام</h2>
          </div>
          <Link
            href="/panel/ai-insights"
            className="text-[13px] font-medium text-[var(--accent-buy)] hover:underline"
          >
            ورود به مرکز تحلیل هوشمند ←
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {insights.slice(0, 3).map((item) => (
            <div key={item.id} className="surface-card rounded-xl p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CoinIcon symbol={item.asset} size="sm" />
                  <span className="font-mono-ltr text-[13px] font-semibold">{item.pair}</span>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                    item.bias === "bullish"
                      ? "bg-[var(--accent-buy-soft)] text-[var(--accent-buy)]"
                      : "bg-[var(--bg-elevated)] text-[var(--text-subtle)]"
                  }`}
                >
                  {item.bias === "bullish" ? "سوگیری صعودی" : "خنثی / رنج"} ({item.confidence}%)
                </span>
              </div>
              <h3 className="text-[14px] font-semibold leading-6">{item.headline}</h3>
              <p className="mt-2 text-[12px] leading-6 text-[var(--text-subtle)]">{item.summary}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 text-[11px] text-[var(--text-dim)]">
                <span>حمایت: <span className="font-mono-ltr text-[var(--text-body)]">{item.support[0]}</span></span>
                <span>مقاومت: <span className="font-mono-ltr text-[var(--text-body)]">{item.resistance[0]}</span></span>
              </div>
            </div>
          ))}
        </div>

        {/* Partners strip */}
        <div className="mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-[12px] text-[var(--text-subtle)]">
            <span className="font-medium text-[var(--text-dim)]">اکوسیستم و یکپارچه‌سازی‌ها</span>
            <div className="flex flex-wrap items-center gap-6 font-medium text-[var(--text-body)]">
              <span>جیبیت (احراز چهارعاملی و واریز شناسه‌دار)</span>
              <span>بایتیکل (کاستدی و ترمینال رمزارز)</span>
              <span>نیتریمو (تحلیل هوشمند چندلایه)</span>
              <span>والکس و KuCoin (مرجع نقدینگی)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Fees */}
      <section id="fees" className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/40">
        <div className="mx-auto max-w-[1280px] px-4 py-16 md:px-6">
          <div className="mb-6">
            <h2 className="text-[22px] font-bold">ساختار کارمزد شفاف Maker / Taker</h2>
            <p className="mt-1 text-[13px] text-[var(--text-subtle)]">
              برخلاف کارمزدهای تخت، سفارش‌گذاران در آرکا کارمزد کمتری پرداخت می‌کنند
            </p>
          </div>
          <div className="surface-card overflow-hidden rounded-xl">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-right text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-[11px] text-[var(--text-dim)]">
                    <th className="px-4 py-3 font-medium">سطح کاربری</th>
                    <th className="px-4 py-3 font-medium">حجم معاملات ۳۰ روزه</th>
                    <th className="px-4 py-3 font-medium">سفارش‌گذار (Maker)</th>
                    <th className="px-4 py-3 font-medium">سفارش‌بردار (Taker)</th>
                    <th className="px-4 py-3 font-medium">مزیت تسویه</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {FEE_TIERS.map((row) => (
                    <tr key={row.tier}>
                      <td className="px-4 py-3 font-semibold">{row.tier}</td>
                      <td className="px-4 py-3 text-[var(--text-subtle)]">{row.volume}</td>
                      <td className="font-mono-ltr px-4 py-3 text-[var(--accent-buy)]">{row.maker}</td>
                      <td className="font-mono-ltr px-4 py-3">{row.taker}</td>
                      <td className="px-4 py-3 text-[var(--text-subtle)]">{row.withdrawNote}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-[920px] px-4 py-16 md:px-6">
        <h2 className="mb-6 text-center text-[22px] font-bold">سوالات متداول</h2>
        <div className="space-y-2.5">
          {FAQS.map((faq, idx) => (
            <div key={faq.q} className="surface-card overflow-hidden rounded-xl">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-5 py-4 text-right text-[14px] font-medium"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--text-subtle)] transition ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="border-t border-[var(--border-hairline)] px-5 py-4 text-[13px] leading-7 text-[var(--text-subtle)]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 px-4 py-10 md:flex-row md:items-center md:px-6">
          <div className="space-y-2">
            <ArkaLogo />
            <p className="text-[12px] text-[var(--text-subtle)]">
              نسخه فرانت‌اند دمو (Next.js) — بدون ذخیره هیچ کلید خصوصی یا اطلاعات بانکی واقعی.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[12px] text-[var(--text-subtle)]">
            <Link href="/panel" className="hover:text-[var(--text-main)]">پنل کاربری</Link>
            <Link href="/panel/trade/BTC-USDT" className="hover:text-[var(--text-main)]">ترمینال معامله</Link>
            <Link href="/panel/wallets" className="hover:text-[var(--text-main)]">کیف‌پول و واریز</Link>
            <Link href="/panel/ai-insights" className="hover:text-[var(--text-main)]">تحلیل هوشمند</Link>
            <Link href="/admin" className="hover:text-[var(--text-main)]">پنل مدیریت</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
