"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  CreditCard,
  KeyRound,
  UserCheck,
  Lock,
  Trash2,
  Plus,
  Upload,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { UserShell } from "@/components/UserShell";
import { useArka } from "@/lib/store";
import {
  validateIranianBankCard,
  validateIranianNationalId,
  validateIpWhitelist,
} from "@/lib/security";
import { cn } from "@/lib/format";

export default function AccountPage() {
  const {
    kycLevel,
    submitAdvancedKyc,
    twoFactorEnabled,
    toggleTwoFactor,
    emergencyLock,
    toggleEmergencyLock,
    bankCards,
    addBankCard,
    apiKeys,
    createApiKey,
    revokeApiKey,
    notify,
  } = useArka();

  const [tab, setTab] = useState<"profile" | "kyc" | "security" | "cards" | "api">("profile");

  // Cards form
  const [newCard, setNewCard] = useState("");
  const [newBank, setNewBank] = useState("بانک سامان");

  // API key form
  const [keyLabel, setKeyLabel] = useState("");
  const [keyIp, setKeyIp] = useState("");
  const [scopeRead, setScopeRead] = useState(true);
  const [scopeTrade, setScopeTrade] = useState(false);
  const [scopeWithdraw, setScopeWithdraw] = useState(false);

  // KYC form
  const [nationalId, setNationalId] = useState("0018452391");
  const [birthDate, setBirthDate] = useState("1373/04/18");

  const handleAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateIranianBankCard(newCard)) {
      notify("شماره کارت ۱۶ رقمی نامعتبر است (خطای الگوریتم Luhn).", "error");
      return;
    }
    addBankCard(newCard, newBank);
    setNewCard("");
  };

  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    const scopes: ("read" | "trade" | "withdraw")[] = [];
    if (scopeRead) scopes.push("read");
    if (scopeTrade) scopes.push("trade");
    if (scopeWithdraw) scopes.push("withdraw");
    const ipCheck = validateIpWhitelist(keyIp);
    if (!ipCheck.valid) {
      notify(ipCheck.reason ?? "آدرس IP نامعتبر است.", "error");
      return;
    }
    if (scopes.includes("withdraw") && ipCheck.ips.length === 0) {
      notify("برای کلید با دسترسی برداشت (withdraw)، ثبت حداقل یک IP ثابت الزامی است.", "error");
      return;
    }
    createApiKey(keyLabel, scopes.length ? scopes : ["read"], keyIp);
    setKeyLabel("");
    setKeyIp("");
  };

  return (
    <UserShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">حساب کاربری، احراز هویت و امنیت</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            تایید چهارعاملی جیبیت، مدیریت ۲FA، کارت‌های بانکی و کلیدهای API محدودشده
          </p>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]">
          {[
            { k: "profile", label: "پروفایل و نشست‌ها", icon: UserCheck },
            { k: "kyc", label: "احراز هویت (جیبیت)", icon: ShieldCheck },
            { k: "security", label: "امنیت و ۲FA", icon: Lock },
            { k: "cards", label: "کارت‌های بانکی", icon: CreditCard },
            { k: "api", label: "کلیدهای API", icon: KeyRound },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.k}
                onClick={() => setTab(t.k as typeof tab)}
                className={cn(
                  "inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13px] font-medium transition",
                  tab === t.k
                    ? "border-[#00B87C] text-[var(--text-main)]"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {tab === "profile" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
              <h3 className="text-[14px] font-bold">اطلاعات پایه حساب</h3>
              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">نام و نام خانوادگی</div>
                  <div className="mt-1 font-semibold">علی فیروزی</div>
                </div>
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">سطح کاربری</div>
                  <div className="mt-1 font-semibold text-[#00B87C]">
                    {kycLevel === "level2" ? "سطح ۲ (پیشرفته)" : kycLevel === "pending_level2" ? "در انتظار تایید سطح ۲" : "سطح ۱ (پایه)"}
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">ایمیل</div>
                  <div className="font-mono-ltr mt-1">ali.demo@arka.ir</div>
                </div>
                <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">تلفن همراه</div>
                  <div className="font-mono-ltr mt-1">+989121001001</div>
                </div>
              </div>
              <div className="rounded-lg border border-[var(--accent-buy)]/25 bg-[var(--accent-buy-soft)] p-3 text-[11px] text-[var(--accent-buy)]">
                توکن‌های احراز هویت در معماری تولیدی آرکا صرفاً در کوکی HttpOnly + Secure + SameSite ذخیره می‌شوند (بدون localStorage).
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="mb-3 text-[14px] font-bold">تاریخچه ورودهای اخیر</h3>
              <div className="space-y-2 text-[12px]">
                {[
                  { dev: "macOS / Chrome 159", ip: "46.34.169.91", loc: "تهران، ایران", time: "اکنون (نشست فعلی)" },
                  { dev: "iOS 19 / Safari", ip: "2.145.71.56", loc: "تهران، ایران", time: "دیروز ۲۱:۱۴" },
                  { dev: "macOS / Chrome 158", ip: "46.34.169.84", loc: "تهران، ایران", time: "۳ روز پیش" },
                ].map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2.5">
                    <div>
                      <div className="font-mono-ltr font-medium">{s.dev}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{s.loc} · {s.time}</div>
                    </div>
                    <span className="font-mono-ltr text-[11px] text-[var(--text-muted)]">{s.ip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "kyc" && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#00B87C]/30 bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold">سطح ۱ — تایید چهارعاملی جیبیت</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00B87C]/15 px-2.5 py-0.5 text-[11px] text-[#00B87C]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  تاییدشده
                </span>
              </div>
              <p className="text-[12px] leading-6 text-[var(--text-muted)]">
                تطبیق خودکار کدملی، شماره موبایل، تاریخ تولد و مالکیت کارت بانکی از طریق API جیبیت (FourFactor) انجام شده است.
              </p>
              <div className="grid grid-cols-2 gap-3 text-[12px]">
                <div className="rounded-lg bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">کد ملی</div>
                  <div className="font-mono-ltr mt-1 font-semibold">{nationalId}</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-canvas)] p-3">
                  <div className="text-[var(--text-muted)]">تاریخ تولد</div>
                  <div className="font-mono-ltr mt-1 font-semibold">{birthDate}</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-bold">سطح ۲ — سقف واریز شناسه‌دار ۵ میلیاردی</h3>
                {kycLevel === "pending_level2" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D4A853]/15 px-2.5 py-0.5 text-[11px] text-[#D4A853]">
                    <Clock className="h-3.5 w-3.5" />
                    در انتظار بررسی
                  </span>
                ) : kycLevel === "level2" ? (
                  <span className="rounded-full bg-[#00B87C]/15 px-2.5 py-0.5 text-[11px] text-[#00B87C]">تاییدشده</span>
                ) : (
                  <span className="rounded-full bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">نیازمند تکمیل</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-[12px]">
                  <span className="mb-1 block text-[var(--text-muted)]">کد ملی</span>
                  <input
                    value={nationalId}
                    onChange={(e) => setNationalId(e.target.value)}
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
                  />
                </label>
                <label className="block text-[12px]">
                  <span className="mb-1 block text-[var(--text-muted)]">تاریخ تولد</span>
                  <input
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="font-mono-ltr w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 text-center text-[var(--text-muted)]">
                  <Upload className="mb-1.5 h-4 w-4 text-[#00B87C]" />
                  تصویر کارت ملی هوشمند
                </div>
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 text-center text-[var(--text-muted)]">
                  <Upload className="mb-1.5 h-4 w-4 text-[#D4A853]" />
                  ویدیو سلفی و تعهدنامه
                </div>
              </div>

              <button
                onClick={() => {
                  if (!validateIranianNationalId(nationalId)) {
                    notify("کد ملی واردشده معتبر نیست (خطای چک‌سام ۱۰ رقمی ثبت‌احوال).", "error");
                    return;
                  }
                  submitAdvancedKyc();
                }}
                disabled={kycLevel !== "level1"}
                className="w-full rounded-lg bg-[#00B87C] py-2.5 text-[13px] font-bold text-[#0A0B0E] disabled:opacity-45"
              >
                {kycLevel === "level1" ? "ارسال مدارک برای تایید کارشناس" : "مدارک ثبت شده است"}
              </button>
            </div>
          </div>
        )}

        {tab === "security" && (
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <div>
                <div className="text-[14px] font-bold">تایید دومرحله‌ای (TOTP Authenticator)</div>
                <div className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                  الزامی برای تمام برداشت‌های رمزارز و ساخت کلید API
                </div>
              </div>
              <button
                onClick={toggleTwoFactor}
                className={cn(
                  "rounded-lg px-4 py-2 text-[12px] font-bold transition",
                  twoFactorEnabled
                    ? "bg-[#00B87C]/15 text-[#00B87C] border border-[#00B87C]/40"
                    : "bg-[#F04452] text-white"
                )}
              >
                {twoFactorEnabled ? "فعال" : "غیرفعال"}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
              <div>
                <div className="text-[14px] font-bold">قفل اضطراری برداشت (Emergency Kill-Switch)</div>
                <div className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                  در صورت مشاهده هرگونه فعالیت مشکوک، تمام برداشت‌های خروجی را فوراً مسدود کنید
                </div>
              </div>
              <button
                onClick={toggleEmergencyLock}
                className={cn(
                  "rounded-lg px-4 py-2 text-[12px] font-bold transition",
                  emergencyLock
                    ? "bg-[#F04452] text-white"
                    : "border border-[#D4A853]/40 bg-[#D4A853]/10 text-[#D4A853]"
                )}
              >
                {emergencyLock ? "برداشت‌ها قفل است" : "فعال‌سازی قفل"}
              </button>
            </div>
          </div>
        )}

        {tab === "cards" && (
          <div className="space-y-4">
            <form onSubmit={handleAddCard} className="grid max-w-2xl grid-cols-1 gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:grid-cols-[160px_minmax(0,1fr)_auto]">
              <select
                value={newBank}
                onChange={(e) => setNewBank(e.target.value)}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
              >
                <option>بانک سامان</option>
                <option>بانک ملت</option>
                <option>بانک ملی</option>
                <option>بانک پاسارگاد</option>
                <option>بلوبانک</option>
              </select>
              <input
                value={newCard}
                onChange={(e) => setNewCard(e.target.value)}
                placeholder="شماره کارت ۱۶ رقمی (استعلام آنی جیبیت)"
                className="font-mono-ltr rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
              />
              <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]">
                <Plus className="h-3.5 w-3.5" />
                افزودن
              </button>
            </form>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {bankCards.map((c) => (
                <div key={c.id} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold">{c.bankName}</span>
                    <span className="rounded-full bg-[#00B87C]/15 px-2.5 py-0.5 text-[10px] text-[#00B87C]">
                      {c.verifiedBy}
                    </span>
                  </div>
                  <div className="font-mono-ltr mt-3 text-[16px] font-semibold tracking-wider">{c.cardNumber}</div>
                  <div className="font-mono-ltr mt-1.5 text-[11px] text-[var(--text-muted)]">{c.iban}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "api" && (
          <div className="space-y-4">
            <form onSubmit={handleAddKey} className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 max-w-3xl">
              <div className="text-[14px] font-bold">ایجاد کلید API جدید (محدودشده با IP Whitelist)</div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={keyLabel}
                  onChange={(e) => setKeyLabel(e.target.value)}
                  placeholder="نام کلید (مثلاً: ربات گرید اسپات)"
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
                />
                <input
                  value={keyIp}
                  onChange={(e) => setKeyIp(e.target.value)}
                  placeholder="IP Whitelist (مثال: 185.142.88.14)"
                  className="font-mono-ltr rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-[12px]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[12px]">
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={scopeRead} onChange={(e) => setScopeRead(e.target.checked)} />
                  <span className="font-mono-ltr">read</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={scopeTrade} onChange={(e) => setScopeTrade(e.target.checked)} />
                  <span className="font-mono-ltr">trade</span>
                </label>
                <label className="flex items-center gap-1.5">
                  <input type="checkbox" checked={scopeWithdraw} onChange={(e) => setScopeWithdraw(e.target.checked)} />
                  <span className="font-mono-ltr text-[#F04452]">withdraw (الزامی: 2FA + IP ثابت)</span>
                </label>
                <button type="submit" className="mr-auto rounded-lg bg-[#00B87C] px-4 py-2 text-[12px] font-bold text-[#0A0B0E]">
                  ساخت کلید
                </button>
              </div>
            </form>

            <div className="space-y-2.5">
              {apiKeys.map((k) => (
                <div key={k.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                  <div>
                    <div className="text-[13px] font-bold">{k.label}</div>
                    <div className="font-mono-ltr mt-1 text-[12px] text-[var(--text-muted)]">{k.keyPreview}</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {k.scopes.map((s) => (
                        <span key={s} className="font-mono-ltr rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px]">
                          {s}
                        </span>
                      ))}
                      {k.ipWhitelist.map((ip) => (
                        <span key={ip} className="font-mono-ltr rounded border border-[#00B87C]/30 bg-[#00B87C]/10 px-2 py-0.5 text-[10px] text-[#00B87C]">
                          IP: {ip}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => revokeApiKey(k.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#F04452]/30 px-3 py-1.5 text-[11px] text-[#F04452] hover:bg-[#F04452]/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    ابطال
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </UserShell>
  );
}
