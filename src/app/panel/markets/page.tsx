"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Star, Search } from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { CoinIcon } from "@/components/CoinIcon";
import { useArka } from "@/lib/store";
import { formatCompactTmn, formatMoney, formatPercent } from "@/lib/format";

export default function MarketsPage() {
  const { markets, watchlist, toggleWatchlist } = useArka();
  const [tab, setTab] = useState<"all" | "tmn" | "usdt" | "gold" | "watch">("all");
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return markets.filter((m) => {
      if (tab === "watch" && !watchlist.includes(m.symbol)) return false;
      if (tab !== "all" && tab !== "watch" && m.category !== tab) return false;
      if (q && !m.symbol.toLowerCase().includes(q) && !m.baseNameFa.includes(q)) return false;
      return true;
    });
  }, [markets, tab, watchlist, search]);

  return (
    <UserShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">بازارها و اسکرینر رمزارز و طلا</h1>
            <p className="text-[12px] text-[var(--text-subtle)]">
              فیلتر لحظه‌ای بازارهای تومانی، تتری، طلای دیجیتال و نشان‌گذاری‌شده‌ها
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-[var(--text-dim)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجوی نماد..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pr-9 pl-3 text-[13px] outline-none focus:border-[var(--border-strong)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { k: "all", l: "همه بازارها" },
            { k: "watch", l: `علاقه‌مندی‌ها (${watchlist.length})` },
            { k: "tmn", l: "تومانی (TMN)" },
            { k: "usdt", l: "تتری (USDT)" },
            { k: "gold", l: "طلای دیجیتال" },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={`rounded-lg border px-3 py-1.5 text-[12px] transition ${
                tab === t.k
                  ? "border-[var(--border-strong)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-main)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        <div className="surface-card overflow-hidden rounded-xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-right text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[11px] text-[var(--text-dim)]">
                  <th className="w-10 px-4 py-3" />
                  <th className="px-4 py-3 font-medium">نماد</th>
                  <th className="px-4 py-3 font-medium">آخرین قیمت</th>
                  <th className="px-4 py-3 font-medium">تغییر ۲۴ ساعته</th>
                  <th className="px-4 py-3 font-medium">حجم ۲۴ ساعته</th>
                  <th className="px-4 py-3 font-medium">کارمزد Maker / Taker</th>
                  <th className="px-4 py-3 font-medium">مرجع</th>
                  <th className="px-4 py-3 font-medium text-left">اقدام</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {rows.map((m) => {
                  const starred = watchlist.includes(m.symbol);
                  return (
                    <tr key={m.id} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="px-4 py-3">
                        <button onClick={() => toggleWatchlist(m.symbol)} aria-label="نشان‌گذاری">
                          <Star
                            className={`h-4 w-4 ${
                              starred
                                ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                                : "text-[var(--text-dim)]"
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <CoinIcon symbol={m.base} size="sm" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono-ltr font-semibold">{m.displaySymbol}</span>
                              {m.hasFutures && (
                                <span className="font-mono-ltr rounded bg-[var(--accent-gold-soft)] px-1.5 py-0.5 text-[9px] text-[var(--accent-gold)]">
                                  {m.maxLeverageLong}x
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--text-subtle)]">{m.baseNameFa}</div>
                          </div>
                        </div>
                      </td>
                      <td className="font-mono-ltr px-4 py-3 font-medium">
                        {formatMoney(m.last, m.quote, m.priceDecimals)}{" "}
                        <span className="text-[10px] text-[var(--text-dim)]">{m.quote}</span>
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
                      <td className="px-4 py-3 text-[12px] text-[var(--text-subtle)]">
                        {m.volumeUnit === "TMN" ? (
                          formatCompactTmn(m.volume24h)
                        ) : (
                          <span className="font-mono-ltr">{formatMoney(m.volume24h / 1_000_000, "USDT", 1)}M</span>
                        )}
                      </td>
                      <td className="font-mono-ltr px-4 py-3 text-[12px] text-[var(--text-subtle)]">
                        {m.makerFeePct}% / {m.takerFeePct}%
                      </td>
                      <td className="font-mono-ltr px-4 py-3 text-[11px] text-[var(--text-dim)]">
                        {m.marketSource}
                      </td>
                      <td className="px-4 py-3 text-left">
                        <Link
                          href={`/panel/trade/${m.symbol}`}
                          className="rounded-md border border-[var(--border-strong)] px-3 py-1 text-[12px] font-medium hover:bg-[var(--bg-elevated)]"
                        >
                          معامله
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
