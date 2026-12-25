"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Search, X } from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { useArka } from "@/lib/store";
import { sanitizeCsvCell } from "@/lib/security";
import { cn, formatMoney } from "@/lib/format";

export default function OrdersPage() {
  const { orders, cancelOrder, notify } = useArka();
  const [marketTab, setMarketTab] = useState<"all" | "spot" | "futures">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "filled" | "cancelled">("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (marketTab !== "all" && o.market !== marketTab) return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (search && !o.pair.toLowerCase().includes(search.toLowerCase()) && !o.id.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [orders, marketTab, statusFilter, search]);

  const exportCsv = () => {
    const header = [
      "ID",
      "Pair",
      "Market",
      "Type",
      "Side",
      "Price",
      "Amount",
      "Total",
      "Fee",
      "Role",
      "Status",
      "CreatedAt",
    ]
      .map(sanitizeCsvCell)
      .join(",");
    const rows = filtered.map((o) =>
      [o.id, o.pair, o.market, o.type, o.side, o.price, o.amount, o.total, o.fee, o.feeRole, o.status, o.createdAt]
        .map(sanitizeCsvCell)
        .join(",")
    );
    const csvContent = `\uFEFF${[header, ...rows].join("\n")}`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "arka-orders.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("فایل CSV سفارشات با محافظت ضد تزریق فرمول (OWASP) دانلود شد.", "success");
  };

  return (
    <UserShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">سفارشات و تاریخچه معاملات</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              مدیریت سفارشات باز اسپات، پوزیشن‌های تعهدی و خروجی گزارش مالی
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] font-medium hover:border-[var(--border-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              خروجی CSV
            </button>
            <Link
              href="/panel/trade/BTC-USDT"
              className="rounded-lg bg-[#00B87C] px-3.5 py-2 text-[12px] font-bold text-[#0A0B0E]"
            >
              سفارش جدید
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { k: "all", label: "همه بازارها" },
              { k: "spot", label: "اسپات" },
              { k: "futures", label: "تعهدی" },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => setMarketTab(t.k as typeof marketTab)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[12px] font-medium transition",
                  marketTab === t.k ? "bg-[var(--bg-elevated)] text-[var(--text-main)]" : "text-[var(--text-muted)]"
                )}
              >
                {t.label}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-[var(--border-hairline)]" />
            {[
              { k: "all", label: "همه وضعیت‌ها" },
              { k: "open", label: "باز" },
              { k: "filled", label: "تکمیل" },
              { k: "cancelled", label: "لغوشده" },
            ].map((s) => (
              <button
                key={s.k}
                onClick={() => setStatusFilter(s.k as typeof statusFilter)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] transition",
                  statusFilter === s.k ? "border border-[#00B87C]/40 bg-[#00B87C]/10 text-[#00B87C]" : "text-[var(--text-muted)]"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو جفت‌ارز یا شناسه..."
              className="w-44 bg-transparent text-[12px] outline-none"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[12px]">
              <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">شناسه</th>
                  <th className="px-3 py-3 font-medium">جفت‌ارز</th>
                  <th className="px-3 py-3 font-medium">نوع / سمت</th>
                  <th className="px-3 py-3 font-medium">قیمت</th>
                  <th className="px-3 py-3 font-medium">مقدار</th>
                  <th className="px-3 py-3 font-medium">کل</th>
                  <th className="px-3 py-3 font-medium">کارمزد (نقش)</th>
                  <th className="px-3 py-3 font-medium">وضعیت</th>
                  <th className="px-3 py-3 font-medium">زمان</th>
                  <th className="px-4 py-3 font-medium text-left">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="font-mono-ltr px-4 py-3 text-[var(--text-muted)]">{o.id}</td>
                    <td className="font-mono-ltr px-3 py-3 font-semibold">{o.pair}</td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                          o.side === "buy" || o.side === "long"
                            ? "bg-[#00B87C]/15 text-[#00B87C]"
                            : "bg-[#F04452]/15 text-[#F04452]"
                        )}
                      >
                        {o.market === "futures" ? `${o.side.toUpperCase()} ${o.leverage}x` : o.side === "buy" ? "خرید" : "فروش"}
                      </span>
                      <span className="mr-1.5 text-[10px] text-[var(--text-muted)]">{o.type.toUpperCase()}</span>
                    </td>
                    <td className="font-mono-ltr px-3 py-3">{formatMoney(o.price, o.pair.endsWith("TMN") ? "TMN" : "USDT")}</td>
                    <td className="font-mono-ltr px-3 py-3">{o.amount}</td>
                    <td className="font-mono-ltr px-3 py-3">{formatMoney(o.total, o.pair.endsWith("TMN") ? "TMN" : "USDT")}</td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px] text-[var(--text-muted)]">
                      {formatMoney(o.fee, o.pair.endsWith("TMN") ? "TMN" : "USDT")} ({o.feeRole})
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-medium",
                          o.status === "open"
                            ? "bg-[#D4A853]/15 text-[#D4A853]"
                            : o.status === "filled"
                            ? "bg-[#00B87C]/15 text-[#00B87C]"
                            : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                        )}
                      >
                        {o.status === "open" ? "باز" : o.status === "filled" ? "تکمیل‌شده" : "لغوشده"}
                      </span>
                    </td>
                    <td className="font-mono-ltr px-3 py-3 text-[11px] text-[var(--text-muted)]">{o.createdAt}</td>
                    <td className="px-4 py-3 text-left">
                      {o.status === "open" ? (
                        <button
                          onClick={() => cancelOrder(o.id)}
                          className="inline-flex items-center gap-1 rounded border border-[#F04452]/30 px-2 py-1 text-[10px] text-[#F04452] hover:bg-[#F04452]/10"
                        >
                          <X className="h-3 w-3" />
                          لغو
                        </button>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-10 text-center text-[var(--text-muted)]">
                      سفارشی مطابق فیلتر انتخابی یافت نشد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
