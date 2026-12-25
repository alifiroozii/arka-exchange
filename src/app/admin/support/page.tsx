"use client";

import React, { useState } from "react";
import { Send, XCircle, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

export default function AdminSupportPage() {
  const { tickets, replyTicket, closeTicket } = useArka();
  const [tab, setTab] = useState<"tickets" | "logs" | "dup_ips">("tickets");
  const [selectedId, setSelectedId] = useState(tickets[0]?.id ?? "");
  const [reply, setReply] = useState("");

  const active = tickets.find((t) => t.id === selectedId) ?? tickets[0];

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !reply.trim()) return;
    replyTicket(active.id, "admin", reply.trim());
    setReply("");
  };

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">پشتیبانی، لاگ‌های امنیتی و کشف IP تکراری</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            مدیریت تیکت‌های کاربران، Audit Log عملیات ادمین‌ها و شناسایی حساب‌های مرتبط (Anti-Fraud)
          </p>
        </div>

        <div className="flex gap-1 border-b border-[var(--border-hairline)]">
          {[
            { k: "tickets", label: `صف تیکت‌ها (${tickets.length})` },
            { k: "logs", label: "لاگ حسابرسی (Audit Log)" },
            { k: "dup_ips", label: "IP های تکراری (ضدتقلب)" },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k as typeof tab)}
              className={cn(
                "border-b-2 px-4 py-2.5 text-[12px] font-medium",
                tab === t.k ? "border-[#00B87C] text-[var(--text-main)]" : "border-transparent text-[var(--text-muted)]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "tickets" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
            <div className="space-y-2">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    "w-full rounded-xl border p-3.5 text-right",
                    active?.id === t.id ? "border-[#00B87C] bg-[var(--bg-surface)]" : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                  )}
                >
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono-ltr">{t.id}</span>
                    <span>{t.userName}</span>
                  </div>
                  <div className="mt-1 text-[13px] font-semibold">{t.subject}</div>
                </button>
              ))}
            </div>
            {active && (
              <div className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
                  <div>
                    <div className="text-[14px] font-bold">{active.subject}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{active.userName} · {active.department}</div>
                  </div>
                  {!active.status.includes("Closed") && (
                    <button
                      onClick={() => closeTicket(active.id, "admin")}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:text-[#F04452]"
                    >
                      <XCircle className="h-3.5 w-3.5" /> بستن
                    </button>
                  )}
                </div>
                <div className="flex-1 space-y-3 p-4">
                  {active.messages.map((m, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-xl border p-3 text-[12px]",
                        m.sender === "admin" ? "border-[#00B87C]/25 bg-[#00B87C]/5 mr-8" : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] ml-8"
                      )}
                    >
                      <div className="mb-1 flex justify-between text-[10px] text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-main)]">{m.author}</span>
                        <span className="font-mono-ltr">{m.time}</span>
                      </div>
                      {m.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleReply} className="flex gap-2 border-t border-[var(--border-hairline)] p-3">
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="پاسخ کارشناس پشتیبانی..."
                    className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
                  />
                  <button type="submit" className="rounded-lg bg-[#00B87C] px-4 py-2 text-[#0A0B0E]">
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {tab === "logs" && (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] divide-y divide-[var(--border-hairline)] text-[12px]">
            {[
              { act: "MC-401 queued for Checker signature", by: "رضا صادقی", ip: "10.20.4.18 (VPN)", time: "1405/10/04 08:42" },
              { act: "KYC Level 1 auto-verified via Jibit", by: "system-kyc", ip: "internal", time: "1405/10/04 08:11" },
              { act: "Cold sweep policy executed (USDT TRC20)", by: "treasury-bot", ip: "wg://ops-01", time: "1405/10/04 06:00" },
            ].map((l, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span className="font-mono-ltr">{l.act}</span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {l.by} · <span className="font-mono-ltr">{l.ip}</span> · <span className="font-mono-ltr">{l.time}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "dup_ips" && (
          <div className="rounded-xl border border-[#D4A853]/30 bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[#D4A853]">
              <ShieldAlert className="h-4 w-4" />
              IP های مشترک شناسایی‌شده بین بیش از یک حساب کاربری
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <span className="font-mono-ltr font-bold">91.98.132.87</span>
              <span className="text-[var(--text-muted)]">حساب‌های مرتبط: USR-1003, USR-1091 (احتمال مولتی‌اکانت ریفرال)</span>
              <span className="rounded-full bg-[#D4A853]/15 px-2.5 py-0.5 text-[10px] text-[#D4A853]">تحت پایش AML</span>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
