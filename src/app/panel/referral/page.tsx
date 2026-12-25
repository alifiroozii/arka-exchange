"use client";

import React, { useState } from "react";
import { Copy, Check, Plus, Users, Award } from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { useArka } from "@/lib/store";
import { formatCompactTmn } from "@/lib/format";

export default function ReferralPage() {
  const { referralCodes, createReferralCode, notify } = useArka();
  const [myShare, setMyShare] = useState(20);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const totalInvited = referralCodes.reduce((s, r) => s + r.invitedCount, 0);
  const totalReward = referralCodes.reduce((s, r) => s + r.rewardTmn, 0);

  const copyLink = (code: string) => {
    const url = `https://arka.ir/auth/signup?ref=${code}`;
    navigator.clipboard?.writeText(url);
    setCopiedCode(code);
    notify("لینک دعوت با کد اختصاصی کپی شد.", "success");
    setTimeout(() => setCopiedCode(null), 1600);
  };

  return (
    <UserShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">دعوت از دوستان و مشارکت در کارمزد</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            سهم ۳۰٪ از کارمزد معاملات را به دلخواه بین خود و دوستانتان تقسیم کنید (بدون مشکل لینک خالی ?ref=)
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <Users className="h-4 w-4 text-[#00B87C]" />
              کل دعوت‌شدگان فعال
            </div>
            <div className="font-mono-ltr mt-2 text-[22px] font-bold">{totalInvited}</div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
              <Award className="h-4 w-4 text-[#D4A853]" />
              پاداش تجمعی دریافتی
            </div>
            <div className="font-mono-ltr mt-2 text-[22px] font-bold text-[#00B87C]">
              {formatCompactTmn(totalReward)}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="text-[12px] text-[var(--text-muted)]">سقف سهم کارمزد قابل تقسیم</div>
            <div className="font-mono-ltr mt-2 text-[22px] font-bold text-[#D4A853]">30%</div>
          </div>
        </div>

        {/* Create custom split code */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[240px]">
              <h3 className="text-[14px] font-bold">ساخت کد دعوت جدید با تقسیم سهم دلخواه</h3>
              <div className="mt-3 flex items-center justify-between text-[12px]">
                <span>سهم شما: <strong className="font-mono-ltr text-[#00B87C]">{myShare}%</strong></span>
                <span>تخفیف دوست شما: <strong className="font-mono-ltr text-[#D4A853]">{30 - myShare}%</strong></span>
              </div>
              <input
                type="range"
                min={0}
                max={30}
                step={5}
                value={myShare}
                onChange={(e) => setMyShare(Number(e.target.value))}
                className="mt-2 w-full accent-[#00B87C]"
              />
            </div>
            <button
              onClick={() => createReferralCode(myShare)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00B87C] px-4 py-2.5 text-[13px] font-bold text-[#0A0B0E]"
            >
              <Plus className="h-4 w-4" />
              ساخت کد اختصاصی
            </button>
          </div>
        </div>

        {/* Codes list */}
        <div className="overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full text-right text-[12px]">
            <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 text-[11px] text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">کد و لینک دعوت</th>
                <th className="px-3 py-3 font-medium">سهم شما</th>
                <th className="px-3 py-3 font-medium">سهم دوست</th>
                <th className="px-3 py-3 font-medium">تعداد دعوت</th>
                <th className="px-3 py-3 font-medium">پاداش</th>
                <th className="px-4 py-3 font-medium text-left">کپی</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {referralCodes.map((r) => (
                <tr key={r.code} className="hover:bg-[var(--bg-elevated)]/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-ltr font-bold">{r.code}</span>
                      {r.isDefault && (
                        <span className="rounded bg-[#00B87C]/15 px-1.5 py-0.5 text-[10px] text-[#00B87C]">پیش‌فرض</span>
                      )}
                    </div>
                    <div className="font-mono-ltr text-[10px] text-[var(--text-muted)]">
                      https://arka.ir/auth/signup?ref={r.code}
                    </div>
                  </td>
                  <td className="font-mono-ltr px-3 py-3 text-[#00B87C]">{r.mySharePct}%</td>
                  <td className="font-mono-ltr px-3 py-3 text-[#D4A853]">{r.friendSharePct}%</td>
                  <td className="font-mono-ltr px-3 py-3">{r.invitedCount}</td>
                  <td className="font-mono-ltr px-3 py-3">{formatCompactTmn(r.rewardTmn)}</td>
                  <td className="px-4 py-3 text-left">
                    <button
                      onClick={() => copyLink(r.code)}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] hover:bg-[var(--bg-elevated)]"
                    >
                      {copiedCode === r.code ? <Check className="h-3.5 w-3.5 text-[#00B87C]" /> : <Copy className="h-3.5 w-3.5" />}
                      کپی لینک
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </UserShell>
  );
}
