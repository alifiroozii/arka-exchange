import React from "react";
import { cn } from "@/lib/format";

interface ArkaLogoProps {
  compact?: boolean;
  className?: string;
}

export function ArkaLogo({ compact = false, className }: ArkaLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" className="fill-[#0B0D12] dark:fill-[#14171E]" />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="13"
          className="stroke-[#222630] dark:stroke-[#2E3442]"
          strokeWidth="2"
        />
        <path d="M32 13L50 47H41.5L32 28.5L22.5 47H14L32 13Z" fill="#F4F5F7" />
        <path d="M26.5 40.5L32 31L37.5 40.5H26.5Z" fill="#00B87C" />
        <rect x="24" y="45" width="16" height="2.5" rx="1.25" fill="#D4A853" />
      </svg>
      {!compact && (
        <div className="flex items-baseline gap-2">
          <span className="text-[17px] font-bold tracking-tight text-[var(--text-main)]">
            آرکا
          </span>
          <span className="font-mono-ltr text-[11px] font-semibold tracking-[0.18em] text-[var(--text-subtle)]">
            ARKA
          </span>
        </div>
      )}
    </div>
  );
}
