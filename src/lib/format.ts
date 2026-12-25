import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(
  value: number,
  currency: "TMN" | "USDT" | "USD" | "ASSET" = "USDT",
  decimalsOverride?: number
): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  let maxDecimals = 2;
  let minDecimals = 0;

  if (typeof decimalsOverride === "number") {
    maxDecimals = decimalsOverride;
    minDecimals = decimalsOverride > 0 && abs >= 1 ? Math.min(2, decimalsOverride) : 0;
  } else if (currency === "TMN") {
    maxDecimals = 0;
    minDecimals = 0;
  } else if (currency === "USDT" || currency === "USD") {
    if (abs >= 100) {
      maxDecimals = 2;
      minDecimals = 2;
    } else if (abs >= 1) {
      maxDecimals = 4;
    } else {
      maxDecimals = 6;
    }
  } else {
    maxDecimals = abs >= 100 ? 2 : abs >= 1 ? 4 : 6;
  }

  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(abs);

  return `${sign}${formatted}`;
}

export function formatCompactTmn(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "−" : "";
  if (abs >= 1_000_000_000_000) {
    return `${sign}${(abs / 1_000_000_000_000).toFixed(2)} همت`;
  }
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(1)} میلیارد`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)} میلیون`;
  }
  return `${sign}${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(abs)}`;
}

export function formatPercent(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(2)}%`;
}

export function maskValue(display: string, hidden: boolean): string {
  return hidden ? "••••••" : display;
}

export function shortenAddress(addr: string, head = 8, tail = 6): string {
  if (addr.length <= head + tail + 3) return addr;
  return `${addr.slice(0, head)}...${addr.slice(-tail)}`;
}
