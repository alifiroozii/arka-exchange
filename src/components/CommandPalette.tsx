"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ArrowLeftRight,
  Wallet,
  ShieldCheck,
  Sparkles,
  LayoutDashboard,
  X,
} from "lucide-react";
import { useArka } from "@/lib/store";
import { CoinIcon } from "./CoinIcon";
import { formatMoney, formatPercent } from "@/lib/format";

const QUICK_ROUTES = [
  { label: "داشبورد کاربری", href: "/panel", group: "پنل کاربر", icon: LayoutDashboard },
  { label: "ترمینال معامله حرفه‌ای (اسپات / تعهدی)", href: "/panel/trade/BTC-USDT", group: "پنل کاربر", icon: ArrowLeftRight },
  { label: "کیف‌پول یکپارچه و واریز شناسه‌دار", href: "/panel/wallets", group: "پنل کاربر", icon: Wallet },
  { label: "تحلیل هوشمند بازار (سبک نیتریمو)", href: "/panel/ai-insights", group: "پنل کاربر", icon: Sparkles },
  { label: "حساب، احراز هویت جیبیت و API", href: "/panel/account", group: "پنل کاربر", icon: ShieldCheck },
  { label: "داشبورد مدیریت و Maker-Checker", href: "/admin", group: "پنل مدیریت", icon: LayoutDashboard },
  { label: "کنسول خزانه سرد و ۱۱ شبکه بلاکچین", href: "/admin/blockchain", group: "پنل مدیریت", icon: ShieldCheck },
  { label: "حسابداری و تراکنش‌ها", href: "/admin/finance", group: "پنل مدیریت", icon: Wallet },
  { label: "تنظیمات مرکزی و بازارساز", href: "/admin/settings", group: "پنل مدیریت", icon: ArrowLeftRight },
];

export function CommandPalette() {
  const { commandOpen, setCommandOpen, markets } = useArka();
  const [query, setQuery] = useState("");
  const router = useRouter();

  const filteredMarkets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return markets.slice(0, 6);
    return markets.filter(
      (m) =>
        m.symbol.toLowerCase().includes(q) ||
        m.baseNameFa.includes(q) ||
        m.base.toLowerCase().includes(q)
    );
  }, [query, markets]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return QUICK_ROUTES;
    return QUICK_ROUTES.filter((r) => r.label.toLowerCase().includes(q) || r.group.includes(q));
  }, [query]);

  if (!commandOpen) return null;

  const go = (href: string) => {
    setCommandOpen(false);
    setQuery("");
    router.push(href);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/65 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-subtle)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی جفت‌ارز، صفحه کاربری یا بخش مدیریت..."
            className="w-full bg-transparent text-[14px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-dim)]"
          />
          <button
            onClick={() => setCommandOpen(false)}
            className="rounded p-1 text-[var(--text-subtle)] hover:bg-[var(--bg-elevated)]"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {filteredMarkets.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-dim)]">
                بازارها و معاملات سریع
              </div>
              {filteredMarkets.map((m) => (
                <button
                  key={m.id}
                  onClick={() => go(`/panel/trade/${m.symbol}`)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-right transition hover:bg-[var(--bg-elevated)]"
                >
                  <div className="flex items-center gap-2.5">
                    <CoinIcon symbol={m.base} size="sm" />
                    <div>
                      <div className="font-mono-ltr text-[13px] font-semibold text-[var(--text-main)]">
                        {m.displaySymbol}
                      </div>
                      <div className="text-[11px] text-[var(--text-subtle)]">{m.baseNameFa}</div>
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="font-mono-ltr text-[13px] text-[var(--text-main)]">
                      {formatMoney(m.last, m.quote, m.priceDecimals)} {m.quote}
                    </div>
                    <div
                      className={`font-mono-ltr text-[11px] ${
                        m.change24h >= 0 ? "text-[var(--accent-buy)]" : "text-[var(--accent-sell)]"
                      }`}
                    >
                      {formatPercent(m.change24h)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {filteredRoutes.length > 0 && (
            <div>
              <div className="px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-dim)]">
                مسیرهای سریع
              </div>
              {filteredRoutes.map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.href}
                    onClick={() => go(r.href)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-right transition hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[var(--text-subtle)]" />
                      <span className="text-[13px] text-[var(--text-main)]">{r.label}</span>
                    </div>
                    <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--text-subtle)]">
                      {r.group}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
