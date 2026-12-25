"use client";

import React, { useState } from "react";
import { UserCog, Shield } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { RBAC_API_GROUPS, RBAC_PAGE_GROUPS } from "@/lib/mock-data";
import { cn } from "@/lib/format";

const ROLES = [
  { name: "SuperAdmin (موسس)", members: 2, scope: "همه ماژول‌ها (نیازمند Checker برای عملیات مالی)" },
  { name: "Finance Ops", members: 3, scope: "حسابداری، تسویه پایا، صف Maker-Checker" },
  { name: "KYC & Support", members: 5, scope: "بررسی احراز هویت، تیکت و پیام" },
  { name: "Custody & Security", members: 2, scope: "نودهای بلاکچین، خزانه سرد و Circuit Breaker" },
];

export default function AdminAdminsPage() {
  const [selectedRole, setSelectedRole] = useState(ROLES[0].name);
  const [matrixTab, setMatrixTab] = useState<"pages" | "apis">("pages");

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-[20px] font-bold">ادمین‌ها و ماتریس دسترسی RBAC دوگانه</h1>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">
            تفکیک دسترسی صفحات UI و اندپوینت‌های API با اصل حداقل دسترسی (Least Privilege)
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ROLES.map((r) => (
            <button
              key={r.name}
              onClick={() => setSelectedRole(r.name)}
              className={cn(
                "rounded-xl border p-4 text-right transition",
                selectedRole === r.name
                  ? "border-[#00B87C] bg-[var(--bg-surface)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
              )}
            >
              <div className="flex items-center justify-between">
                <UserCog className="h-4 w-4 text-[#00B87C]" />
                <span className="font-mono-ltr text-[11px] text-[var(--text-muted)]">{r.members} نفر</span>
              </div>
              <div className="mt-2 text-[14px] font-bold">{r.name}</div>
              <p className="mt-1 text-[11px] leading-5 text-[var(--text-muted)]">{r.scope}</p>
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[14px] font-bold">
              <Shield className="h-4 w-4 text-[#D4A853]" />
              ماتریس دسترسی نقش: {selectedRole}
            </div>
            <div className="flex gap-1 rounded-lg bg-[var(--bg-canvas)] p-1 text-[12px]">
              <button
                onClick={() => setMatrixTab("pages")}
                className={cn("rounded px-3 py-1", matrixTab === "pages" ? "bg-[var(--bg-elevated)] font-semibold" : "text-[var(--text-muted)]")}
              >
                صفحات UI
              </button>
              <button
                onClick={() => setMatrixTab("apis")}
                className={cn("rounded px-3 py-1", matrixTab === "apis" ? "bg-[var(--bg-elevated)] font-semibold" : "text-[var(--text-muted)]")}
              >
                اندپوینت‌های API
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(matrixTab === "pages" ? RBAC_PAGE_GROUPS : RBAC_API_GROUPS).map((grp) => (
              <div key={grp.group} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
                <div className="font-mono-ltr mb-2.5 text-[11px] font-bold text-[#00B87C]">{grp.group}</div>
                <div className="space-y-2">
                  {grp.items.map((item) => {
                    const allowed =
                      selectedRole.includes("SuperAdmin") ||
                      (selectedRole.includes("Finance") && grp.group.includes("FINANC")) ||
                      (selectedRole.includes("KYC") && (grp.group === "GENERAL" || grp.group.includes("USER"))) ||
                      (selectedRole.includes("Custody") && grp.group.includes("CUSTODY"));
                    return (
                      <div key={item} className="flex items-center justify-between text-[12px]">
                        <span className={matrixTab === "apis" ? "font-mono-ltr text-[11px]" : ""}>{item}</span>
                        <span
                          className={cn(
                            "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                            allowed ? "bg-[#00B87C]/15 text-[#00B87C]" : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                          )}
                        >
                          {allowed ? "مجاز" : "مسدود"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
