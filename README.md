# The Transactix Unified Ledger — demo

A vision-alignment demo of a crypto wallet for money + real-world assets. Everything is
**simulated off-chain** — the goal is to convincingly evoke a blockchain experience, not to be real.

**Live:** https://rwa-wallet-demo.vercel.app (access code required)

## What it shows

- **Access lock** → **onboarding** (self-custody wallet → basic KYC → multi-guardian social recovery)
- **Orbital home** — a warm-organic "Saturn-ring" interface with a central digital-identity (DiD)
  button + net worth, and asset classes orbiting as moons
- **Identity as the access key** — editing ID/compliance components gates which assets the wallet
  can hold (e.g. KYC off → real estate locks)
- **Six asset classes** — residential real estate, equities, money products (CADX + MMF), farmland
  & commodities (gold, nickel), digital identity data, and a "more soon" placeholder
- **Per-holding Buy/Sell** with live accounting, a **CADX on/off-ramp** (Interac/EFT/wire), and MMF
  buy/sell
- **Intent-based trading** — state an intent and a competitive market of solvers bids for best
  execution (scripted simulation)
- **Tokenization benefit notes**, allocation breakdown, light/dark themes

Everything is denominated in **CADX**, a hypothetical CAD-pegged stablecoin.

## Stack

React + Vite + TypeScript + Tailwind v4 + Framer Motion + Zustand. Front-end only; state persists in
`localStorage`.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
```

## Spec

The full product specification (built top-down across six layers) lives in [`SPEC.md`](./SPEC.md).

---

_This is a conceptual demo. Not a financial product; no real assets, accounts, or transactions are
involved._
