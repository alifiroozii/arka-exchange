export interface MarketPair {
  id: string;
  symbol: string; // e.g. "BTC-USDT"
  displaySymbol: string; // "BTC/USDT"
  base: string;
  baseNameFa: string;
  quote: "TMN" | "USDT";
  category: "tmn" | "usdt" | "gold";
  last: number;
  buyPrice: number;
  sellPrice: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  volumeUnit: string;
  priceDecimals: number;
  amountDecimals: number;
  minAmount: number;
  makerFeePct: number;
  takerFeePct: number;
  spreadPct: number;
  hasFutures: boolean;
  maxLeverageLong?: number;
  maxLeverageShort?: number;
  minCollateral?: number;
  maxCollateral?: number;
  marketSource: string; // e.g. "KuCoin", "Wallex"
  domesticEnabled: boolean;
  makerBotEnabled: boolean;
  isNew?: boolean;
  sparkline: number[];
}

export interface WalletBucket {
  spot: number;
  spotBlocked: number;
  futures: number;
  futuresBlocked: number;
  earn: number; // Staking / Gold Vault
  earnApy: number;
}

export interface UserWallet {
  coin: string;
  nameFa: string;
  isFiat?: boolean;
  isGold?: boolean;
  tmnRate: number;
  usdtRate: number;
  change24h: number;
  buckets: WalletBucket;
  networks: {
    code: string; // STRICT LTR
    label: string;
    driver: "bitycle" | "fullNode" | "coinpayment" | "manual" | "vandar";
    address: string;
    memo?: string;
    minDeposit: number;
    minWithdraw: number;
    withdrawFee: number;
    eta: string;
    depositEnabled: boolean;
    withdrawEnabled: boolean;
  }[];
}

export interface OrderRecord {
  id: string;
  pair: string;
  market: "spot" | "futures";
  type: "limit" | "market" | "stop-limit" | "stop-market" | "oco";
  side: "buy" | "sell" | "long" | "short";
  price: number;
  stopPrice?: number;
  amount: number;
  filled: number;
  total: number;
  fee: number;
  feeRole: "Maker" | "Taker";
  status: "open" | "filled" | "cancelled";
  leverage?: number;
  collateral?: number;
  liqPrice?: number;
  tp?: number;
  sl?: number;
  pnl?: number;
  createdAt: string;
}

export interface TxRecord {
  id: string;
  userId?: string;
  userName?: string;
  coin: string;
  network: string;
  direction: "deposit" | "withdraw" | "transfer" | "manual";
  method: string;
  amount: number;
  fee: number;
  net: number;
  destination: string;
  txRef: string;
  status: "completed" | "pending" | "maker_checker" | "rejected";
  createdAt: string;
}

export interface BankCard {
  id: string;
  bankName: string;
  cardNumber: string;
  iban: string;
  status: "verified" | "pending" | "rejected";
  verifiedBy: string;
  createdAt: string;
}

export interface ApiKeyItem {
  id: string;
  label: string;
  keyPreview: string;
  scopes: ("read" | "trade" | "withdraw")[];
  ipWhitelist: string[];
  lastUsed: string;
  active: boolean;
}

export interface AiInsightItem {
  id: string;
  asset: string;
  pair: string;
  nameFa: string;
  bias: "bullish" | "neutral" | "bearish";
  confidence: number;
  headline: string;
  summary: string;
  technical: string;
  macroFx: string;
  bubbleRisk: string;
  support: string[];
  resistance: string[];
  riskScore: number;
  updatedAt: string;
}

export interface SmartAlert {
  id: string;
  asset: string;
  condition: string;
  channel: "SMS" | "Telegram" | "Push";
  active: boolean;
}

export interface TicketItem {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  department: "پشتیبانی" | "احراز هویت" | "مالی و تسویه" | "امنیت";
  status: "UserCreated" | "AdminAnswered" | "AdminClosed" | "UserClosed";
  updatedAt: string;
  messages: { sender: "user" | "admin"; author: string; text: string; time: string }[];
}

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  mobile: string;
  nationalId: string;
  kycLevel: "none" | "level1" | "pending_level2" | "level2";
  kycProvider: string;
  suspicious: boolean;
  withdrawLockedUntil: string | null;
  status: "approved" | "suspended" | "pending";
  equityTmn: number;
  equityUsdt: number;
  volume30dTmn: number;
  commissionTier: number;
  referralCode: string;
  invitedCount: number;
  registeredAt: string;
  lastLoginIp: string;
  lastDevice: string;
  notes: string[];
}

export interface BlockchainNodeItem {
  chain: string;
  status: "active" | "degraded" | "paused";
  driver: "bitycle" | "fullNode";
  rpcEndpoint: string;
  processedBlock: number;
  observedBlock: number;
  lagBlocks: number;
  gasGweiOrSun: string;
  coinFeeLimit: string;
  tokenFeeLimit: string;
  stuckRanges: number;
  lastHealth: string;
  lastError?: string;
}

export interface VaultBucketItem {
  coin: string;
  nameFa: string;
  userLiabilities: number;
  depositWatchOnly: number;
  hotWallet: number;
  warmWallet: number;
  coldMultisig: number;
  hotCapPct: number;
  multisigScheme: string;
  coldAddress: string;
  proofRatioPct: number;
}

export interface MakerCheckerItem {
  id: string;
  type: "withdrawal" | "manual_charge" | "role_change" | "cold_sweep" | "fee_update";
  title: string;
  target: string;
  amountLabel: string;
  makerAdmin: string;
  reason: string;
  riskLevel: "high" | "critical" | "medium";
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export const USDT_TMN_RATE = 291250;

export const INITIAL_MARKETS: MarketPair[] = [
  {
    id: "USDT-TMN",
    symbol: "USDT-TMN",
    displaySymbol: "USDT/TMN",
    base: "USDT",
    baseNameFa: "تتر",
    quote: "TMN",
    category: "tmn",
    last: 291250,
    buyPrice: 291540,
    sellPrice: 290960,
    change24h: 0.42,
    high24h: 292800,
    low24h: 289400,
    volume24h: 482_500_000_000,
    volumeUnit: "TMN",
    priceDecimals: 0,
    amountDecimals: 2,
    minAmount: 1,
    makerFeePct: 0.0,
    takerFeePct: 0.05,
    spreadPct: 0.2,
    hasFutures: false,
    marketSource: "Wallex",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [289800, 290100, 290400, 290200, 290850, 291100, 291000, 291250],
  },
  {
    id: "BTC-TMN",
    symbol: "BTC-TMN",
    displaySymbol: "BTC/TMN",
    base: "BTC",
    baseNameFa: "بیت‌کوین",
    quote: "TMN",
    category: "tmn",
    last: 14_672_000_000,
    buyPrice: 14_689_000_000,
    sellPrice: 14_655_000_000,
    change24h: 4.18,
    high24h: 14_820_000_000,
    low24h: 14_010_000_000,
    volume24h: 196_400_000_000,
    volumeUnit: "TMN",
    priceDecimals: 0,
    amountDecimals: 5,
    minAmount: 0.0001,
    makerFeePct: 0.1,
    takerFeePct: 0.18,
    spreadPct: 0.23,
    hasFutures: false,
    marketSource: "Wallex + KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [14.05, 14.18, 14.12, 14.3, 14.44, 14.39, 14.58, 14.67],
  },
  {
    id: "ETH-TMN",
    symbol: "ETH-TMN",
    displaySymbol: "ETH/TMN",
    base: "ETH",
    baseNameFa: "اتریوم",
    quote: "TMN",
    category: "tmn",
    last: 465_800_000,
    buyPrice: 466_400_000,
    sellPrice: 465_200_000,
    change24h: 1.64,
    high24h: 472_100_000,
    low24h: 454_900_000,
    volume24h: 84_200_000_000,
    volumeUnit: "TMN",
    priceDecimals: 0,
    amountDecimals: 4,
    minAmount: 0.002,
    makerFeePct: 0.1,
    takerFeePct: 0.18,
    spreadPct: 0.25,
    hasFutures: false,
    marketSource: "Wallex + KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [456, 459, 458, 461, 460, 463, 464, 465.8],
  },
  {
    id: "PAXG-TMN",
    symbol: "PAXG-TMN",
    displaySymbol: "PAXG/TMN",
    base: "PAXG",
    baseNameFa: "طلای دیجیتال",
    quote: "TMN",
    category: "gold",
    last: 804_500_000,
    buyPrice: 805_800_000,
    sellPrice: 803_200_000,
    change24h: 1.12,
    high24h: 808_000_000,
    low24h: 794_200_000,
    volume24h: 112_800_000_000,
    volumeUnit: "TMN",
    priceDecimals: 0,
    amountDecimals: 4,
    minAmount: 0.001,
    makerFeePct: 0.05,
    takerFeePct: 0.1,
    spreadPct: 0.32,
    hasFutures: false,
    marketSource: "Gold Oracle + Binance",
    domesticEnabled: true,
    makerBotEnabled: true,
    isNew: true,
    sparkline: [795, 797, 798, 799, 801, 800, 803, 804.5],
  },
  {
    id: "BTC-USDT",
    symbol: "BTC-USDT",
    displaySymbol: "BTC/USDT",
    base: "BTC",
    baseNameFa: "بیت‌کوین",
    quote: "USDT",
    category: "usdt",
    last: 50_380.5,
    buyPrice: 50_385.2,
    sellPrice: 50_376.8,
    change24h: 4.33,
    high24h: 50_940.0,
    low24h: 48_120.5,
    volume24h: 148_483_280,
    volumeUnit: "USDT",
    priceDecimals: 2,
    amountDecimals: 5,
    minAmount: 0.0001,
    makerFeePct: 0.08,
    takerFeePct: 0.15,
    spreadPct: 0.02,
    hasFutures: true,
    maxLeverageLong: 10,
    maxLeverageShort: 10,
    minCollateral: 5,
    maxCollateral: 25000,
    marketSource: "KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [48200, 48650, 48490, 49120, 49580, 49310, 50040, 50380],
  },
  {
    id: "ETH-USDT",
    symbol: "ETH-USDT",
    displaySymbol: "ETH/USDT",
    base: "ETH",
    baseNameFa: "اتریوم",
    quote: "USDT",
    category: "usdt",
    last: 1_598.4,
    buyPrice: 1_598.8,
    sellPrice: 1_598.0,
    change24h: 1.54,
    high24h: 1_624.0,
    low24h: 1_560.2,
    volume24h: 82_150_400,
    volumeUnit: "USDT",
    priceDecimals: 2,
    amountDecimals: 4,
    minAmount: 0.002,
    makerFeePct: 0.08,
    takerFeePct: 0.15,
    spreadPct: 0.05,
    hasFutures: true,
    maxLeverageLong: 10,
    maxLeverageShort: 5,
    minCollateral: 5,
    maxCollateral: 15000,
    marketSource: "KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [1570, 1575, 1568, 1581, 1588, 1584, 1592, 1598],
  },
  {
    id: "SOL-USDT",
    symbol: "SOL-USDT",
    displaySymbol: "SOL/USDT",
    base: "SOL",
    baseNameFa: "سولانا",
    quote: "USDT",
    category: "usdt",
    last: 62.18,
    buyPrice: 62.21,
    sellPrice: 62.15,
    change24h: 2.71,
    high24h: 63.4,
    low24h: 59.85,
    volume24h: 34_620_000,
    volumeUnit: "USDT",
    priceDecimals: 2,
    amountDecimals: 2,
    minAmount: 0.1,
    makerFeePct: 0.08,
    takerFeePct: 0.15,
    spreadPct: 0.09,
    hasFutures: true,
    maxLeverageLong: 5,
    maxLeverageShort: 5,
    minCollateral: 5,
    maxCollateral: 10000,
    marketSource: "KuCoin",
    domesticEnabled: false,
    makerBotEnabled: true,
    sparkline: [60.2, 60.8, 60.5, 61.1, 61.6, 61.4, 61.9, 62.18],
  },
  {
    id: "BNB-USDT",
    symbol: "BNB-USDT",
    displaySymbol: "BNB/USDT",
    base: "BNB",
    baseNameFa: "بایننس‌کوین",
    quote: "USDT",
    category: "usdt",
    last: 470.2,
    buyPrice: 470.5,
    sellPrice: 469.9,
    change24h: 1.81,
    high24h: 474.8,
    low24h: 460.1,
    volume24h: 18_420_000,
    volumeUnit: "USDT",
    priceDecimals: 2,
    amountDecimals: 3,
    minAmount: 0.01,
    makerFeePct: 0.08,
    takerFeePct: 0.15,
    spreadPct: 0.12,
    hasFutures: true,
    maxLeverageLong: 5,
    maxLeverageShort: 5,
    minCollateral: 5,
    maxCollateral: 10000,
    marketSource: "Binance",
    domesticEnabled: false,
    makerBotEnabled: false,
    sparkline: [461, 463, 465, 464, 467, 468, 469, 470.2],
  },
  {
    id: "XRP-USDT",
    symbol: "XRP-USDT",
    displaySymbol: "XRP/USDT",
    base: "XRP",
    baseNameFa: "ریپل",
    quote: "USDT",
    category: "usdt",
    last: 0.8195,
    buyPrice: 0.8202,
    sellPrice: 0.8188,
    change24h: 3.94,
    high24h: 0.831,
    low24h: 0.785,
    volume24h: 29_100_000,
    volumeUnit: "USDT",
    priceDecimals: 4,
    amountDecimals: 1,
    minAmount: 10,
    makerFeePct: 0.1,
    takerFeePct: 0.16,
    spreadPct: 0.17,
    hasFutures: false,
    marketSource: "KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [0.789, 0.795, 0.791, 0.802, 0.809, 0.806, 0.815, 0.8195],
  },
  {
    id: "DOGE-USDT",
    symbol: "DOGE-USDT",
    displaySymbol: "DOGE/USDT",
    base: "DOGE",
    baseNameFa: "دوج‌کوین",
    quote: "USDT",
    category: "usdt",
    last: 0.0508,
    buyPrice: 0.0509,
    sellPrice: 0.0507,
    change24h: -0.64,
    high24h: 0.0521,
    low24h: 0.0501,
    volume24h: 12_800_000,
    volumeUnit: "USDT",
    priceDecimals: 4,
    amountDecimals: 0,
    minAmount: 100,
    makerFeePct: 0.1,
    takerFeePct: 0.18,
    spreadPct: 0.39,
    hasFutures: false,
    marketSource: "KuCoin",
    domesticEnabled: true,
    makerBotEnabled: true,
    sparkline: [0.0512, 0.0514, 0.0511, 0.0515, 0.0509, 0.051, 0.0507, 0.0508],
  },
  {
    id: "XAUT-USDT",
    symbol: "XAUT-USDT",
    displaySymbol: "XAUT/USDT",
    base: "XAUT",
    baseNameFa: "تترگلد",
    quote: "USDT",
    category: "gold",
    last: 2_762.4,
    buyPrice: 2_764.0,
    sellPrice: 2_760.8,
    change24h: 0.88,
    high24h: 2_770.0,
    low24h: 2_738.0,
    volume24h: 19_450_000,
    volumeUnit: "USDT",
    priceDecimals: 2,
    amountDecimals: 4,
    minAmount: 0.002,
    makerFeePct: 0.05,
    takerFeePct: 0.1,
    spreadPct: 0.11,
    hasFutures: false,
    marketSource: "Binance",
    domesticEnabled: true,
    makerBotEnabled: true,
    isNew: true,
    sparkline: [2740, 2744, 2748, 2746, 2753, 2756, 2759, 2762.4],
  },
];

export const INITIAL_WALLETS: UserWallet[] = [
  {
    coin: "TMN",
    nameFa: "تومان",
    isFiat: true,
    tmnRate: 1,
    usdtRate: 1 / USDT_TMN_RATE,
    change24h: 0,
    buckets: {
      spot: 485_000_000,
      spotBlocked: 25_000_000,
      futures: 0,
      futuresBlocked: 0,
      earn: 180_000_000,
      earnApy: 26.5,
    },
    networks: [
      {
        code: "SHAPARAK",
        label: "درگاه بانکی وندار",
        driver: "vandar",
        address: "IPG-VANDAR-DIRECT",
        minDeposit: 100_000,
        minWithdraw: 500_000,
        withdrawFee: 10_000,
        eta: "آنی (واریز) / سیکل پایا (برداشت)",
        depositEnabled: true,
        withdrawEnabled: true,
      },
      {
        code: "SATNA-PAYA",
        label: "واریز شناسه‌دار جیبیت",
        driver: "manual",
        address: "IR020170000000321456789012",
        memo: "98421077315",
        minDeposit: 1_000_000,
        minWithdraw: 500_000,
        withdrawFee: 10_000,
        eta: "۱۰ تا ۳۰ دقیقه در ساعات اداری",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "USDT",
    nameFa: "تتر",
    tmnRate: USDT_TMN_RATE,
    usdtRate: 1,
    change24h: 0.42,
    buckets: {
      spot: 8_420.5,
      spotBlocked: 450,
      futures: 2_250,
      futuresBlocked: 350,
      earn: 3_500,
      earnApy: 8.4,
    },
    networks: [
      {
        code: "TRC20",
        label: "Tron (TRC20)",
        driver: "bitycle",
        address: "TQrGbgkaFowLT7Hgiru7MRvLLm4wAbis3g",
        minDeposit: 10,
        minWithdraw: 2,
        withdrawFee: 1,
        eta: "۲ تا ۵ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
      {
        code: "BSC",
        label: "BNB Smart Chain (BEP20)",
        driver: "bitycle",
        address: "0x992Fdcc35bC10D9b9D70c0734FDE992b7Ae619a4",
        minDeposit: 10,
        minWithdraw: 2,
        withdrawFee: 0.6,
        eta: "۳ تا ۷ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
      {
        code: "ERC20",
        label: "Ethereum (ERC20)",
        driver: "bitycle",
        address: "0x992Fdcc35bC10D9b9D70c0734FDE992b7Ae619a4",
        minDeposit: 20,
        minWithdraw: 15,
        withdrawFee: 4.5,
        eta: "۱۰ تا ۲۰ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
      {
        code: "TON",
        label: "TON Network",
        driver: "fullNode",
        address: "EQBVpwM9NpMEqebIeaxXbkm3sAlAqpyfvLwO8T9UnHpg_y8A",
        memo: "4821903",
        minDeposit: 5,
        minWithdraw: 2,
        withdrawFee: 0.3,
        eta: "۱ تا ۳ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "BTC",
    nameFa: "بیت‌کوین",
    tmnRate: 14_672_000_000,
    usdtRate: 50_380.5,
    change24h: 4.18,
    buckets: {
      spot: 0.145,
      spotBlocked: 0.015,
      futures: 0,
      futuresBlocked: 0,
      earn: 0.05,
      earnApy: 2.1,
    },
    networks: [
      {
        code: "BTC",
        label: "Bitcoin (Native SegWit)",
        driver: "fullNode",
        address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
        minDeposit: 0.0002,
        minWithdraw: 0.0005,
        withdrawFee: 0.00018,
        eta: "۲۰ تا ۴۰ دقیقه (۲ تایید)",
        depositEnabled: true,
        withdrawEnabled: true,
      },
      {
        code: "BSC",
        label: "BEP20 Wrapped",
        driver: "bitycle",
        address: "0x9c4a404f27318B2074e6f302192cdD36b0aBA1EE",
        minDeposit: 0.0002,
        minWithdraw: 0.0003,
        withdrawFee: 0.00005,
        eta: "۳ تا ۶ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "ETH",
    nameFa: "اتریوم",
    tmnRate: 465_800_000,
    usdtRate: 1_598.4,
    change24h: 1.64,
    buckets: {
      spot: 1.25,
      spotBlocked: 0,
      futures: 0,
      futuresBlocked: 0,
      earn: 0.8,
      earnApy: 3.8,
    },
    networks: [
      {
        code: "ERC20",
        label: "Ethereum Mainnet",
        driver: "bitycle",
        address: "0x17102532b63181dcc9455ba5f34df05e40b3509e",
        minDeposit: 0.01,
        minWithdraw: 0.01,
        withdrawFee: 0.002,
        eta: "۵ تا ۱۵ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "PAXG",
    nameFa: "طلای دیجیتال",
    isGold: true,
    tmnRate: 804_500_000,
    usdtRate: 2_762.4,
    change24h: 1.12,
    buckets: {
      spot: 0.42,
      spotBlocked: 0,
      futures: 0,
      futuresBlocked: 0,
      earn: 0.35,
      earnApy: 4.5,
    },
    networks: [
      {
        code: "ERC20",
        label: "Ethereum (PAXG)",
        driver: "bitycle",
        address: "0x17102532b63181dcc9455ba5f34df05e40b3509e",
        minDeposit: 0.01,
        minWithdraw: 0.02,
        withdrawFee: 0.004,
        eta: "۱۰ تا ۲۰ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "SOL",
    nameFa: "سولانا",
    tmnRate: 18_109_000,
    usdtRate: 62.18,
    change24h: 2.71,
    buckets: {
      spot: 18.4,
      spotBlocked: 0,
      futures: 0,
      futuresBlocked: 0,
      earn: 10,
      earnApy: 6.2,
    },
    networks: [
      {
        code: "SOL",
        label: "Solana Mainnet",
        driver: "fullNode",
        address: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
        minDeposit: 0.1,
        minWithdraw: 0.1,
        withdrawFee: 0.01,
        eta: "زیر ۱ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
  {
    coin: "DOGE",
    nameFa: "دوج‌کوین (خُرد)",
    tmnRate: 14_795,
    usdtRate: 0.0508,
    change24h: -0.64,
    buckets: {
      spot: 12.5,
      spotBlocked: 0,
      futures: 0,
      futuresBlocked: 0,
      earn: 0,
      earnApy: 0,
    },
    networks: [
      {
        code: "DOGE",
        label: "Dogecoin Network",
        driver: "fullNode",
        address: "D8vFz4p1L37jdg9xYQ9T6M3sPq2K9v1aBc",
        minDeposit: 20,
        minWithdraw: 50,
        withdrawFee: 4,
        eta: "۱۰ دقیقه",
        depositEnabled: true,
        withdrawEnabled: true,
      },
    ],
  },
];

export const PORTFOLIO_HISTORY = [
  { date: "۱ آذر", tmn: 3_180_000_000, usdt: 11_120, pnl: 0 },
  { date: "۵ آذر", tmn: 3_420_000_000, usdt: 11_860, pnl: 6.6 },
  { date: "۹ آذر", tmn: 3_390_000_000, usdt: 11_740, pnl: 5.5 },
  { date: "۱۳ آذر", tmn: 3_760_000_000, usdt: 12_910, pnl: 16.1 },
  { date: "۱۷ آذر", tmn: 4_020_000_000, usdt: 13_780, pnl: 23.9 },
  { date: "۲۱ آذر", tmn: 3_960_000_000, usdt: 13_590, pnl: 22.2 },
  { date: "۲۵ آذر", tmn: 4_390_000_000, usdt: 15_080, pnl: 35.6 },
  { date: "۳۰ آذر", tmn: 4_810_000_000, usdt: 16_515, pnl: 48.5 },
  { date: "۴ دی", tmn: 5_290_000_000, usdt: 18_165, pnl: 63.3 },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: "ORD-94012",
    pair: "BTC/USDT",
    market: "spot",
    type: "limit",
    side: "buy",
    price: 49_450,
    amount: 0.015,
    filled: 0,
    total: 741.75,
    fee: 0.59,
    feeRole: "Maker",
    status: "open",
    createdAt: "1405/10/04 12:18",
  },
  {
    id: "ORD-94008",
    pair: "PAXG/TMN",
    market: "spot",
    type: "limit",
    side: "buy",
    price: 792_000_000,
    amount: 0.03,
    filled: 0,
    total: 23_760_000,
    fee: 11_880,
    feeRole: "Maker",
    status: "open",
    createdAt: "1405/10/04 10:42",
  },
  {
    id: "FUT-33021",
    pair: "BTC/USDT",
    market: "futures",
    type: "market",
    side: "long",
    price: 48_920,
    amount: 0.021,
    filled: 0.021,
    total: 1_027.32,
    fee: 0.92,
    feeRole: "Taker",
    status: "open",
    leverage: 3,
    collateral: 350,
    liqPrice: 34_810,
    tp: 53_500,
    sl: 46_800,
    pnl: 30.66,
    createdAt: "1405/10/03 21:05",
  },
  {
    id: "ORD-93910",
    pair: "ETH/USDT",
    market: "spot",
    type: "market",
    side: "sell",
    price: 1_585.2,
    amount: 0.5,
    filled: 0.5,
    total: 792.6,
    fee: 1.19,
    feeRole: "Taker",
    status: "filled",
    createdAt: "1405/10/02 18:31",
  },
];

export const INITIAL_TRANSACTIONS: TxRecord[] = [
  {
    id: "TX-88401",
    userId: "USR-1001",
    userName: "علی فیروزی",
    coin: "USDT",
    network: "TRC20",
    direction: "deposit",
    method: "Bitycle API",
    amount: 2_500,
    fee: 0,
    net: 2_500,
    destination: "TQrGbgkaFowLT7Hgiru7MRvLLm4wAbis3g",
    txRef: "7a8f29e01c...4f91b2",
    status: "completed",
    createdAt: "1405/10/04 11:20",
  },
  {
    id: "TX-88394",
    userId: "USR-1002",
    userName: "مهسا رضایی",
    coin: "TMN",
    network: "SATNA-PAYA",
    direction: "deposit",
    method: "واریز شناسه‌دار جیبیت",
    amount: 420_000_000,
    fee: 42_000,
    net: 419_958_000,
    destination: "IR020170000000321456789012",
    txRef: "JBT-98421077315",
    status: "completed",
    createdAt: "1405/10/04 09:55",
  },
  {
    id: "TX-88388",
    userId: "USR-1003",
    userName: "پارسا کریمی",
    coin: "USDT",
    network: "BSC",
    direction: "withdraw",
    method: "Hot Wallet → Maker-Checker",
    amount: 14_800,
    fee: 0.6,
    net: 14_799.4,
    destination: "0x4e7b8c9d112233445566778899aabbccddeeff12",
    txRef: "PENDING-SIGN",
    status: "maker_checker",
    createdAt: "1405/10/04 08:40",
  },
  {
    id: "TX-88371",
    userId: "USR-1001",
    userName: "علی فیروزی",
    coin: "TMN",
    network: "SHAPARAK",
    direction: "deposit",
    method: "درگاه وندار",
    amount: 25_000_000,
    fee: 0,
    net: 25_000_000,
    destination: "6219-86**-****-4412",
    txRef: "VND-49012833",
    status: "completed",
    createdAt: "1405/10/03 16:14",
  },
  {
    id: "TX-88360",
    userId: "USR-1004",
    userName: "سارا نوری",
    coin: "BTC",
    network: "BTC",
    direction: "withdraw",
    method: "Hot Wallet",
    amount: 0.08,
    fee: 0.00018,
    net: 0.07982,
    destination: "bc1q9f8e7d6c5b4a3210fedcba9876543210abcd",
    txRef: "PENDING-REVIEW",
    status: "pending",
    createdAt: "1405/10/03 14:02",
  },
];

export const INITIAL_BANK_CARDS: BankCard[] = [
  {
    id: "CARD-1",
    bankName: "بانک سامان",
    cardNumber: "6219-8610-4421-4412",
    iban: "IR820560081180001234567801",
    status: "verified",
    verifiedBy: "جیبیت FourFactor",
    createdAt: "1405/08/12",
  },
  {
    id: "CARD-2",
    bankName: "بانک ملت",
    cardNumber: "6104-3379-8812-9034",
    iban: "IR140120000000009876543210",
    status: "verified",
    verifiedBy: "جیبیت Card-to-IBAN",
    createdAt: "1405/09/03",
  },
];

export const INITIAL_API_KEYS: ApiKeyItem[] = [
  {
    id: "KEY-01",
    label: "ربات تحلیل و رصد پرتفوی",
    keyPreview: "arka_live_8f91...d4c2",
    scopes: ["read"],
    ipWhitelist: ["185.142.88.14", "185.142.88.15"],
    lastUsed: "۲ دقیقه پیش",
    active: true,
  },
  {
    id: "KEY-02",
    label: "استراتژی گرید اسپات",
    keyPreview: "arka_live_22a7...9e0b",
    scopes: ["read", "trade"],
    ipWhitelist: ["91.98.44.102"],
    lastUsed: "۱۸ دقیقه پیش",
    active: true,
  },
];

export const INITIAL_AI_INSIGHTS: AiInsightItem[] = [
  {
    id: "AI-BTC",
    asset: "BTC",
    pair: "BTC/TMN",
    nameFa: "بیت‌کوین",
    bias: "bullish",
    confidence: 74,
    headline: "تثبیت بالای مقاومت ۵۰ هزار دلار با مومنتوم متعادل",
    summary:
      "بررسی هم‌زمان ساختار تکنیکال، ورودی نقدینگی تتر و نرخ دلار داخلی نشان می‌دهد سناریوی صعودی پلکانی در اولویت است؛ مشروط به حفظ ناحیه حمایتی ۴۹,۲۰۰ دلار.",
    technical: "RSI در تایم‌فریم ۴ ساعته روی ۶۱ قرار دارد و واگرایی منفی مشاهده نمی‌شود. میانگین متحرک ۵۰ دوره‌ای به‌عنوان حمایت پویا عمل کرده است.",
    macroFx: "اسپرد بازار تتر داخلی نسبت به میانگین هفتگی ۰.۲٪ فشرده شده و ریسک جهش هیجانی دلار فعلاً پایین ارزیابی می‌شود.",
    bubbleRisk: "حباب قیمتی بازار داخلی: +۰.۳۵٪ (محدوده طبیعی و بدون پرمیوم پرریسک).",
    support: ["49,200 USDT", "47,850 USDT"],
    resistance: ["51,400 USDT", "53,200 USDT"],
    riskScore: 42,
    updatedAt: "۴ دقیقه پیش",
  },
  {
    id: "AI-PAXG",
    asset: "PAXG",
    pair: "PAXG/TMN",
    nameFa: "طلای دیجیتال",
    bias: "bullish",
    confidence: 81,
    headline: "پوشش تورمی متوازن با حباب کمتر از سکه فیزیکی",
    summary:
      "طلای دیجیتال PAXG هم‌راستا با اونس جهانی در روند صعودی ملایم قرار دارد و به دلیل نبود حباب بالای بازار فیزیکی، گزینه مناسب‌تری برای تنوع‌بخشی کم‌نوسان است.",
    technical: "شکست کانال فشرده ۲,۷۴۵ دلار با حجم بالای خرید نهادی تایید شده است.",
    macroFx: "همبستگی دوگانه با اونس جهانی و تتر داخلی، نوسان ریالی آن را نسبت به آلت‌کوین‌ها متعادل نگه می‌دارد.",
    bubbleRisk: "حباب داخلی: +۰.۴۸٪ در برابر میانگین حباب بازار فیزیکی.",
    support: ["2,730 USDT", "2,695 USDT"],
    resistance: ["2,790 USDT", "2,840 USDT"],
    riskScore: 24,
    updatedAt: "۹ دقیقه پیش",
  },
  {
    id: "AI-ETH",
    asset: "ETH",
    pair: "ETH/USDT",
    nameFa: "اتریوم",
    bias: "neutral",
    confidence: 62,
    headline: "تجمع قیمتی در بازه ۱,۵۷۰ تا ۱,۶۳۰ دلار",
    summary:
      "نسبت ETH/BTC همچنان تحت فشار است. تا پیش از تثبیت کامل بالای ۱,۶۳۰ دلار، سناریوی رنج و نوسان‌گیری در کف و سقف محدوده محتمل‌تر است.",
    technical: "حجم معاملات اسپات کاهش یافته اما عمق خرید در سطح ۱,۵۶۰ دلار تقویت شده است.",
    macroFx: "نرخ تامین مالی (Funding) در حالت خنثی ۰.۰۱٪ قرار دارد و اهرم‌زدگی سنگینی دیده نمی‌شود.",
    bubbleRisk: "حباب داخلی: +۰.۱۸٪ (عادی).",
    support: ["1,560 USDT", "1,515 USDT"],
    resistance: ["1,630 USDT", "1,685 USDT"],
    riskScore: 51,
    updatedAt: "۱۱ دقیقه پیش",
  },
  {
    id: "AI-SOL",
    asset: "SOL",
    pair: "SOL/USDT",
    nameFa: "سولانا",
    bias: "bullish",
    confidence: 68,
    headline: "شتاب خرید بالاتر از میانگین بازار با نوسان بالا",
    summary:
      "افزایش تراکنش‌های شبکه و ورود جریان سرمایه به جفت‌های سولانا، مومنتوم صعودی ایجاد کرده ولی ریسک اصلاح سریع به دلیل بتای بالا بالاست.",
    technical: "حمایت کوتاه‌مدت ۶۰ دلار حفظ شده؛ هدف بعدی ناحیه عرضه ۶۵ دلار است.",
    macroFx: "حساسیت بالا به نوسان ناگهانی بیت‌کوین؛ استفاده از حد ضرر توصیه می‌شود.",
    bubbleRisk: "پرمیوم داخلی: +۰.۲۹٪.",
    support: ["60.00 USDT", "57.40 USDT"],
    resistance: ["64.80 USDT", "68.50 USDT"],
    riskScore: 67,
    updatedAt: "۱۵ دقیقه پیش",
  },
];

export const INITIAL_ALERTS: SmartAlert[] = [
  { id: "AL-1", asset: "BTC/USDT", condition: "عبور از مقاومت 51,400 USDT همراه با افزایش حجم", channel: "Telegram", active: true },
  { id: "AL-2", asset: "PAXG/TMN", condition: "رسیدن حباب داخلی به کمتر از +0.2%", channel: "SMS", active: true },
  { id: "AL-3", asset: "USDT/TMN", condition: "نوسان بیش از 1.5% در کمتر از ۳۰ دقیقه", channel: "Push", active: true },
];

export const INITIAL_TICKETS: TicketItem[] = [
  {
    id: "TKT-4821",
    userId: "USR-1001",
    userName: "علی فیروزی",
    subject: "افزایش سقف واریز شناسه‌دار جیبیت",
    department: "احراز هویت",
    status: "AdminAnswered",
    updatedAt: "1405/10/04 10:15",
    messages: [
      { sender: "user", author: "علی فیروزی", text: "سلام، مدارک احراز پیشرفته را ارسال کردم. چه زمانی سقف ۵ میلیاردی واریز شناسه‌دار فعال می‌شود؟", time: "1405/10/04 09:40" },
      { sender: "admin", author: "پشتیبانی آرکا", text: "سلام، تطبیق چهارعاملی جیبیت شما تایید شده و مدارک ویدیویی در صف نهایی کارشناس احراز هویت است. تا ۳۰ دقیقه آینده فعال می‌شود.", time: "1405/10/04 10:15" },
    ],
  },
  {
    id: "TKT-4819",
    userId: "USR-1003",
    userName: "پارسا کریمی",
    subject: "پیگیری برداشت ۱۴,۸۰۰ تتر روی شبکه BSC",
    department: "مالی و تسویه",
    status: "UserCreated",
    updatedAt: "1405/10/04 08:52",
    messages: [
      { sender: "user", author: "پارسا کریمی", text: "درخواست برداشت تتر من روی وضعیت در حال تایید دوامضایی مانده است. لطفا بررسی فرمایید.", time: "1405/10/04 08:52" },
    ],
  },
  {
    id: "TKT-4802",
    userId: "USR-1002",
    userName: "مهسا رضایی",
    subject: "راهنمای تنظیم IP Whitelist برای کلید API",
    department: "امنیت",
    status: "AdminClosed",
    updatedAt: "1405/10/02 16:05",
    messages: [
      { sender: "user", author: "مهسا رضایی", text: "آیا می‌توانم کلید API را فقط با دسترسی Read و Trade بدون برداشت بسازم؟", time: "1405/10/02 15:20" },
      { sender: "admin", author: "تیم امنیت آرکا", text: "بله، در بخش حساب و امنیت > کلیدهای API امکان محدودسازی Scope و ثبت IP ثابت وجود دارد.", time: "1405/10/02 16:05" },
    ],
  },
];

export const INITIAL_ADMIN_USERS: AdminUserItem[] = [
  {
    id: "USR-1001",
    name: "علی فیروزی",
    email: "ali.demo@arka.ir",
    mobile: "+989121001001",
    nationalId: "0018452391",
    kycLevel: "level1",
    kycProvider: "جیبیت FourFactor",
    suspicious: false,
    withdrawLockedUntil: null,
    status: "approved",
    equityTmn: 5_290_000_000,
    equityUsdt: 18_165,
    volume30dTmn: 28_400_000_000,
    commissionTier: 3,
    referralCode: "arka73",
    invitedCount: 14,
    registeredAt: "1404/05/18",
    lastLoginIp: "46.34.169.91",
    lastDevice: "macOS / Chrome 159",
    notes: ["تطبیق بانکی جیبیت تایید شد", "درخواست ارتقا به سطح ۲ ثبت نشده"],
  },
  {
    id: "USR-1002",
    name: "مهسا رضایی",
    email: "mahsa.r@arka.ir",
    mobile: "+989122004512",
    nationalId: "0023918472",
    kycLevel: "pending_level2",
    kycProvider: "جیبیت FourFactor + ویدیو",
    suspicious: false,
    withdrawLockedUntil: null,
    status: "approved",
    equityTmn: 1_940_000_000,
    equityUsdt: 6_660,
    volume30dTmn: 9_850_000_000,
    commissionTier: 2,
    referralCode: "mahsa9",
    invitedCount: 6,
    registeredAt: "1404/09/11",
    lastLoginIp: "5.190.48.144",
    lastDevice: "Windows 11 / Edge",
    notes: ["آپلود کارت ملی و ویدیو تعهدنامه کامل است — منتظر تایید ادمین"],
  },
  {
    id: "USR-1003",
    name: "پارسا کریمی",
    email: "parsa.k@arka.ir",
    mobile: "+989358887123",
    nationalId: "1284759120",
    kycLevel: "level2",
    kycProvider: "جیبیت FourFactor + تصویر",
    suspicious: true,
    withdrawLockedUntil: "1405/10/05 08:40",
    status: "approved",
    equityTmn: 4_480_000_000,
    equityUsdt: 15_382,
    volume30dTmn: 62_100_000_000,
    commissionTier: 4,
    referralCode: "parsak",
    invitedCount: 28,
    registeredAt: "1403/11/04",
    lastLoginIp: "91.98.132.87",
    lastDevice: "Android 14 / Chrome",
    notes: ["هشدار AML: برداشت کلان بلافاصله پس از واریز شناسه‌دار؛ ارجاع به صف Maker-Checker"],
  },
  {
    id: "USR-1004",
    name: "سارا نوری",
    email: "sara.n@arka.ir",
    mobile: "+989194420091",
    nationalId: "0049123884",
    kycLevel: "pending_level2",
    kycProvider: "جیبیت FourFactor + تصویر",
    suspicious: false,
    withdrawLockedUntil: null,
    status: "pending",
    equityTmn: 2_610_000_000,
    equityUsdt: 8_961,
    volume30dTmn: 3_420_000_000,
    commissionTier: 1,
    referralCode: "saran",
    invitedCount: 2,
    registeredAt: "1405/08/22",
    lastLoginIp: "2.145.71.56",
    lastDevice: "iOS 19 / Safari",
    notes: ["منتظر بررسی وضوح تصویر پشت کارت ملی"],
  },
];

export const INITIAL_BLOCKCHAIN_NODES: BlockchainNodeItem[] = [
  { chain: "TRC20", status: "active", driver: "bitycle", rpcEndpoint: "vault://bitycle/tron-rpc", processedBlock: 73_115_090, observedBlock: 73_115_091, lagBlocks: 1, gasGweiOrSun: "420 SUN", coinFeeLimit: "1 TRX", tokenFeeLimit: "14 TRX", stuckRanges: 0, lastHealth: "۱۰ ثانیه پیش" },
  { chain: "BSC", status: "active", driver: "bitycle", rpcEndpoint: "vault://bitycle/bsc-rpc", processedBlock: 45_821_104, observedBlock: 45_821_106, lagBlocks: 2, gasGweiOrSun: "1.2 Gwei", coinFeeLimit: "0.00003 BNB", tokenFeeLimit: "0.0001 BNB", stuckRanges: 0, lastHealth: "۸ ثانیه پیش" },
  { chain: "ERC20", status: "active", driver: "bitycle", rpcEndpoint: "vault://bitycle/eth-rpc", processedBlock: 21_489_901, observedBlock: 21_489_901, lagBlocks: 0, gasGweiOrSun: "11.4 Gwei", coinFeeLimit: "0.0003 ETH", tokenFeeLimit: "0.0014 ETH", stuckRanges: 0, lastHealth: "۵ ثانیه پیش" },
  { chain: "BTC", status: "active", driver: "fullNode", rpcEndpoint: "wg://node-eu-01:8332", processedBlock: 876_412, observedBlock: 876_412, lagBlocks: 0, gasGweiOrSun: "9 sat/vB", coinFeeLimit: "0.00018 BTC", tokenFeeLimit: "—", stuckRanges: 0, lastHealth: "۱۲ ثانیه پیش" },
  { chain: "TON", status: "active", driver: "fullNode", rpcEndpoint: "wg://node-eu-01:ton-api", processedBlock: 44_912_030, observedBlock: 44_912_032, lagBlocks: 2, gasGweiOrSun: "0.008 TON", coinFeeLimit: "0.02 TON", tokenFeeLimit: "0.05 TON", stuckRanges: 0, lastHealth: "۹ ثانیه پیش" },
  { chain: "LTC", status: "active", driver: "fullNode", rpcEndpoint: "wg://node-eu-02:9332", processedBlock: 2_811_445, observedBlock: 2_811_446, lagBlocks: 1, gasGweiOrSun: "1 sat/vB", coinFeeLimit: "0.0001 LTC", tokenFeeLimit: "—", stuckRanges: 0, lastHealth: "۱۴ ثانیه پیش" },
  { chain: "MATIC", status: "active", driver: "bitycle", rpcEndpoint: "vault://bitycle/pol-rpc", processedBlock: 65_104_220, observedBlock: 65_104_222, lagBlocks: 2, gasGweiOrSun: "32 Gwei", coinFeeLimit: "0.002 POL", tokenFeeLimit: "0.01 POL", stuckRanges: 0, lastHealth: "۷ ثانیه پیش" },
  { chain: "DOGE", status: "degraded", driver: "fullNode", rpcEndpoint: "wg://node-eu-02:22555", processedBlock: 5_519_204, observedBlock: 5_519_231, lagBlocks: 27, gasGweiOrSun: "0.01 DOGE", coinFeeLimit: "1 DOGE", tokenFeeLimit: "—", stuckRanges: 1, lastHealth: "۴۸ ثانیه پیش", lastError: "RPC latency spike (410ms) on peer node" },
  { chain: "XRP", status: "active", driver: "fullNode", rpcEndpoint: "wg://node-eu-01:5005", processedBlock: 92_881_040, observedBlock: 92_881_040, lagBlocks: 0, gasGweiOrSun: "12 drops", coinFeeLimit: "0.0002 XRP", tokenFeeLimit: "—", stuckRanges: 0, lastHealth: "۶ ثانیه پیش" },
  { chain: "ETC", status: "paused", driver: "fullNode", rpcEndpoint: "wg://node-eu-02:8546", processedBlock: 21_205_900, observedBlock: 21_206_410, lagBlocks: 510, gasGweiOrSun: "—", coinFeeLimit: "0.0001 ETC", tokenFeeLimit: "—", stuckRanges: 2, lastHealth: "متوقف (تعمیر)", lastError: "Maintenance mode enabled by Ops" },
  { chain: "BCH", status: "active", driver: "fullNode", rpcEndpoint: "wg://node-eu-02:8335", processedBlock: 878_210, observedBlock: 878_210, lagBlocks: 0, gasGweiOrSun: "1 sat/vB", coinFeeLimit: "0.0001 BCH", tokenFeeLimit: "—", stuckRanges: 0, lastHealth: "۱۵ ثانیه پیش" },
];

export const INITIAL_VAULT_BUCKETS: VaultBucketItem[] = [
  {
    coin: "USDT",
    nameFa: "تتر",
    userLiabilities: 1_240_500,
    depositWatchOnly: 18_420,
    hotWallet: 88_000,
    warmWallet: 145_000,
    coldMultisig: 1_042_000,
    hotCapPct: 8,
    multisigScheme: "TRON 2-of-3 / Safe 3-of-5",
    coldAddress: "TVaultColdARKA89xQ2mK7rP5nL3wJ1cB4",
    proofRatioPct: 104.27,
  },
  {
    coin: "BTC",
    nameFa: "بیت‌کوین",
    userLiabilities: 42.18,
    depositWatchOnly: 0.42,
    hotWallet: 2.85,
    warmWallet: 5.1,
    coldMultisig: 35.6,
    hotCapPct: 7,
    multisigScheme: "P2WSH PSBT 3-of-5 (Air-Gapped)",
    coldAddress: "bc1qarkacoldmultisig9x8v7c6b5n4m3k2j1",
    proofRatioPct: 104.24,
  },
  {
    coin: "ETH",
    nameFa: "اتریوم",
    userLiabilities: 618.4,
    depositWatchOnly: 6.2,
    hotWallet: 39.5,
    warmWallet: 78.0,
    coldMultisig: 518.5,
    hotCapPct: 7,
    multisigScheme: "Safe Multisig 3-of-5",
    coldAddress: "0xA8C01dF4000000000000000000000000A8CA0001",
    proofRatioPct: 103.85,
  },
  {
    coin: "PAXG",
    nameFa: "طلای دیجیتال",
    userLiabilities: 184.6,
    depositWatchOnly: 1.4,
    hotWallet: 9.2,
    warmWallet: 18.0,
    coldMultisig: 164.0,
    hotCapPct: 5,
    multisigScheme: "Safe Multisig 3-of-5",
    coldAddress: "0xA8C01dF4000000000000000000000000A8CA0002",
    proofRatioPct: 104.33,
  },
];

export const INITIAL_MAKER_CHECKER: MakerCheckerItem[] = [
  {
    id: "MC-401",
    type: "withdrawal",
    title: "برداشت کلان تتر (BSC)",
    target: "پارسا کریمی (USR-1003)",
    amountLabel: "14,800 USDT",
    makerAdmin: "رضا صادقی (کارشناس مالی)",
    reason: "درخواست برداشت کاربر بالای سقف خودکار ۱۰,۰۰۰ تتر",
    riskLevel: "critical",
    status: "pending",
    createdAt: "1405/10/04 08:42",
  },
  {
    id: "MC-402",
    type: "cold_sweep",
    title: "Sweep مازاد آدرس‌های Watch-Only به سرد",
    target: "USDT (TRC20) → TVaultColdARKA...",
    amountLabel: "18,420 USDT",
    makerAdmin: "سرویس خودکار خزانه",
    reason: "تجمیع نقدینگی واریزهای ۲۴ ساعت گذشته جهت حفظ سقف ۷٪ گرم",
    riskLevel: "medium",
    status: "pending",
    createdAt: "1405/10/04 09:10",
  },
  {
    id: "MC-403",
    type: "manual_charge",
    title: "اصلاحیه مغایرت واریز شناسه‌دار",
    target: "مهسا رضایی (USR-1002)",
    amountLabel: "+12,500,000 TMN",
    makerAdmin: "نگین شریفی (پشتیبانی مالی)",
    reason: "پیوست رسید بانک ملت — تطابق کامل شناسه واریز",
    riskLevel: "high",
    status: "pending",
    createdAt: "1405/10/04 10:02",
  },
];

export const ADMIN_VOLUME_SERIES = [
  { day: "۱۸ آذر", volumeB: 142, feeM: 215, traders: 1240 },
  { day: "۲۱ آذر", volumeB: 186, feeM: 280, traders: 1480 },
  { day: "۲۴ آذر", volumeB: 164, feeM: 249, traders: 1390 },
  { day: "۲۷ آذر", volumeB: 238, feeM: 362, traders: 1790 },
  { day: "۳۰ آذر", volumeB: 294, feeM: 448, traders: 2120 },
  { day: "۴ دی", volumeB: 326, feeM: 495, traders: 2380 },
];

export function generateCandles(basePrice: number, count = 42) {
  let price = basePrice * 0.94;
  return Array.from({ length: count }, (_, i) => {
    const wave = Math.sin(i * 0.45) * 0.008 + ((i * 37) % 11 - 5) * 0.0022;
    const open = price;
    const close = Math.max(basePrice * 0.85, open * (1 + wave));
    const spread = Math.abs(close - open) + basePrice * 0.004;
    const high = Math.max(open, close) + spread * (0.35 + ((i * 13) % 5) * 0.12);
    const low = Math.min(open, close) - spread * (0.35 + ((i * 17) % 5) * 0.11);
    const volume = 20 + ((i * 29) % 80) + Math.abs(close - open) / (basePrice * 0.0005);
    price = close;
    return {
      idx: i,
      label: `${String((i + 6) % 24).padStart(2, "0")}:00`,
      open,
      high,
      low,
      close,
      volume,
    };
  });
}

export function generateOrderBook(midPrice: number, spreadPct: number, decimals: number) {
  const halfSpread = (midPrice * Math.max(spreadPct, 0.04)) / 200;
  const asks = Array.from({ length: 10 }, (_, i) => {
    const step = halfSpread * (1 + i * 0.95);
    const price = Number((midPrice + step).toFixed(decimals));
    const amount = Number((0.08 + ((i * 17 + 7) % 23) * 0.042).toFixed(4));
    return { price, amount, total: 0 };
  }).reverse();

  let askCum = 0;
  for (let i = asks.length - 1; i >= 0; i--) {
    askCum += asks[i].amount;
    asks[i].total = Number(askCum.toFixed(4));
  }

  let bidCum = 0;
  const bids = Array.from({ length: 10 }, (_, i) => {
    const step = halfSpread * (1 + i * 0.95);
    const price = Number((midPrice - step).toFixed(decimals));
    const amount = Number((0.09 + ((i * 19 + 5) % 21) * 0.045).toFixed(4));
    bidCum += amount;
    return { price, amount, total: Number(bidCum.toFixed(4)) };
  });

  const maxTotal = Math.max(askCum, bidCum, 0.1);
  return { asks, bids, maxTotal };
}

export const RBAC_PAGE_GROUPS = [
  { group: "GENERAL", items: ["مدیریت کاربران", "مدیریت ادمین‌ها", "نقش‌ها و دسترسی", "احراز هویت", "تنظیمات", "پیام‌ها", "تیکت‌ها"] },
  { group: "FINANCIAL", items: ["داشبورد حسابداری", "موجودی کوین‌ها", "دفترکل کمیسیون", "تراکنش‌ها و سفارشات", "صف Maker-Checker", "حساب‌های بانکی", "ریفرال", "خروجی و بکاپ"] },
  { group: "CUSTODY & SECURITY", items: ["مانیتورینگ بلاکچین", "کنسول خزانه سرد و Sweep", "کنسول امنیت و Circuit Breaker", "لاگ ضدتقلب آیپی"] },
];

export const RBAC_API_GROUPS = [
  { group: "USER & KYC", items: ["traders:read", "traders:update", "kyc:approve", "kyc:reject", "user:withdraw-lock", "user:impersonate-audited"] },
  { group: "FINANCE", items: ["ledger:read", "withdraw:maker", "withdraw:checker", "manual-deposit:approve", "orders:cancel", "futures:close"] },
  { group: "CUSTODY", items: ["nodes:read", "nodes:rpc-update", "sweep:create-allowlisted", "circuit-breaker:toggle", "por:reconcile"] },
  { group: "SETTINGS", items: ["settings:read-masked", "settings:update-checker", "symbols:manage", "pairs:manage", "market-maker:tune"] },
];

export const FEE_TIERS = [
  { tier: "سطح ۱ (پایه)", volume: "تا ۵ میلیارد تومان", maker: "0.10%", taker: "0.18%", withdrawNote: "کارمزد استاندارد شبکه" },
  { tier: "سطح ۲ (نقره‌ای)", volume: "۵ تا ۲۵ میلیارد تومان", maker: "0.08%", taker: "0.15%", withdrawNote: "اولویت تسویه پایا" },
  { tier: "سطح ۳ (طلایی)", volume: "۲۵ تا ۱۰۰ میلیارد تومان", maker: "0.05%", taker: "0.10%", withdrawNote: "۱۰٪ تخفیف برداشت" },
  { tier: "سطح ۴ (نهادی / VIP)", volume: "بالای ۱۰۰ میلیارد تومان", maker: "0.02%", taker: "0.06%", withdrawNote: "API اختصاصی و کارشناس" },
];
