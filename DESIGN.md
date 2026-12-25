---
name: ARKA — Swiss Obsidian & Titanium Exchange Design System
colors:
  background: '#0A0B0E'
  canvas: '#0A0B0E'
  surface: '#111318'
  surface-bright: '#1C2029'
  surface-dim: '#07080A'
  surface-container-lowest: '#0D0F14'
  surface-container-low: '#111318'
  surface-container: '#14171E'
  surface-container-high: '#181B22'
  surface-container-highest: '#1F242D'
  surface-variant: '#181B22'
  on-background: '#F4F5F7'
  on-surface: '#F4F5F7'
  on-surface-variant: '#8E95A5'
  inverse-surface: '#F4F5F7'
  inverse-on-surface: '#0A0B0E'
  outline: '#2E3442'
  outline-variant: '#222630'
  border-hairline: '#222630'
  border-subtle: '#1A1E26'
  surface-tint: '#00B87C'
  primary: '#F4F5F7'
  on-primary: '#0A0B0E'
  primary-container: '#00B87C'
  on-primary-container: '#04120D'
  primary-hover: '#FFFFFF'
  secondary: '#00C896'
  on-secondary: '#04120D'
  secondary-container: 'rgba(0, 184, 124, 0.14)'
  on-secondary-container: '#52E5B7'
  tertiary: '#D4A853'
  on-tertiary: '#0A0B0E'
  tertiary-container: 'rgba(212, 168, 83, 0.14)'
  on-tertiary-container: '#EBC87E'
  buy-green: '#00B87C'
  buy-tint: 'rgba(0, 184, 124, 0.12)'
  sell-red: '#F04452'
  sell-tint: 'rgba(240, 68, 82, 0.12)'
  warning-amber: '#D4A853'
  info-slate: '#8E95A5'
  error: '#F04452'
  on-error: '#FFFFFF'
  error-container: 'rgba(240, 68, 82, 0.14)'
  on-error-container: '#FCA5AE'
  text-main: '#F4F5F7'
  text-body: '#C5CAD6'
  text-subtle: '#8E95A5'
  text-dim: '#5A6171'
typography:
  display-hero:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 54px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 36px
  headline-md:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 22px
  body-md:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  caption:
    fontFamily: Vazirmatn, sans-serif
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
  numeric-data:
    fontFamily: JetBrains Mono, Vazirmatn, monospace
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.5rem
  lg: 0.75rem
  xl: 1rem
  full: 9999px
spacing:
  gutter: 0.75rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

# Design System: ARKA (آرکا) — Swiss Obsidian & Titanium

Inspired by **Kraken Pro**, **Linear**, and **Stripe**, ARKA replaces noisy multi-color crypto templates with restrained, surgical institutional precision.

## 1. Visual Theme & Restraint Rules

- **Atmosphere**: Swiss Obsidian & Titanium — ultra-clean graphite canvas (`#0A0B0E`), crisp flat card surfaces (`#111318`), recessed inputs (`#181B22`), and `1px` structural hairlines (`#222630`). No heavy drop shadows, no neon glows, no rainbow gradient banners.
- **Strict Color Discipline**:
  - Primary UI action buttons use monochrome high contrast (`#F4F5F7` fill with `#0A0B0E` text) or disciplined emerald-titanium (`#00B87C` / `#00C896`) strictly for key conversion CTAs.
  - Trading semantics only: Buy/Positive `#00B87C`, Sell/Negative `#F04452`.
  - Champagne Gold `#D4A853` is reserved exclusively for **Digital Gold (`PAXG` / `XAUT`)**, **Cold Vault / Proof-of-Reserves** badges, and **VIP tiers**.
- **Direction & Numerals (Zero-Bug Policy)**:
  - Native RTL Persian (`dir="rtl" lang="fa"`) with `Vazirmatn` UI font.
  - All financial figures use `tabular-nums` with strict per-asset tick precision (TMN = 0 decimals, USDT = 2 decimals).
  - All blockchain wallet addresses, transaction hashes, network codes (`TRC20`, `ERC20`, `BSC`, `TON`, `BTC`), and API keys MUST render with `dir="ltr"`, Latin numerals, and `JetBrains Mono`.

## 2. Layout Architecture

- **Pro Trading Terminal**: Viewport-locked `100vh` desktop workspace keeping market bar, chart, orderbook (with bid/ask depth bars and `قیمت | مقدار | مجموع` headers), recent trades, and order placement buttons visible above the fold.
- **User & Admin Shells**: Fixed right-side RTL navigation rail (collapsible), ultra-clean 56px top utility bar with `Cmd+K` search, privacy eye toggle, currency toggle (`TMN`/`USDT`), theme switcher, and one-click Emergency Withdraw Lock.
- **Mobile (`390px`)**: Compact bottom tab bar (`خانه | معاملات | دارایی | تحلیل | حساب`) with zero duplicate wallet routes.
