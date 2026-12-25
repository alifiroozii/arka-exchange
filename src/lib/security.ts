import { z } from "zod";

const BIDI_AND_CONTROL_RE =
  /[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const PERSIAN_ARABIC_DIGITS_RE = /[\u0660-\u0669\u06F0-\u06F9]/;
const CSV_FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

/**
 * Strip control chars, Unicode Bidi spoofing/override chars, and raw HTML angle brackets.
 */
export function sanitizeText(input: string, maxLength = 300): string {
  return input
    .replace(BIDI_AND_CONTROL_RE, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLength);
}

/**
 * OWASP CSV Formula Injection neutralizer (RFC-4180 compliant quoting).
 */
export function sanitizeCsvCell(value: unknown): string {
  let str = String(value ?? "").replace(BIDI_AND_CONTROL_RE, " ").trim();
  if (CSV_FORMULA_PREFIX_RE.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Validate ISO-7064 Mod-97 checksum for Iranian IBAN (IR + 24 digits).
 */
export function validateIranianIban(raw: string): boolean {
  const clean = raw.replace(/\s|-/g, "").toUpperCase();
  if (!/^IR\d{24}$/.test(clean)) return false;
  const rearranged = clean.slice(4) + "1827" + clean.slice(2, 4); // I=18, R=27
  let remainder = 0;
  for (let i = 0; i < rearranged.length; i += 7) {
    const block = `${remainder}${rearranged.slice(i, i + 7)}`;
    remainder = Number(block) % 97;
  }
  return remainder === 1;
}

const NETWORK_REGEX: Record<string, { re: RegExp; hint: string }> = {
  TRC20: {
    re: /^T[1-9A-HJ-NP-Za-km-z]{33}$/,
    hint: "آدرس TRC20 باید با T شروع شود و ۳۴ کاراکتر معتبر Base58 باشد.",
  },
  ERC20: {
    re: /^0x[a-fA-F0-9]{40}$/,
    hint: "آدرس ERC20 باید با 0x شروع شود و ۴۲ کاراکتر هگز باشد.",
  },
  BSC: {
    re: /^0x[a-fA-F0-9]{40}$/,
    hint: "آدرس BSC (BEP20) باید با 0x شروع شود و ۴۲ کاراکتر هگز باشد.",
  },
  MATIC: {
    re: /^0x[a-fA-F0-9]{40}$/,
    hint: "آدرس Polygon باید با 0x شروع شود و ۴۲ کاراکتر هگز باشد.",
  },
  BTC: {
    re: /^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/,
    hint: "آدرس بیت‌کوین باید SegWit (bc1...) یا Legacy (1.../3...) معتبر باشد.",
  },
  SOL: {
    re: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
    hint: "آدرس سولانا باید بین ۳۲ تا ۴۴ کاراکتر معتبر Base58 باشد.",
  },
  TON: {
    re: /^[A-Za-z0-9_-]{48}$/,
    hint: "آدرس شبکه TON باید دقیقاً ۴۸ کاراکتر معتبر باشد.",
  },
  DOGE: {
    re: /^D[5-9A-HJ-NP-Za-km-z]{33}$/,
    hint: "آدرس دوج‌کوین باید با D شروع شود و ۳۴ کاراکتر معتبر باشد.",
  },
};

export function validateCryptoAddress(
  network: string,
  address: string
): { valid: boolean; reason?: string } {
  const raw = address.trim();
  if (!raw) {
    return { valid: false, reason: "آدرس یا شماره شبا مقصد الزامی است." };
  }
  if (BIDI_AND_CONTROL_RE.test(raw)) {
    return {
      valid: false,
      reason: "آدرس شامل کاراکترهای کنترلی یا جهت‌دهی مشکوک (Bidi) است.",
    };
  }
  if (PERSIAN_ARABIC_DIGITS_RE.test(raw)) {
    return {
      valid: false,
      reason: "آدرس و شماره شبا باید صرفاً با اعداد و حروف لاتین وارد شود.",
    };
  }
  const upperNet = network.toUpperCase();
  if (upperNet === "SHAPARAK" || upperNet === "SATNA-PAYA") {
    const ok = validateIranianIban(raw);
    return ok
      ? { valid: true }
      : { valid: false, reason: "شماره شبا نامعتبر است (فرمت صحیح: IR + ۲۴ رقم با چک‌سام معتبر)." };
  }
  const rule = NETWORK_REGEX[upperNet];
  if (!rule) {
    return raw.length >= 16 && /^[A-Za-z0-9:_-]+$/.test(raw)
      ? { valid: true }
      : { valid: false, reason: "فرمت آدرس مقصد برای این شبکه نامعتبر است." };
  }
  if (!rule.re.test(raw)) {
    return { valid: false, reason: rule.hint };
  }
  return { valid: true };
}

/**
 * Validate 10-digit Iranian National ID with official checksum.
 */
export function validateIranianNationalId(code: string): boolean {
  const clean = code.replace(/\D/g, "");
  if (!/^\d{10}$/.test(clean)) return false;
  if (/^(\d)\1{9}$/.test(clean)) return false;
  const check = Number(clean[9]);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(clean[i]) * (10 - i);
  }
  const rem = sum % 11;
  return rem < 2 ? check === rem : check === 11 - rem;
}

/**
 * Validate 16-digit Iranian bank card number using Luhn checksum.
 */
export function validateIranianBankCard(card: string): boolean {
  const clean = card.replace(/\D/g, "");
  if (!/^\d{16}$/.test(clean)) return false;
  if (/^(\d)\1{15}$/.test(clean)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let digit = Number(clean[i]);
    if (i % 2 === 0) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(\/(3[0-2]|[12]?\d))?$/;

/**
 * Validate comma-separated IPv4 / CIDR whitelist entries and reject 0.0.0.0/0 wildcard.
 */
export function validateIpWhitelist(raw: string): {
  valid: boolean;
  ips: string[];
  reason?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, ips: [] };
  }
  const parts = trimmed
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const ip of parts) {
    if (ip === "0.0.0.0/0" || ip === "*" || ip === "0.0.0.0") {
      return {
        valid: false,
        ips: [],
        reason: "استفاده از Wildcard مثل 0.0.0.0/0 در IP Whitelist مجاز نیست.",
      };
    }
    if (!IPV4_RE.test(ip)) {
      return {
        valid: false,
        ips: [],
        reason: `آدرس IP نامعتبر است: ${ip}`,
      };
    }
  }
  return { valid: true, ips: parts };
}

/**
 * Evaluate password strength: >= 10 chars, lowercase, uppercase, digit, symbol.
 */
export function evaluatePasswordStrength(password: string): {
  score: number;
  valid: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  let score = 0;
  if (password.length >= 10) score += 1;
  else missing.push("حداقل ۱۰ کاراکتر");
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  else missing.push("حروف بزرگ و کوچک انگلیسی");
  if (/\d/.test(password)) score += 1;
  else missing.push("حداقل یک عدد");
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else missing.push("حداقل یک نماد (!@#$%)");
  return { score, valid: score >= 4, missing };
}

/**
 * Restrict redirects to relative same-origin paths only.
 */
export function isSafeRedirectPath(value: string): boolean {
  if (!value.startsWith("/")) return false;
  if (value.startsWith("//") || value.startsWith("/\\")) return false;
  if (value.includes("://")) return false;
  return true;
}

export const orderInputSchema = z.object({
  pair: z.string().regex(/^[A-Z0-9]{2,10}\/[A-Z0-9]{2,10}$/),
  market: z.enum(["spot", "futures"]),
  type: z.enum(["limit", "market", "stop-limit", "stop-market", "oco"]),
  side: z.enum(["buy", "sell", "long", "short"]),
  price: z.number().finite().positive(),
  amount: z.number().finite().positive(),
  total: z.number().finite().nonnegative(),
  fee: z.number().finite().nonnegative(),
});

export const withdrawalSchema = z.object({
  coin: z.string().min(2).max(10),
  network: z.string().min(2).max(20),
  destination: z.string().min(10).max(128),
  amount: z.number().finite().positive(),
  fee: z.number().finite().nonnegative(),
});

export const fiatDepositSchema = z.object({
  method: z.enum(["gateway", "identified"]),
  amount: z.number().finite().min(100_000).max(5_000_000_000),
});

export const ticketSchema = z.object({
  subject: z.string().min(3).max(120),
  department: z.enum(["پشتیبانی", "احراز هویت", "مالی و تسویه", "امنیت"]),
  text: z.string().min(5).max(2000),
});

export const apiKeySchema = z.object({
  label: z.string().min(2).max(60),
  scopes: z.array(z.enum(["read", "trade", "withdraw"])).min(1),
  ipRaw: z.string().max(256),
});

export const alertSchema = z.object({
  asset: z.string().min(2).max(20),
  condition: z.string().min(4).max(160),
  channel: z.enum(["SMS", "Telegram", "Push"]),
});

export const referralCodeSchema = z.object({
  mySharePct: z.number().int().min(0).max(30),
});
