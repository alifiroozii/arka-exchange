"use client";

import React, { useMemo, useState } from "react";
import { generateCandles } from "@/lib/mock-data";
import { formatMoney } from "@/lib/format";

interface TradingChartProps {
  symbol: string;
  basePrice: number;
  quote: "TMN" | "USDT";
  priceDecimals: number;
  domesticEnabled: boolean;
  marketSource: string;
}

const TIMEFRAMES = ["15m", "1H", "4H", "1D", "1W"] as const;

export function TradingChart({
  symbol,
  basePrice,
  quote,
  priceDecimals,
  domesticEnabled,
  marketSource,
}: TradingChartProps) {
  const [timeframe, setTimeframe] = useState<(typeof TIMEFRAMES)[number]>("4H");
  const [sourceMode, setSourceMode] = useState<"global" | "domestic">("global");
  const [chartType, setChartType] = useState<"candles" | "area">("candles");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const seedOffset = TIMEFRAMES.indexOf(timeframe) + (sourceMode === "domestic" ? 13 : 0);
  const candles = useMemo(() => {
    const raw = generateCandles(basePrice * (1 + seedOffset * 0.002), 44);
    return raw.map((c, idx) => ({
      ...c,
      open: c.open * (1 + Math.sin(idx + seedOffset) * 0.002),
      close: c.close * (1 + Math.cos(idx + seedOffset) * 0.002),
    }));
  }, [basePrice, seedOffset, symbol]);

  const minPrice = Math.min(...candles.map((c) => c.low));
  const maxPrice = Math.max(...candles.map((c) => c.high));
  const priceRange = Math.max(maxPrice - minPrice, basePrice * 0.005);
  const maxVol = Math.max(...candles.map((c) => c.volume));

  const W = 760;
  const H = 300;
  const padRight = 92;
  const chartW = W - padRight;
  const candleZoneH = 228;
  const volTop = 242;
  const volH = 44;

  const yOf = (p: number) => 14 + ((maxPrice - p) / priceRange) * (candleZoneH - 22);
  const stepX = chartW / candles.length;
  const active = hoverIdx !== null ? candles[hoverIdx] : candles[candles.length - 1];

  const areaPoints = candles
    .map((c, i) => `${i * stepX + stepX / 2},${yOf(c.close)}`)
    .join(" ");

  return (
    <div className="flex h-full flex-col bg-[var(--bg-surface)]">
      {/* Chart Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-3 py-2">
        <div className="flex items-center gap-1">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`font-mono-ltr rounded px-2 py-1 text-[11px] font-medium transition ${
                timeframe === tf
                  ? "bg-[var(--bg-elevated)] text-[var(--text-main)] border border-[var(--border-strong)]"
                  : "text-[var(--text-subtle)] hover:text-[var(--text-main)]"
              }`}
            >
              {tf}
            </button>
          ))}
          <span className="mx-1.5 h-4 w-px bg-[var(--border-hairline)]" />
          <button
            onClick={() => setChartType("candles")}
            className={`rounded px-2 py-1 text-[11px] ${
              chartType === "candles"
                ? "bg-[var(--bg-elevated)] text-[var(--text-main)]"
                : "text-[var(--text-subtle)]"
            }`}
          >
            کندل
          </button>
          <button
            onClick={() => setChartType("area")}
            className={`rounded px-2 py-1 text-[11px] ${
              chartType === "area"
                ? "bg-[var(--bg-elevated)] text-[var(--text-main)]"
                : "text-[var(--text-subtle)]"
            }`}
          >
            خطی
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5 text-[11px]">
          <button
            onClick={() => setSourceMode("global")}
            className={`rounded px-2.5 py-1 transition ${
              sourceMode === "global"
                ? "bg-[var(--bg-surface)] font-medium text-[var(--text-main)]"
                : "text-[var(--text-subtle)]"
            }`}
          >
            بازار جهانی ({marketSource})
          </button>
          <button
            onClick={() => domesticEnabled && setSourceMode("domestic")}
            disabled={!domesticEnabled}
            className={`rounded px-2.5 py-1 transition ${
              sourceMode === "domestic"
                ? "bg-[var(--bg-surface)] font-medium text-[var(--text-main)]"
                : domesticEnabled
                ? "text-[var(--text-subtle)]"
                : "cursor-not-allowed text-[var(--text-dim)] opacity-60"
            }`}
            title={domesticEnabled ? "داده کندل داخلی آرکا" : "این جفت‌ارز فقط از نرخ جهانی تغذیه می‌شود"}
          >
            بازار داخلی
          </button>
        </div>
      </div>

      {/* OHLC Readout */}
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-hairline)] px-3 py-1.5 text-[11px]">
        <span className="font-mono-ltr text-[var(--text-subtle)]">
          O <b className="text-[var(--text-main)]">{formatMoney(active.open, quote, priceDecimals)}</b>
        </span>
        <span className="font-mono-ltr text-[var(--text-subtle)]">
          H <b className="text-[var(--accent-buy)]">{formatMoney(active.high, quote, priceDecimals)}</b>
        </span>
        <span className="font-mono-ltr text-[var(--text-subtle)]">
          L <b className="text-[var(--accent-sell)]">{formatMoney(active.low, quote, priceDecimals)}</b>
        </span>
        <span className="font-mono-ltr text-[var(--text-subtle)]">
          C <b className="text-[var(--text-main)]">{formatMoney(active.close, quote, priceDecimals)}</b>
        </span>
        <span className="mr-auto rounded bg-[var(--accent-buy-soft)] px-1.5 py-0.5 text-[10px] text-[var(--accent-buy)]">
          Fallback داخلی فعال (بدون صفحه خالی)
        </span>
      </div>

      {/* SVG Canvas */}
      <div className="relative flex-1 min-h-[260px] w-full p-2">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-full w-full"
          style={{ direction: "ltr" }}
          preserveAspectRatio="none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          {/* Horizontal grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const p = maxPrice - t * priceRange;
            const y = yOf(p);
            return (
              <g key={t}>
                <line
                  x1={0}
                  x2={chartW}
                  y1={y}
                  y2={y}
                  stroke="var(--border-hairline)"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={chartW + 6}
                  y={y + 4}
                  textAnchor="start"
                  fontSize="10"
                  fill="var(--text-dim)"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  {formatMoney(p, quote, priceDecimals)}
                </text>
              </g>
            );
          })}

          {chartType === "candles" ? (
            candles.map((c, i) => {
              const bull = c.close >= c.open;
              const color = bull ? "var(--accent-buy)" : "var(--accent-sell)";
              const cx = i * stepX + stepX / 2;
              const bw = Math.max(4, stepX * 0.62);
              const top = yOf(Math.max(c.open, c.close));
              const bot = yOf(Math.min(c.open, c.close));
              const vh = Math.max(2, (c.volume / maxVol) * volH);
              return (
                <g
                  key={c.idx}
                  onMouseEnter={() => setHoverIdx(i)}
                  className="cursor-crosshair"
                >
                  <rect x={i * stepX} y={0} width={stepX} height={H} fill="transparent" />
                  <line x1={cx} x2={cx} y1={yOf(c.high)} y2={yOf(c.low)} stroke={color} strokeWidth="1.2" />
                  <rect
                    x={cx - bw / 2}
                    y={top}
                    width={bw}
                    height={Math.max(2, bot - top)}
                    rx="1"
                    fill={color}
                  />
                  <rect
                    x={cx - bw / 2}
                    y={volTop + (volH - vh)}
                    width={bw}
                    height={vh}
                    fill={color}
                    opacity={0.28}
                  />
                </g>
              );
            })
          ) : (
            <g>
              <defs>
                <linearGradient id="arkaAreaGrad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-buy)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--accent-buy)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon
                points={`${stepX / 2},${candleZoneH} ${areaPoints} ${(candles.length - 1) * stepX + stepX / 2},${candleZoneH}`}
                fill="url(#arkaAreaGrad)"
              />
              <polyline
                points={areaPoints}
                fill="none"
                stroke="var(--accent-buy)"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
