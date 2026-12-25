"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, BellPlus, Send, ShieldCheck, ArrowLeft } from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { CoinIcon } from "@/components/CoinIcon";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

export default function AiInsightsPage() {
  const { insights, alerts, addSmartAlert, toggleAlert } = useArka();
  const [selectedId, setSelectedId] = useState(insights[0].id);
  const [chatInput, setChatInput] = useState("");
  const [chatLog, setChatLog] = useState<Array<{ role: "ai" | "user"; text: string }>>([
    {
      role: "ai",
      text: "سلام! من دستیار چندعاملی تحلیل بازار آرکا (مبتنی بر معماری نیتریمو) هستم. درباره سطوح حمایت/مقاومت، حباب طلا یا سناریوی تتر سوال بپرسید.",
    },
  ]);

  const [alertAsset, setAlertAsset] = useState("BTC/USDT");
  const [alertCond, setAlertCond] = useState("شکست مقاومت 51,400 USDT با حجم بالا");
  const [alertChannel, setAlertChannel] = useState<"SMS" | "Telegram" | "Push">("Telegram");

  const active = insights.find((i) => i.id === selectedId) ?? insights[0];

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    setChatLog((prev) => [
      ...prev,
      { role: "user", text: q },
      {
        role: "ai",
        text: `تحلیل سریع برای ${active.nameFa} (${active.pair}): بر اساس آخرین داده ایجنت‌های تکنیکال و ماکرو، ناحیه حمایت کلیدی ${active.support[0]} و مقاومت ${active.resistance[0]} است. ${active.bubbleRisk} امتیاز ریسک فعلی: ${active.riskScore}/100.`,
      },
    ]);
    setChatInput("");
  };

  return (
    <UserShell>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#D4A853]" />
              <h1 className="text-[20px] font-bold">تحلیل هوشمند چندعاملی (موتور نیتریمو)</h1>
            </div>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
              ترکیب تحلیل تکنیکال، نرخ ارز داخلی، سنجش حباب و امتیازدهی ریسک برای رمزارز و طلای دیجیتال
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A853]/30 bg-[#D4A853]/10 px-3 py-1 text-[11px] text-[#D4A853]">
            <ShieldCheck className="h-3.5 w-3.5" />
            جنبه تحلیلی دارد و توصیه سرمایه‌گذاری نیست
          </span>
        </div>

        {/* Asset Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {insights.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "rounded-xl border p-4 text-right transition",
                selectedId === item.id
                  ? "border-[#00B87C] bg-[var(--bg-surface)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CoinIcon symbol={item.asset} size="sm" />
                  <div>
                    <div className="text-[13px] font-bold">{item.nameFa}</div>
                    <div className="font-mono-ltr text-[10px] text-[var(--text-muted)]">{item.pair}</div>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    item.bias === "bullish"
                      ? "bg-[#00B87C]/15 text-[#00B87C]"
                      : item.bias === "bearish"
                      ? "bg-[#F04452]/15 text-[#F04452]"
                      : "bg-[#D4A853]/15 text-[#D4A853]"
                  )}
                >
                  {item.bias === "bullish" ? "صعودی" : item.bias === "bearish" ? "نزولی" : "خنثی"} · {item.confidence}%
                </span>
              </div>
              <p className="mt-3 line-clamp-2 text-[12px] text-[var(--text-muted)]">{item.headline}</p>
            </button>
          ))}
        </div>

        {/* Deep Dive + Contextual AI Chat */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold">{active.headline}</h2>
              <Link
                href={`/panel/trade/${active.pair.replace("/", "-")}`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#00B87C]/40 bg-[#00B87C]/10 px-3 py-1.5 text-[12px] text-[#00B87C]"
              >
                ورود به ترمینال {active.pair}
                <ArrowLeft className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="text-[13px] leading-7 text-[var(--text-muted)]">{active.summary}</p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 text-[11px] font-semibold text-[#00B87C]">ایجنت تکنیکال</div>
                <p className="text-[12px] leading-6 text-[var(--text-muted)]">{active.technical}</p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 text-[11px] font-semibold text-[#D4A853]">ایجنت ارز و ماکرو</div>
                <p className="text-[12px] leading-6 text-[var(--text-muted)]">{active.macroFx}</p>
              </div>
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="mb-1 text-[11px] font-semibold text-[#38BDF8]">سنجش حباب و ریسک</div>
                <p className="text-[12px] leading-6 text-[var(--text-muted)]">{active.bubbleRisk}</p>
                <div className="mt-2 font-mono-ltr text-[12px] font-bold">Risk Score: {active.riskScore}/100</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-[#00B87C]/25 bg-[#00B87C]/5 p-3">
                <div className="text-[11px] text-[#00B87C]">نواحی حمایت کلیدی</div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {active.support.map((s) => (
                    <span key={s} className="font-mono-ltr rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-[#F04452]/25 bg-[#F04452]/5 p-3">
                <div className="text-[11px] text-[#F04452]">نواحی مقاومت کلیدی</div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {active.resistance.map((r) => (
                    <span key={r} className="font-mono-ltr rounded bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-semibold">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Chat Assistant */}
          <div className="flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <div className="border-b border-[var(--border-hairline)] px-4 py-3 text-[13px] font-bold">
              چت‌بات تحلیلی {active.nameFa}
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-72">
              {chatLog.map((m, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-xl px-3.5 py-2.5 text-[12px] leading-6",
                    m.role === "ai"
                      ? "bg-[var(--bg-canvas)] text-[var(--text-main)] border border-[var(--border-hairline)]"
                      : "mr-6 bg-[var(--accent-buy-soft)] text-[var(--accent-buy)]"
                  )}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={sendChat} className="flex gap-2 border-t border-[var(--border-hairline)] p-3">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="درباره حمایت، مقاومت یا حباب بپرسید..."
                className="flex-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px] outline-none"
              />
              <button type="submit" className="rounded-lg bg-[#00B87C] px-3 py-2 text-[#0A0B0E]">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Smart Alerts Builder */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="mb-3 flex items-center gap-2 text-[14px] font-bold">
            <BellPlus className="h-4 w-4 text-[#D4A853]" />
            هشدارهای هوشمند سطح قیمت و حباب
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[150px_minmax(0,1fr)_130px_auto]">
            <select
              value={alertAsset}
              onChange={(e) => setAlertAsset(e.target.value)}
              className="font-mono-ltr rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
            >
              <option>BTC/USDT</option>
              <option>PAXG/TMN</option>
              <option>USDT/TMN</option>
              <option>ETH/USDT</option>
              <option>SOL/USDT</option>
            </select>
            <input
              value={alertCond}
              onChange={(e) => setAlertCond(e.target.value)}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
            />
            <select
              value={alertChannel}
              onChange={(e) => setAlertChannel(e.target.value as typeof alertChannel)}
              className="font-mono-ltr rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
            >
              <option value="Telegram">Telegram</option>
              <option value="SMS">SMS</option>
              <option value="Push">Push</option>
            </select>
            <button
              onClick={() => addSmartAlert(alertAsset, alertCond, alertChannel)}
              className="rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]"
            >
              ثبت هشدار
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {alerts.map((al) => (
              <div
                key={al.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5 text-[12px]"
              >
                <div className="min-w-0">
                  <div className="font-mono-ltr font-semibold">{al.asset} · {al.channel}</div>
                  <div className="truncate text-[11px] text-[var(--text-muted)]">{al.condition}</div>
                </div>
                <button
                  onClick={() => toggleAlert(al.id)}
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                    al.active ? "bg-[#00B87C]/15 text-[#00B87C]" : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                  )}
                >
                  {al.active ? "فعال" : "خاموش"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </UserShell>
  );
}
