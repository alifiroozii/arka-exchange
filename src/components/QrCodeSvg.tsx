import React, { useMemo } from "react";

interface QrCodeSvgProps {
  value: string;
  size?: number;
}

/** Deterministic institutional QR-style matrix SVG for deposit address preview (no external API leak). */
export function QrCodeSvg({ value, size = 148 }: QrCodeSvgProps) {
  const cells = useMemo(() => {
    const grid = 25;
    const mat: boolean[][] = Array.from({ length: grid }, () => Array(grid).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          mat[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, grid - 7);
    drawFinder(grid - 7, 0);

    // Alignment pattern
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const b = r === 0 || r === 4 || c === 0 || c === 4;
        const ctr = r === 2 && c === 2;
        mat[grid - 9 + r][grid - 9 + c] = b || ctr;
      }
    }

    // Timing patterns
    for (let i = 8; i < grid - 8; i++) {
      mat[6][i] = i % 2 === 0;
      mat[i][6] = i % 2 === 0;
    }

    // Hash-seeded data modules
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }

    const inReserved = (r: number, c: number) => {
      if (r < 8 && c < 8) return true;
      if (r < 8 && c >= grid - 8) return true;
      if (r >= grid - 8 && c < 8) return true;
      if (r === 6 || c === 6) return true;
      if (r >= grid - 9 && r < grid - 4 && c >= grid - 9 && c < grid - 4) return true;
      return false;
    };

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        if (inReserved(r, c)) continue;
        h ^= (r * 31 + c * 17) & 0xff;
        h = Math.imul(h, 16777619);
        mat[r][c] = (h >>> 24) % 2 === 0;
      }
    }
    return mat;
  }, [value]);

  const grid = cells.length;
  const pad = 2;
  const total = grid + pad * 2;

  return (
    <div
      className="inline-flex items-center justify-center rounded-lg bg-white p-2 border border-[#E4E7EC]"
      style={{ width: size, height: size }}
      aria-label={`QR code for ${value}`}
    >
      <svg viewBox={`0 0 ${total} ${total}`} width="100%" height="100%" shapeRendering="crispEdges">
        <rect width={total} height={total} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect key={`${r}-${c}`} x={c + pad} y={r + pad} width={1} height={1} fill="#0A0B0E" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
