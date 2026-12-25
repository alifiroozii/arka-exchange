import React from "react";
import { cn } from "@/lib/format";

const COIN_META: Record<string, { bg: string; fg: string; glyph: string }> = {
  BTC: { bg: "#F7931A", fg: "#FFFFFF", glyph: "₿" },
  ETH: { bg: "#627EEA", fg: "#FFFFFF", glyph: "Ξ" },
  USDT: { bg: "#26A17B", fg: "#FFFFFF", glyph: "₮" },
  SOL: { bg: "#111318", fg: "#14F195", glyph: "◎" },
  BNB: { bg: "#F0B90B", fg: "#0B0D12", glyph: "◆" },
  XRP: { bg: "#23292F", fg: "#FFFFFF", glyph: "✕" },
  DOGE: { bg: "#C2A633", fg: "#FFFFFF", glyph: "Ð" },
  TRX: { bg: "#EF0027", fg: "#FFFFFF", glyph: "◈" },
  TON: { bg: "#0098EA", fg: "#FFFFFF", glyph: "▽" },
  LTC: { bg: "#345D9D", fg: "#FFFFFF", glyph: "Ł" },
  BCH: { bg: "#0AC18E", fg: "#FFFFFF", glyph: "Ƀ" },
  MATIC: { bg: "#8247E5", fg: "#FFFFFF", glyph: "⬡" },
  ETC: { bg: "#328332", fg: "#FFFFFF", glyph: "ξ" },
  ADA: { bg: "#0033AD", fg: "#FFFFFF", glyph: "₳" },
  PAXG: { bg: "#D4A853", fg: "#0A0B0E", glyph: "Au" },
  XAUT: { bg: "#C4973D", fg: "#0A0B0E", glyph: "Au" },
  TMN: { bg: "#1E2430", fg: "#F4F5F7", glyph: "ت" },
};

interface CoinIconProps {
  symbol: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-[12px]",
  lg: "h-10 w-10 text-[14px]",
};

export function CoinIcon({ symbol, size = "md", className }: CoinIconProps) {
  const clean = symbol.toUpperCase().split("/")[0].split("-")[0];
  const meta = COIN_META[clean] ?? {
    bg: "#222630",
    fg: "#F4F5F7",
    glyph: clean.slice(0, 2),
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold border border-white/10 select-none",
        SIZE_MAP[size],
        className
      )}
      style={{ backgroundColor: meta.bg, color: meta.fg }}
      aria-label={clean}
      title={clean}
    >
      <span className={clean === "TMN" ? "font-sans leading-none" : "font-mono-ltr leading-none"}>
        {meta.glyph}
      </span>
    </span>
  );
}
