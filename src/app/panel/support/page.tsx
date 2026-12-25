"use client";

import React, { useState } from "react";
import { LifeBuoy, Plus, Send, Bell, XCircle } from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { useArka } from "@/lib/store";
import { type TicketItem } from "@/lib/mock-data";
import { cn } from "@/lib/format";

export default function SupportPage() {
  const { tickets, createTicket, replyTicket, closeTicket } = useArka();
  const [tab, setTab] = useState<"tickets" | "messages">("tickets");
  const [selectedId, setSelectedId] = useState(tickets[0]?.id ?? "");
  const [replyText, setReplyText] = useState("");
  const [showNew, setShowNew] = useState(false);

  const [subject, setSubject] = useState("");
  const [department, setDepartment] = useState<TicketItem["department"]>("پشتیبانی");
  const [body, setBody] = useState("");

  const active = tickets.find((t) => t.id === selectedId) ?? tickets[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) return;
    createTicket(subject.trim(), department, body.trim());
    setSubject("");
    setBody("");
    setShowNew(false);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !replyText.trim()) return;
    replyTicket(active.id, "user", replyText.trim());
    setReplyText("");
  };

  return (
    <UserShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[20px] font-bold">پشتیبانی، تیکت‌ها و پیام‌های سیستم</h1>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              پاسخ‌گویی ۲۴/۷ دپارتمان‌های مالی، احراز هویت و امنیت
            </p>
          </div>
          <button
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]"
          >
            <Plus className="h-4 w-4" />
            ثبت تیکت جدید
          </button>
        </div>

        <div className="flex gap-2 border-b border-[var(--border-hairline)]">
          <button
            onClick={() => setTab("tickets")}
            className={cn(
              "inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13px] font-medium",
              tab === "tickets" ? "border-[#00B87C] text-[var(--text-main)]" : "border-transparent text-[var(--text-muted)]"
            )}
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            تیکت‌های من ({tickets.length})
          </button>
          <button
            onClick={() => setTab("messages")}
            className={cn(
              "inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13px] font-medium",
              tab === "messages" ? "border-[#00B87C] text-[var(--text-main)]" : "border-transparent text-[var(--text-muted)]"
            )}
          >
            <Bell className="h-3.5 w-3.5" />
            اعلان‌های سیستم
          </button>
        </div>

        {showNew && (
          <form onSubmit={handleCreate} className="space-y-3 rounded-xl border border-[#00B87C]/30 bg-[var(--bg-surface)] p-4 max-w-2xl">
            <div className="text-[14px] font-bold">ایجاد تیکت جدید</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="موضوع تیکت..."
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
              />
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as TicketItem["department"])}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
              >
                <option value="پشتیبانی">پشتیبانی</option>
                <option value="احراز هویت">احراز هویت</option>
                <option value="مالی و تسویه">مالی و تسویه</option>
                <option value="امنیت">امنیت</option>
              </select>
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              placeholder="شرح درخواست..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
            />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]">
                ارسال تیکت
              </button>
              <button type="button" onClick={() => setShowNew(false)} className="rounded-lg border border-[var(--border-hairline)] px-4 py-2 text-[12px]">
                انصراف
              </button>
            </div>
          </form>
        )}

        {tab === "tickets" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
            <div className="space-y-2">
              {tickets.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={cn(
                    "w-full rounded-xl border p-3.5 text-right transition",
                    active?.id === t.id
                      ? "border-[#00B87C] bg-[var(--bg-surface)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-ltr text-[var(--text-muted)]">{t.id}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px]",
                        t.status === "AdminAnswered"
                          ? "bg-[#00B87C]/15 text-[#00B87C]"
                          : t.status === "UserCreated"
                          ? "bg-[#D4A853]/15 text-[#D4A853]"
                          : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                      )}
                    >
                      {t.status === "AdminAnswered" ? "پاسخ‌داده‌شده" : t.status === "UserCreated" ? "در انتظار" : "بسته‌شده"}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[13px] font-semibold">{t.subject}</div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">{t.department} · {t.updatedAt}</div>
                </button>
              ))}
            </div>

            {active && (
              <div className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3">
                  <div>
                    <div className="text-[14px] font-bold">{active.subject}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{active.department} · {active.id}</div>
                  </div>
                  {!active.status.includes("Closed") && (
                    <button
                      onClick={() => closeTicket(active.id, "user")}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] text-[var(--text-muted)] hover:text-[#F04452]"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      بستن تیکت
                    </button>
                  )}
                </div>
                <div className="flex-1 space-y-3 p-4">
                  {active.messages.map((m, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-xl border p-3.5 text-[12px] leading-6",
                        m.sender === "user"
                          ? "border-[#00B87C]/25 bg-[#00B87C]/5 mr-8"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] ml-8"
                      )}
                    >
                      <div className="mb-1 flex justify-between text-[10px] text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-main)]">{m.author}</span>
                        <span className="font-mono-ltr">{m.time}</span>
                      </div>
                      <p>{m.text}</p>
                    </div>
                  ))}
                </div>
                {!active.status.includes("Closed") && (
                  <form onSubmit={handleReply} className="flex gap-2 border-t border-[var(--border-hairline)] p-3">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="پاسخ خود را بنویسید..."
                      className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px] outline-none"
                    />
                    <button type="submit" className="rounded-lg bg-[#00B87C] px-4 py-2 text-[#0A0B0E]">
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 max-w-3xl">
            {[
              { title: "گزارش اثبات ذخایر (PoR) دی‌ماه منتشر شد", desc: "نسبت پوشش کل دارایی‌های کاربران آرکا روی ۱۰۴.۲٪ تایید شد.", time: "۲ ساعت پیش" },
              { title: "تطبیق خودکار واریزهای شناسه‌دار جیبیت فعال شد", desc: "واریزهای ساتنا و پایا تا سقف ۵ میلیارد تومان اکنون به‌صورت خودکار تسویه می‌شوند.", time: "دیروز" },
              { title: "هشدار امنیتی: هرگز کد TOTP را در اختیار دیگران قرار ندهید", desc: "پشتیبانی آرکا هیچ‌گاه درخواست رمز یا کد تایید دومرحله‌ای نمی‌کند.", time: "۳ روز پیش" },
            ].map((n, i) => (
              <div key={i} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] font-bold">{n.title}</div>
                  <span className="text-[11px] text-[var(--text-muted)]">{n.time}</span>
                </div>
                <p className="mt-1.5 text-[12px] text-[var(--text-muted)]">{n.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </UserShell>
  );
}
