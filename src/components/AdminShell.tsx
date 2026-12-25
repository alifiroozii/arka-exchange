"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  UserCog,
  Landmark,
  Cpu,
  SlidersHorizontal,
  LifeBuoy,
  Lock,
  Sun,
  Moon,
  Search,
  ArrowUpRight,
  OctagonAlert,
} from "lucide-react";
import { ArkaLogo } from "./brand/ArkaLogo";
import { useArka } from "@/lib/store";
import { cn } from "@/lib/format";

const ADMIN_NAV = [
  { label: "داشبورد اجرایی", href: "/admin", icon: LayoutDashboard },
  { label: "کاربران و CRM", href: "/admin/users", icon: Users },
  { label: "صف احراز هویت", href: "/admin/kyc", icon: ShieldCheck },
  { label: "ادمین‌ها و RBAC", href: "/admin/admins", icon: UserCog },
  { label: "حسابداری و مالی", href: "/admin/finance", icon: Landmark },
  { label: "بلاکچین و خزانه سرد", href: "/admin/blockchain", icon: Cpu },
  { label: "تنظیمات و بازارساز", href: "/admin/settings", icon: SlidersHorizontal },
  { label: "تیکت، پیام و لاگ", href: "/admin/support", icon: LifeBuoy },
  { label: "امنیت و دواپس", href: "/admin/security", icon: Lock },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    theme,
    toggleTheme,
    setCommandOpen,
    globalCircuitBreaker,
    makerChecker,
    adminUsers,
  } = useArka();

  const pendingMc = makerChecker.filter((m) => m.status === "pending").length;
  const pendingKyc = adminUsers.filter((u) => u.kycLevel === "pending_level2").length;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-main)]">
      {/* Persistent Right RTL Admin Sidebar */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[236px] flex-col border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:flex">
        <div className="flex h-14 items-center justify-between border-b border-[var(--border-hairline)] px-4">
          <Link href="/admin" className="flex items-center gap-2">
            <ArkaLogo compact />
            <div>
              <div className="text-[14px] font-bold leading-tight">آرکا ادمین</div>
              <div className="font-mono-ltr text-[10px] text-[var(--accent-gold)]">OPS / SUPERADMIN</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const badge =
              item.href === "/admin/finance" && pendingMc > 0
                ? pendingMc
                : item.href === "/admin/kyc" && pendingKyc > 0
                ? pendingKyc
                : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium transition",
                  active
                    ? "bg-[var(--bg-elevated)] text-[var(--text-main)] border border-[var(--border-strong)]"
                    : "text-[var(--text-subtle)] border border-transparent hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-main)]"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={cn("h-4 w-4", active && "text-[var(--accent-gold)]")} />
                  {item.label}
                </span>
                {badge > 0 && (
                  <span className="font-mono-ltr rounded bg-[var(--accent-gold-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-gold)]">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-hairline)] p-3 space-y-2">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-2.5 text-[11px]">
            <div className="flex items-center justify-between text-[var(--text-subtle)]">
              <span>وضعیت شبکه ادمین</span>
              <span className="inline-flex items-center gap-1 text-[var(--accent-buy)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-buy)]" />
                VPN
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[var(--text-subtle)]">
              <span>Proof of Reserves</span>
              <span className="font-mono-ltr text-[var(--text-main)]">104.2%</span>
            </div>
          </div>
          <Link
            href="/panel"
            className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] px-3 py-2 text-[12px] text-[var(--text-subtle)] transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
          >
            <span>بازگشت به پنل کاربر</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col lg:pr-[236px]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] text-[var(--text-subtle)] md:w-72"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="flex-1 text-right">جستجو در پنل مدیریت...</span>
              <kbd className="font-mono-ltr hidden rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] sm:inline">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/security"
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium",
                globalCircuitBreaker
                  ? "border-[var(--accent-sell)]/50 bg-[var(--accent-sell-soft)] text-[var(--accent-sell)]"
                  : "border-[var(--accent-buy)]/30 bg-[var(--accent-buy-soft)] text-[var(--accent-buy)]"
              )}
            >
              <OctagonAlert className="h-3.5 w-3.5" />
              <span>{globalCircuitBreaker ? "برداشت سراسری متوقف" : "سیستم پایدار"}</span>
            </Link>

            <button
              onClick={toggleTheme}
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              aria-label="تغییر تم"
              title={theme === "dark" ? "تغییر به تم روشن" : "تغییر به تم تاریک"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Admin Quick Nav */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 lg:hidden">
          {ADMIN_NAV.map((item) => {
            const active =
              item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-md px-2.5 py-1.5 text-[11px]",
                  active
                    ? "bg-[var(--bg-elevated)] font-semibold text-[var(--text-main)] border border-[var(--border-strong)]"
                    : "text-[var(--text-subtle)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-5">{children}</main>
      </div>
    </div>
  );
}
