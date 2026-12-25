"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  ArrowLeftRight,
  ClipboardList,
  Wallet,
  Sparkles,
  ShieldCheck,
  Users,
  LifeBuoy,
  Search,
  Eye,
  EyeOff,
  Sun,
  Moon,
  Lock,
  Unlock,
  Bell,
  Menu,
  X,
  ShieldAlert,
} from "lucide-react";
import { ArkaLogo } from "./brand/ArkaLogo";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

const NAV_ITEMS = [
  { label: "داشبورد", href: "/panel", icon: LayoutDashboard },
  { label: "بازارها", href: "/panel/markets", icon: BarChart3 },
  { label: "معامله", href: "/panel/trade/BTC-USDT", match: "/panel/trade", icon: ArrowLeftRight },
  { label: "سفارشات", href: "/panel/orders", icon: ClipboardList },
  { label: "کیف‌پول", href: "/panel/wallets", icon: Wallet },
  { label: "تحلیل هوشمند", href: "/panel/ai-insights", icon: Sparkles },
  { label: "حساب و امنیت", href: "/panel/account", icon: ShieldCheck },
  { label: "دعوت از دوستان", href: "/panel/referral", icon: Users },
  { label: "پشتیبانی و پیام", href: "/panel/support", icon: LifeBuoy },
];

const MOBILE_TABS = [
  { label: "خانه", href: "/panel", icon: LayoutDashboard },
  { label: "معامله", href: "/panel/trade/BTC-USDT", match: "/panel/trade", icon: ArrowLeftRight },
  { label: "دارایی", href: "/panel/wallets", icon: Wallet },
  { label: "تحلیل", href: "/panel/ai-insights", icon: Sparkles },
  { label: "حساب", href: "/panel/account", icon: ShieldCheck },
];

export function UserShell({
  children,
  fullBleed = false,
}: {
  children: React.ReactNode;
  fullBleed?: boolean;
}) {
  const pathname = usePathname();
  const [mobileMenu, setMobileMenu] = useState(false);
  const {
    theme,
    toggleTheme,
    privacyMode,
    togglePrivacy,
    displayCurrency,
    setDisplayCurrency,
    emergencyLock,
    toggleEmergencyLock,
    setCommandOpen,
    tickets,
  } = useArka();

  const unreadCount = tickets.filter((t) => t.status === "AdminAnswered").length;
  const isActive = (href: string, match?: string) =>
    href === "/panel" ? pathname === "/panel" : pathname.startsWith(match ?? href);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)]">
      {/* Desktop Right RTL Sidebar */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[224px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:flex">
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] px-4">
          <Link href="/">
            <ArkaLogo />
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition",
                  active
                    ? "bg-[var(--bg-elevated)] text-[var(--text-main)] border border-[var(--border-strong)]"
                    : "text-[var(--text-subtle)] border border-transparent hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-main)]"
                )}
              >
                <Icon className={cn("h-4 w-4", active && "text-[var(--accent-buy)]")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-hairline)] p-3 space-y-2">
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-[12px] text-[var(--text-body)] transition hover:border-[var(--border-strong)]"
          >
            <span>پنل مدیریت</span>
            <ShieldAlert className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          </Link>
          <div className="flex items-center justify-between px-1 text-[10px] text-[var(--text-dim)]">
            <span>اثبات ذخایر</span>
            <span className="font-mono-ltr text-[var(--accent-buy)]">104.2%</span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pr-[224px]">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg border border-[var(--border-hairline)] p-1.5 text-[var(--text-subtle)] lg:hidden"
              aria-label="منو"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link href="/" className="lg:hidden">
              <ArkaLogo compact />
            </Link>
            <button
              onClick={() => setCommandOpen(true)}
              className="hidden items-center gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] text-[var(--text-subtle)] transition hover:border-[var(--border-strong)] sm:flex md:w-72"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="flex-1 text-right">جستجوی سریع بازار یا صفحه...</span>
              <kbd className="font-mono-ltr rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Currency Switch */}
            <div className="hidden items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5 text-[11px] sm:flex">
              <button
                onClick={() => setDisplayCurrency("TMN")}
                className={cn(
                  "rounded px-2 py-1 transition",
                  displayCurrency === "TMN"
                    ? "bg-[var(--bg-surface)] font-semibold text-[var(--text-main)]"
                    : "text-[var(--text-subtle)]"
                )}
              >
                تومان
              </button>
              <button
                onClick={() => setDisplayCurrency("USDT")}
                className={cn(
                  "font-mono-ltr rounded px-2 py-1 transition",
                  displayCurrency === "USDT"
                    ? "bg-[var(--bg-surface)] font-semibold text-[var(--text-main)]"
                    : "text-[var(--text-subtle)]"
                )}
              >
                USDT
              </button>
            </div>

            {/* Emergency Withdraw Lock */}
            <button
              onClick={toggleEmergencyLock}
              title="قفل اضطراری برداشت"
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition",
                emergencyLock
                  ? "border-[var(--accent-sell)]/50 bg-[var(--accent-sell-soft)] text-[var(--accent-sell)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              )}
            >
              {emergencyLock ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">
                {emergencyLock ? "برداشت قفل" : "قفل اضطراری"}
              </span>
            </button>

            <button
              onClick={togglePrivacy}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              title="مخفی‌سازی موجودی"
              aria-label="مخفی‌سازی موجودی"
            >
              {privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>

            <button
              onClick={toggleTheme}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              aria-label="تغییر تم"
              title={theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              href="/panel/support"
              className="relative rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              aria-label="پیام‌ها و پشتیبانی"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -left-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--accent-buy)]" />
              )}
            </Link>
          </div>
        </header>

        {/* Emergency Warning Banner */}
        {emergencyLock && (
          <div className="flex items-center justify-between border-b border-[var(--accent-sell)]/30 bg-[var(--accent-sell-soft)] px-4 py-2 text-[12px] text-[var(--accent-sell)]">
            <span>قفل اضطراری حساب فعال است؛ تمامی درخواست‌های برداشت جدید تا زمان غیرفعال‌سازی مسدود هستند.</span>
            <button onClick={toggleEmergencyLock} className="underline">
              بازگشایی
            </button>
          </div>
        )}

        {/* Content */}
        <main className={cn("flex-1 pb-20 lg:pb-6", fullBleed ? "p-0" : "mx-auto w-full max-w-[1440px] p-4 md:p-5")}>
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileMenu(false)}>
          <div
            className="absolute inset-y-0 right-0 flex w-64 flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] px-4">
              <ArkaLogo />
              <button onClick={() => setMobileMenu(false)} className="p-1 text-[var(--text-subtle)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenu(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px]",
                      isActive(item.href, item.match)
                        ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-main)]"
                        : "text-[var(--text-subtle)]"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/admin"
                onClick={() => setMobileMenu(false)}
                className="mt-3 flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2.5 text-[13px]"
              >
                <span>پنل مدیریت</span>
                <ShieldAlert className="h-4 w-4 text-[var(--accent-gold)]" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom 5-Tab Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href, tab.match);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1 text-[10px]",
                active ? "text-[var(--accent-buy)] font-semibold" : "text-[var(--text-subtle)]"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
