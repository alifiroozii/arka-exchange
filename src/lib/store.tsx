"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  sanitizeText,
  validateCryptoAddress,
  validateIranianBankCard,
  validateIpWhitelist,
  orderInputSchema,
  withdrawalSchema,
  fiatDepositSchema,
  ticketSchema,
  apiKeySchema,
  alertSchema,
  referralCodeSchema,
} from "./security";
import {
  INITIAL_ADMIN_USERS,
  INITIAL_AI_INSIGHTS,
  INITIAL_ALERTS,
  INITIAL_API_KEYS,
  INITIAL_BANK_CARDS,
  INITIAL_BLOCKCHAIN_NODES,
  INITIAL_MAKER_CHECKER,
  INITIAL_MARKETS,
  INITIAL_ORDERS,
  INITIAL_TICKETS,
  INITIAL_TRANSACTIONS,
  INITIAL_VAULT_BUCKETS,
  INITIAL_WALLETS,
  USDT_TMN_RATE,
  type AdminUserItem,
  type AiInsightItem,
  type ApiKeyItem,
  type BankCard,
  type BlockchainNodeItem,
  type MakerCheckerItem,
  type MarketPair,
  type OrderRecord,
  type SmartAlert,
  type TicketItem,
  type TxRecord,
  type UserWallet,
  type VaultBucketItem,
} from "./mock-data";

export interface ReferralCodeItem {
  code: string;
  mySharePct: number;
  friendSharePct: number;
  invitedCount: number;
  rewardTmn: number;
  isDefault?: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "warning" | "error" | "info";
}

interface ArkaContextValue {
  theme: "dark" | "light";
  toggleTheme: () => void;
  privacyMode: boolean;
  togglePrivacy: () => void;
  displayCurrency: "TMN" | "USDT";
  setDisplayCurrency: (c: "TMN" | "USDT") => void;
  emergencyLock: boolean;
  toggleEmergencyLock: () => void;
  globalCircuitBreaker: boolean;
  toggleGlobalCircuitBreaker: () => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  kycLevel: "level1" | "pending_level2" | "level2";
  submitAdvancedKyc: () => void;
  twoFactorEnabled: boolean;
  toggleTwoFactor: () => void;

  markets: MarketPair[];
  watchlist: string[];
  toggleWatchlist: (symbol: string) => void;
  wallets: UserWallet[];
  orders: OrderRecord[];
  transactions: TxRecord[];
  bankCards: BankCard[];
  apiKeys: ApiKeyItem[];
  referralCodes: ReferralCodeItem[];
  insights: AiInsightItem[];
  alerts: SmartAlert[];
  tickets: TicketItem[];
  adminUsers: AdminUserItem[];
  nodes: BlockchainNodeItem[];
  vaultBuckets: VaultBucketItem[];
  makerChecker: MakerCheckerItem[];

  totalEquityTmn: number;
  totalEquityUsdt: number;

  placeOrder: (payload: Omit<OrderRecord, "id" | "createdAt" | "status" | "filled">) => void;
  cancelOrder: (orderId: string) => void;
  transferBetweenBuckets: (
    coin: string,
    from: "spot" | "futures" | "earn",
    to: "spot" | "futures" | "earn",
    amount: number
  ) => boolean;
  convertDustToUsdt: () => number;
  submitWithdrawal: (coin: string, network: string, destination: string, amount: number, fee: number) => boolean;
  submitFiatDeposit: (method: "gateway" | "identified", amount: number) => void;
  addBankCard: (cardNumber: string, bankName: string) => void;
  createApiKey: (label: string, scopes: ("read" | "trade" | "withdraw")[], ip: string) => void;
  revokeApiKey: (id: string) => void;
  createReferralCode: (mySharePct: number) => void;
  addSmartAlert: (asset: string, condition: string, channel: "SMS" | "Telegram" | "Push") => void;
  toggleAlert: (id: string) => void;
  createTicket: (subject: string, department: TicketItem["department"], text: string) => void;
  replyTicket: (id: string, sender: "user" | "admin", text: string) => void;
  closeTicket: (id: string, by: "user" | "admin") => void;

  resolveMakerChecker: (id: string, decision: "approved" | "rejected") => void;
  updateAdminUserKyc: (userId: string, level: AdminUserItem["kycLevel"]) => void;
  toggleUserSuspicious: (userId: string) => void;
  triggerColdSweep: (coin: string) => void;
  toggleNodeStatus: (chain: string) => void;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;
}

const ArkaContext = createContext<ArkaContextValue | null>(null);

export function ArkaProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [privacyMode, setPrivacyMode] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState<"TMN" | "USDT">("TMN");
  const [emergencyLock, setEmergencyLock] = useState(false);
  const [globalCircuitBreaker, setGlobalCircuitBreaker] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [kycLevel, setKycLevel] = useState<"level1" | "pending_level2" | "level2">("level1");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  const [markets] = useState<MarketPair[]>(INITIAL_MARKETS);
  const [watchlist, setWatchlist] = useState<string[]>(["BTC-USDT", "PAXG-TMN", "USDT-TMN", "ETH-USDT"]);
  const [wallets, setWallets] = useState<UserWallet[]>(INITIAL_WALLETS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [transactions, setTransactions] = useState<TxRecord[]>(INITIAL_TRANSACTIONS);
  const [bankCards, setBankCards] = useState<BankCard[]>(INITIAL_BANK_CARDS);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(INITIAL_API_KEYS);
  const [referralCodes, setReferralCodes] = useState<ReferralCodeItem[]>([
    { code: "arka73", mySharePct: 20, friendSharePct: 10, invitedCount: 14, rewardTmn: 4_850_000, isDefault: true },
    { code: "goldvip", mySharePct: 15, friendSharePct: 15, invitedCount: 6, rewardTmn: 1_920_000 },
  ]);
  const [insights] = useState<AiInsightItem[]>(INITIAL_AI_INSIGHTS);
  const [alerts, setAlerts] = useState<SmartAlert[]>(INITIAL_ALERTS);
  const [tickets, setTickets] = useState<TicketItem[]>(INITIAL_TICKETS);
  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>(INITIAL_ADMIN_USERS);
  const [nodes, setNodes] = useState<BlockchainNodeItem[]>(INITIAL_BLOCKCHAIN_NODES);
  const [vaultBuckets, setVaultBuckets] = useState<VaultBucketItem[]>(INITIAL_VAULT_BUCKETS);
  const [makerChecker, setMakerChecker] = useState<MakerCheckerItem[]>(INITIAL_MAKER_CHECKER);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)arka_theme=(dark|light)/);
    if (match && match[1] === "dark") {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
      if (e.key === "Escape") {
        setCommandOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const totalEquityTmn = wallets.reduce((sum, w) => {
    const totalCoin =
      w.buckets.spot +
      w.buckets.spotBlocked +
      w.buckets.futures +
      w.buckets.futuresBlocked +
      w.buckets.earn;
    return sum + totalCoin * w.tmnRate;
  }, 0);

  const totalEquityUsdt = totalEquityTmn / USDT_TMN_RATE;

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      const secureFlag = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `arka_theme=${next}; path=/; max-age=31536000; SameSite=Lax${secureFlag}`;
      return next;
    });
  };
  const togglePrivacy = () => setPrivacyMode((p) => !p);
  const toggleEmergencyLock = () => {
    setEmergencyLock((prev) => {
      const next = !prev;
      notify(
        next
          ? "قفل اضطراری فعال شد — تمام برداشت‌های خروجی مسدود شدند."
          : "قفل اضطراری برداشت غیرفعال شد.",
        next ? "warning" : "success"
      );
      return next;
    });
  };

  const toggleGlobalCircuitBreaker = () => {
    setGlobalCircuitBreaker((prev) => {
      const next = !prev;
      notify(
        next
          ? "Circuit Breaker سراسری فعال شد — برداشت تمام کیف‌پول‌های گرم متوقف شد."
          : "برداشت کیف‌پول‌های گرم به حالت عملیاتی بازگشت.",
        next ? "error" : "success"
      );
      return next;
    });
  };

  const toggleWatchlist = (symbol: string) => {
    setWatchlist((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  const placeOrder: ArkaContextValue["placeOrder"] = (payload) => {
    const parsed = orderInputSchema.safeParse({
      pair: payload.pair,
      market: payload.market,
      type: payload.type,
      side: payload.side,
      price: payload.price,
      amount: payload.amount,
      total: payload.total,
      fee: payload.fee,
    });
    if (!parsed.success) {
      notify("پارامترهای سفارش نامعتبر است.", "error");
      return;
    }
    const id = `${payload.market === "futures" ? "FUT" : "ORD"}-${Math.floor(10000 + Math.random() * 89999)}`;
    const isMarket = payload.type === "market";
    const record: OrderRecord = {
      ...payload,
      id,
      status: isMarket || payload.market === "futures" ? "filled" : "open",
      filled: isMarket || payload.market === "futures" ? payload.amount : 0,
      pnl: payload.market === "futures" ? 0 : undefined,
      createdAt: "1405/10/04 اکنون",
    };
    setOrders((prev) => [record, ...prev]);
    notify(
      `سفارش ${payload.pair} (${payload.side === "buy" ? "خرید" : payload.side === "sell" ? "فروش" : payload.side === "long" ? "لانگ" : "شورت"}) با شناسه ${id} ثبت شد.`,
      "success"
    );
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "cancelled" } : o)));
    notify(`سفارش ${orderId} لغو شد و موجودی بلوکه‌شده آزاد گردید.`, "info");
  };

  const transferBetweenBuckets: ArkaContextValue["transferBetweenBuckets"] = (coin, from, to, amount) => {
    if (amount <= 0 || from === to) return false;
    let ok = false;
    setWallets((prev) =>
      prev.map((w) => {
        if (w.coin !== coin) return w;
        if (w.buckets[from] < amount) return w;
        ok = true;
        return {
          ...w,
          buckets: {
            ...w.buckets,
            [from]: Number((w.buckets[from] - amount).toFixed(6)),
            [to]: Number((w.buckets[to] + amount).toFixed(6)),
          },
        };
      })
    );
    if (ok) {
      const label = { spot: "اسپات", futures: "تعهدی", earn: "خزانه/درآمد ثابت" };
      notify(`انتقال آنی ${amount} ${coin} از ${label[from]} به ${label[to]} انجام شد.`, "success");
    } else {
      notify("موجودی در دسترس برای انتقال کافی نیست.", "error");
    }
    return ok;
  };

  const convertDustToUsdt = () => {
    let addedUsdt = 0;
    setWallets((prev) => {
      const next = prev.map((w) => {
        if (w.coin === "USDT" || w.isFiat) return w;
        const valUsdt = w.buckets.spot * w.usdtRate;
        if (valUsdt > 0 && valUsdt < 5) {
          addedUsdt += valUsdt;
          return { ...w, buckets: { ...w.buckets, spot: 0 } };
        }
        return w;
      });
      if (addedUsdt === 0) return prev;
      return next.map((w) =>
        w.coin === "USDT"
          ? { ...w, buckets: { ...w.buckets, spot: Number((w.buckets.spot + addedUsdt).toFixed(2)) } }
          : w
      );
    });
    if (addedUsdt > 0) {
      notify(`موجودی‌های خُرد به ${addedUsdt.toFixed(2)} USDT تبدیل شدند.`, "success");
    } else {
      notify("موجودی خُرد قابل تبدیلی (کمتر از ۵ تتر) یافت نشد.", "info");
    }
    return addedUsdt;
  };

  const submitWithdrawal: ArkaContextValue["submitWithdrawal"] = (coin, network, destination, amount, fee) => {
    if (emergencyLock || globalCircuitBreaker) {
      notify("برداشت موقتاً به دلیل فعال بودن قفل اضطراری یا Circuit Breaker مسدود است.", "error");
      return false;
    }
    if (!twoFactorEnabled) {
      notify("برای ثبت برداشت، فعال بودن تایید دومرحله‌ای (2FA) الزامی است.", "error");
      return false;
    }
    const schemaCheck = withdrawalSchema.safeParse({
      coin,
      network,
      destination: destination.trim(),
      amount,
      fee,
    });
    if (!schemaCheck.success) {
      notify("اطلاعات برداشت نامعتبر است. مبلغ و مقصد را بررسی کنید.", "error");
      return false;
    }
    const addrCheck = validateCryptoAddress(network, destination);
    if (!addrCheck.valid) {
      notify(addrCheck.reason ?? "آدرس مقصد نامعتبر است.", "error");
      return false;
    }
    const target = wallets.find((w) => w.coin === coin);
    if (!target || target.buckets.spot < amount || !Number.isFinite(amount) || amount <= 0) {
      notify("موجودی اسپات کافی نیست یا مقدار نامعتبر است.", "error");
      return false;
    }
    setWallets((prev) =>
      prev.map((w) =>
        w.coin === coin
          ? {
              ...w,
              buckets: {
                ...w.buckets,
                spot: Number((w.buckets.spot - amount).toFixed(6)),
                spotBlocked: Number((w.buckets.spotBlocked + amount).toFixed(6)),
              },
            }
          : w
      )
    );
    const id = `TX-${Math.floor(88500 + Math.random() * 900)}`;
    const isLarge = amount * target.usdtRate >= 5000;
    const record: TxRecord = {
      id,
      userId: "USR-1001",
      userName: "علی فیروزی",
      coin,
      network,
      direction: "withdraw",
      method: isLarge ? "Maker-Checker Required" : "Hot Wallet (2FA Verified)",
      amount,
      fee,
      net: Math.max(0, amount - fee),
      destination,
      txRef: isLarge ? "WAIT-DUAL-SIGN" : "QUEUED-SIGNER",
      status: isLarge ? "maker_checker" : "pending",
      createdAt: "1405/10/04 اکنون",
    };
    setTransactions((prev) => [record, ...prev]);
    if (isLarge) {
      setMakerChecker((prev) => [
        {
          id: `MC-${Math.floor(410 + Math.random() * 90)}`,
          type: "withdrawal",
          title: `برداشت کلان ${coin} (${network})`,
          target: "علی فیروزی (USR-1001)",
          amountLabel: `${amount} ${coin}`,
          makerAdmin: "سیاست خودکار ریسک",
          reason: "برداشت بالاتر از سقف خودکار ۵,۰۰۰ تتر — نیازمند تایید دونفره",
          riskLevel: "high",
          status: "pending",
          createdAt: "1405/10/04 اکنون",
        },
        ...prev,
      ]);
    }
    notify(
      isLarge
        ? `درخواست برداشت ${id} به دلیل مبلغ بالا به صف تایید دونفره (Maker-Checker) ارسال شد.`
        : `درخواست برداشت ${id} پس از تایید 2FA ثبت شد.`,
      isLarge ? "warning" : "success"
    );
    return true;
  };

  const submitFiatDeposit: ArkaContextValue["submitFiatDeposit"] = (method, amount) => {
    const parsed = fiatDepositSchema.safeParse({ method, amount });
    if (!parsed.success) {
      notify("مبلغ واریز باید بین ۱۰۰,۰۰۰ تومان تا ۵ میلیارد تومان باشد.", "error");
      return;
    }
    const fee = method === "identified" ? Math.round(amount * 0.0001) : 0;
    const net = amount - fee;
    setWallets((prev) =>
      prev.map((w) =>
        w.coin === "TMN" ? { ...w, buckets: { ...w.buckets, spot: w.buckets.spot + net } } : w
      )
    );
    setTransactions((prev) => [
      {
        id: `TX-${Math.floor(88500 + Math.random() * 900)}`,
        userId: "USR-1001",
        userName: "علی فیروزی",
        coin: "TMN",
        network: method === "identified" ? "SATNA-PAYA" : "SHAPARAK",
        direction: "deposit",
        method: method === "identified" ? "واریز شناسه‌دار جیبیت" : "درگاه وندار",
        amount,
        fee,
        net,
        destination: method === "identified" ? "IR020170000000321456789012" : "6219-86**-****-4412",
        txRef: method === "identified" ? "JBT-DEMO-OK" : "VND-DEMO-OK",
        status: "completed",
        createdAt: "1405/10/04 اکنون",
      },
      ...prev,
    ]);
    notify(`واریز ${method === "identified" ? "شناسه‌دار" : "درگاه بانکی"} با موفقیت شبیه‌سازی شد.`, "success");
  };

  const addBankCard = (cardNumber: string, bankName: string) => {
    const clean = cardNumber.replace(/\D/g, "");
    if (!validateIranianBankCard(clean)) {
      notify("شماره کارت ۱۶ رقمی نامعتبر است (خطای چک‌سام Luhn).", "error");
      return;
    }
    const safeBank = sanitizeText(bankName, 40) || "بانک عضو شتاب";
    const formatted = clean.replace(/(.{4})/g, "$1-").slice(0, 19);
    setBankCards((prev) => [
      {
        id: `CARD-${Date.now()}`,
        bankName: safeBank,
        cardNumber: formatted,
        iban: `IR${Math.floor(10000000000000000000 + Math.random() * 89999999999999999999)}`,
        status: "verified",
        verifiedBy: "جیبیت Card-to-IBAN (تطبیق کدملی)",
        createdAt: "1405/10/04",
      },
      ...prev,
    ]);
    notify("کارت بانکی با موفقیت از طریق جیبیت استعلام و تایید شد.", "success");
  };

  const createApiKey = (label: string, scopes: ("read" | "trade" | "withdraw")[], ip: string) => {
    const safeLabel = sanitizeText(label, 60) || "کلید جدید";
    const parsed = apiKeySchema.safeParse({ label: safeLabel, scopes, ipRaw: ip });
    if (!parsed.success) {
      notify("عنوان کلید یا محدوده دسترسی (Scope) نامعتبر است.", "error");
      return;
    }
    const ipCheck = validateIpWhitelist(ip);
    if (!ipCheck.valid) {
      notify(ipCheck.reason ?? "آدرس IP نامعتبر است.", "error");
      return;
    }
    if (scopes.includes("withdraw") && ipCheck.ips.length === 0) {
      notify("برای فعال‌سازی دسترسی برداشت (withdraw)، ثبت حداقل یک IP ثابت الزامی است.", "error");
      return;
    }
    const rand = Math.random().toString(36).slice(2, 6);
    const tail = Math.random().toString(36).slice(2, 6);
    setApiKeys((prev) => [
      {
        id: `KEY-${Date.now()}`,
        label: safeLabel,
        keyPreview: `arka_live_${rand}...${tail}`,
        scopes,
        ipWhitelist: ipCheck.ips,
        lastUsed: "هرگز",
        active: true,
      },
      ...prev,
    ]);
    notify("کلید API جدید با اعتبارسنجی Scope و IP Whitelist ایجاد شد.", "success");
  };

  const revokeApiKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
    notify("کلید API ابطال شد.", "info");
  };

  const createReferralCode = (mySharePct: number) => {
    const parsed = referralCodeSchema.safeParse({ mySharePct });
    if (!parsed.success) {
      notify("درصد تقسیم سهم باید بین ۰ تا ۳۰ باشد.", "error");
      return;
    }
    const code = `arka-${Math.random().toString(36).slice(2, 6)}`;
    setReferralCodes((prev) => [
      ...prev,
      { code, mySharePct, friendSharePct: 30 - mySharePct, invitedCount: 0, rewardTmn: 0 },
    ]);
    notify(`کد دعوت اختصاصی ${code} ساخته شد.`, "success");
  };

  const addSmartAlert = (asset: string, condition: string, channel: "SMS" | "Telegram" | "Push") => {
    const safeAsset = sanitizeText(asset, 20);
    const safeCond = sanitizeText(condition, 160);
    const parsed = alertSchema.safeParse({ asset: safeAsset, condition: safeCond, channel });
    if (!parsed.success) {
      notify("شرح شرط هشدار باید حداقل ۴ کاراکتر معتبر باشد.", "error");
      return;
    }
    setAlerts((prev) => [
      { id: `AL-${Date.now()}`, asset: safeAsset, condition: safeCond, channel, active: true },
      ...prev,
    ]);
    notify(`هشدار هوشمند برای ${safeAsset} روی کانال ${channel} فعال شد.`, "success");
  };

  const toggleAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  };

  const createTicket = (subject: string, department: TicketItem["department"], text: string) => {
    const safeSubject = sanitizeText(subject, 120);
    const safeText = sanitizeText(text, 2000);
    const parsed = ticketSchema.safeParse({ subject: safeSubject, department, text: safeText });
    if (!parsed.success) {
      notify("موضوع (حداقل ۳ کاراکتر) و متن تیکت (حداقل ۵ کاراکتر) الزامی است.", "error");
      return;
    }
    const id = `TKT-${Math.floor(4900 + Math.random() * 99)}`;
    setTickets((prev) => [
      {
        id,
        userId: "USR-1001",
        userName: "علی فیروزی",
        subject: safeSubject,
        department,
        status: "UserCreated",
        updatedAt: "1405/10/04 اکنون",
        messages: [{ sender: "user", author: "علی فیروزی", text: safeText, time: "اکنون" }],
      },
      ...prev,
    ]);
    notify(`تیکت ${id} ثبت شد و به دپارتمان ${department} ارجاع گردید.`, "success");
  };

  const replyTicket = (id: string, sender: "user" | "admin", text: string) => {
    const safeText = sanitizeText(text, 2000);
    if (!safeText) {
      notify("متن پاسخ نمی‌تواند خالی باشد.", "error");
      return;
    }
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: sender === "admin" ? "AdminAnswered" : "UserCreated",
              updatedAt: "اکنون",
              messages: [
                ...t.messages,
                {
                  sender,
                  author: sender === "admin" ? "کارشناس آرکا" : "علی فیروزی",
                  text: safeText,
                  time: "اکنون",
                },
              ],
            }
          : t
      )
    );
    notify("پاسخ شما ثبت شد.", "success");
  };

  const closeTicket = (id: string, by: "user" | "admin") => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: by === "admin" ? "AdminClosed" : "UserClosed", updatedAt: "اکنون" }
          : t
      )
    );
    notify(`تیکت ${id} بسته شد.`, "info");
  };

  const submitAdvancedKyc = () => {
    setKycLevel("pending_level2");
    notify("مدارک احراز سطح ۲ ثبت شد و در صف کارشناس قرار گرفت.", "success");
  };

  const toggleTwoFactor = () => {
    setTwoFactorEnabled((prev) => {
      const next = !prev;
      notify(
        next ? "تایید دومرحله‌ای TOTP فعال شد." : "تایید دومرحله‌ای غیرفعال شد (برداشت ۲۴ ساعت قفل می‌شود).",
        next ? "success" : "warning"
      );
      return next;
    });
  };

  const resolveMakerChecker = (id: string, decision: "approved" | "rejected") => {
    setMakerChecker((prev) => prev.map((m) => (m.id === id ? { ...m, status: decision } : m)));
    notify(
      decision === "approved"
        ? `عملیات ${id} با امضای دوم (Checker) تایید و در صف اجرا قرار گرفت.`
        : `عملیات ${id} رد شد و در Audit Log ثبت گردید.`,
      decision === "approved" ? "success" : "warning"
    );
  };

  const updateAdminUserKyc = (userId: string, level: AdminUserItem["kycLevel"]) => {
    setAdminUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, kycLevel: level } : u)));
    notify(`سطح احراز هویت کاربر ${userId} به‌روزرسانی شد.`, "success");
  };

  const toggleUserSuspicious = (userId: string) => {
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, suspicious: !u.suspicious } : u))
    );
    notify(`وضعیت ریسک کاربر ${userId} تغییر کرد.`, "warning");
  };

  const triggerColdSweep = (coin: string) => {
    setVaultBuckets((prev) =>
      prev.map((v) =>
        v.coin === coin
          ? {
              ...v,
              coldMultisig: Number((v.coldMultisig + v.depositWatchOnly).toFixed(4)),
              depositWatchOnly: 0,
            }
          : v
      )
    );
    notify(`درخواست Sweep امن برای ${coin} به آدرس ثابت کیف پول سرد ثبت شد.`, "success");
  };

  const toggleNodeStatus = (chain: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.chain === chain
          ? { ...n, status: n.status === "paused" ? "active" : "paused", lagBlocks: n.status === "paused" ? 0 : n.lagBlocks }
          : n
      )
    );
    notify(`وضعیت ایندکسر شبکه ${chain} تغییر کرد.`, "info");
  };

  return (
    <ArkaContext.Provider
      value={{
        theme,
        toggleTheme,
        privacyMode,
        togglePrivacy,
        displayCurrency,
        setDisplayCurrency,
        emergencyLock,
        toggleEmergencyLock,
        globalCircuitBreaker,
        toggleGlobalCircuitBreaker,
        commandOpen,
        setCommandOpen,
        kycLevel,
        submitAdvancedKyc,
        twoFactorEnabled,
        toggleTwoFactor,
        markets,
        watchlist,
        toggleWatchlist,
        wallets,
        orders,
        transactions,
        bankCards,
        apiKeys,
        referralCodes,
        insights,
        alerts,
        tickets,
        adminUsers,
        nodes,
        vaultBuckets,
        makerChecker,
        totalEquityTmn,
        totalEquityUsdt,
        placeOrder,
        cancelOrder,
        transferBetweenBuckets,
        convertDustToUsdt,
        submitWithdrawal,
        submitFiatDeposit,
        addBankCard,
        createApiKey,
        revokeApiKey,
        createReferralCode,
        addSmartAlert,
        toggleAlert,
        createTicket,
        replyTicket,
        closeTicket,
        resolveMakerChecker,
        updateAdminUserKyc,
        toggleUserSuspicious,
        triggerColdSweep,
        toggleNodeStatus,
        notify,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div className="fixed bottom-20 left-4 z-[90] flex flex-col gap-2 md:bottom-5">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`max-w-sm rounded-lg border bg-[var(--bg-surface)]/95 px-4 py-2.5 text-[13px] font-medium shadow-lg backdrop-blur-md transition-all ${
              t.tone === "success"
                ? "border-[var(--accent-buy)]/40 text-[var(--accent-buy)]"
                : t.tone === "error"
                ? "border-[var(--accent-sell)]/40 text-[var(--accent-sell)]"
                : t.tone === "warning"
                ? "border-[var(--accent-gold)]/40 text-[var(--accent-gold)]"
                : "border-[var(--border-strong)] text-[var(--text-main)]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </ArkaContext.Provider>
  );
}

export function useArka() {
  const ctx = useContext(ArkaContext);
  if (!ctx) throw new Error("useArka must be used inside ArkaProvider");
  return ctx;
}
