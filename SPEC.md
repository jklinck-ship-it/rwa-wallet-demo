# RWA Wallet — Demo Specification

> A vision-alignment demo of a crypto wallet for money + real-world assets.
> Everything is simulated off-chain; the goal is to convincingly evoke a blockchain experience.

**Status:** drafting · **Last updated:** 2026-06-11

---

## Locked decisions

- **Purpose:** Vision alignment — completeness of the concept matters more than pixel polish.
- **Working method:** Layered top-down spec, interviewed section by section.
- **Asset classes in scope (6):**
  1. Residential real estate
  2. Agricultural land + commodities
  3. Money products (stablecoins, debt securities)
  4. Equities
  5. Digital identity data
  6. TBD placeholder — signals "more asset types coming"

---

## Layer 0 — Vision & demo narrative
_(LOCKED)_

**Thesis:** Your phone is your access to a Canadian commercial *unified ledger* —
tokenized money, real-world assets, and identity all on one shared rail.

**Protagonist:** A representative upper-middle-class Canadian (single sample persona —
name/details TBD). Holdings span the six asset classes.

**The core (the "wow"):** A **digital identity at the centre that can be edited**, and
editing it changes what the wallet can access. Identity is not a profile screen — it is the
access-control primitive that gates assets and actions.

**ID → asset gating (dependency graph):** ID/compliance components unlock asset classes.
- Example: **KYC off → cannot own real estate tokens**, but **can still hold stablecoins**.
- The graph enforces integrity: **you cannot turn off KYC while you still hold real estate** —
  the system blocks edits that would orphan existing holdings.

**Second core interaction — intent-based transactions (hybrid model):** Each asset dashboard
has **both** its own explicit controls (buy/sell/swap buttons) **and** an embedded
**natural-language intent option**. The user can state an intent in plain language; the system
routes it **UniswapX-style for best execution**. Intent is contextual to each dashboard, not a
single global chat.

**Walkthrough arc (happy path):**
1. Create a **self-custody** wallet.
2. Appoint **guardians for social recovery** — a family member + a firm.
3. Simulate **populating assets** across the six classes.
4. **See all assets in one place** (unified portfolio view).
5. (Core moment) **Edit the digital ID** and watch wallet access change.

**Signature interface — the "Saturn ring" home screen:**
- **Centre:** a **circular DiD button** (the digital identity) — tapping it opens add/remove of
  ID & compliance components. The centre also shows the **total asset value (NAV)**, a live
  market-estimate sum of all tokenized holdings.
- **Orbit:** the **5 other asset classes** appear as clean icons **slowly orbiting** the centre,
  Saturn-ring style. The orbit is **scrollable and clickable** — tapping an asset icon expands its
  dashboard.
- **Net effect:** ID + NAV at the gravitational centre; assets as moons around it.
- **Unit of account:** everything is denominated in **CADX stablecoin** — including gas/fees.

**Design north star:** Very simple and clean — and visually *unlike* traditional fintech apps.
Restraint over feature density.

**Guardians / social recovery:** Anyone can be appointed a guardian. The vision assumes a market
of **firms offering social-recovery-as-a-service** — so the user picks a family member *and*
selects a recovery firm from a list. (Self-custody remains; firms are an opt-in safety net.)

**Hide the wires:** The viewer **never sees the ledger** — no addresses, no blocks, no plumbing.
"Unified ledger" is conceptual backdrop only; the surface stays clean and human.

**Explicitly NOT:**
- No visible blockchain plumbing (addresses, hashes, block explorers).
- No complexity for its own sake — minimal, legible surface.
_(refine exclusions as we go)_

## Layer 1 — Domain model
_(LOCKED — per-asset DeFi specifics deferred to Layer 3)_

### Persona
**Jane Doe** — 39, Toronto, software engineer, single. ~**$3,000,000 CADX** total net worth.

### Demo state mechanic
- Wallet **opens empty ($0 NAV)** — the empty orbital home is shown deliberately.
- A **"Populate" button** seeds Jane's holdings on demand (the fill-up is part of the demo beat).

### Asset classes — definitions & seed allocation
Identity data is a **pure access key (data-as-a-key), $0 NAV** — it gates, it does not hold value.
Total NAV ~$3M across the five value-bearing classes.

| # | Asset class | Value (CADX) | What it represents |
|---|---|---|---|
| 1 | Residential real estate | $1,250,000 | Toronto condo (home), fully tokenized (+ fractional 2nd property) |
| 2 | Equities | $800,000 | Tokenized stock / ETF portfolio |
| 3 | Money products | $600,000 | ~$100k CADX cash + ~$500k **Canadian money-market fund (MMF)** + debt securities |
| 4 | Agricultural land + commodities | $350,000 | Fractional farmland + tokenized gold |
| 5 | Digital identity data | $0 | Access key only — the central DiD button; gates the other classes |
| 6 | TBD placeholder | $0 | Locked "coming soon" slot |

### DeFi rails (every value-bearing asset)
Each asset dashboard exposes DeFi primitives, not just buy/sell/hold:
- **Vault / yield:** deposit the asset into a vault to earn yield (denominated in CADX).
- **Borrow against (loaning):** use the asset as collateral to borrow CADX.
- **Lend:** supply the asset/CADX to earn lending yield.
- _(per-asset specifics — which primitives apply to which class, rates, LTVs — deferred to Layer 3)_

### ID / compliance component catalog & gating graph _(LOCKED)_
Editing the central DiD button toggles these components; each unlocks asset classes.

| ID / compliance component | Gates access to… |
|---|---|
| **Basic identity** (legal name + gov ID) | Everything — base requirement to hold any asset |
| **KYC verified** | Real estate, equities, ag land |
| **Canadian tax residency / proof of address** | Real estate, MMF / domestic money products |
| **AML / source-of-funds** | Money products, large transfers |
| **Accredited investor status** | Higher-tier equities, private ag-land deals |
| **Age 18+ (majority)** | Any investing |
| **Data-sharing consent flags** | The identity-data class (what is shared / monetized) |

**Asset-unlock requirements:**
- **CADX / stablecoins** → Basic identity only _(survives with KYC off)_
- **Money products (MMF, debt)** → Basic + AML
- **Real estate** → Basic + KYC + tax residency
- **Equities** → Basic + KYC (+ accredited for some)
- **Ag land + commodities** → Basic + KYC (+ accredited for private deals)
- **Identity data** → governed by consent flags

Integrity rule: the system blocks any edit that would orphan an existing holding
(e.g. cannot disable KYC while holding real estate).

### Underlying architecture (mostly hidden)
- The wallet runs on **its own Layer-1 chain**, with **Wormhole cross-chain access** to other chains.
- **Bridging may appear as a user-facing action** in the demo (e.g. moving assets in/out across
  chains) — the one place plumbing surfaces, kept minimal. Everything else stays wire-free.

## Layer 2 — Simulation rules
_(LOCKED)_

How each blockchain behavior is faked, off-chain:

1. **Transaction timing:** brief **"confirming…" stall** (~1–2s pending → confirmed) on
   buy/sell/swap. Enough to feel chain-like, not slow.
2. **Best execution:** **show the work** — display competing quotes/routes, then pick the best
   (the visible payoff of the intent-based / UniswapX-style model).
3. **Gas:** a **small visible CADX fee** deducted per transaction. Present but unobtrusive.
4. **Yield:** **no live ticking.** Yield shown as a **static APY** stat per vault/position.
5. **Bridging:** **near-instant** with just a **"bridged via Wormhole" confirmation** — no
   long cross-chain progress simulation.
6. **Prices / valuations:** **static seed values.** No drift/fluctuation; NAV is stable.

## Layer 3 — Screens & flows
_(in progress)_

### Screen inventory _(LOCKED)_
One dashboard *pattern* reused across the six assets.

**Onboarding**
- **S1 · Create wallet** — self-custody creation (keys/seed abstracted; hide the wires).
- **S2 · Appoint guardians** — pick a person + select a recovery firm from a list.

**Core**
- **S3 · Home (orbital / Saturn ring)** — DiD button + NAV centre, 5 asset moons orbiting.
  States: **empty ($0)** and **populated**. Hosts the **Populate** button.
- **S4 · DiD / identity pop-up** — opens from the **centre button** as a central pop-up. Holds
  **both** the ID/compliance **editor** (add/remove components, live gating feedback, integrity
  blocks) **and** the **identity-data dashboard** (S5e — consent toggles + light monetization).
  Identity lives only at the centre; the **orbit is purely the 5 value assets**.

**Asset dashboards** — the **5 orbit moons** (one pattern): Real estate · Equities · Money products ·
Ag land + commodities · TBD (locked). Each: holdings + value, buy/sell/swap controls, embedded intent
input, DeFi rails (vault / borrow / lend), transaction history. (Identity-data dashboard = S5e, lives
in the centre DiD pop-up, not the orbit.)

**Transaction surfaces** (overlays)
- **S6 · Intent execution** — best-execution quotes/routes → "confirming…" stall → confirmed +
  CADX gas line.
- **S7 · Bridge** — "bridged via Wormhole" confirmation.

### Flow 1 — Happy-path walkthrough (the demo spine)

**Step 1 · Create wallet (S1)**
- Welcome screen → "Create self-custody wallet."
- Key generation abstracted into a clean "this wallet is yours, only you hold the keys" moment
  (recovery phrase referenced but not belabored — wires hidden).
- → lands on **empty orbital home** (NAV $0; asset moons dim/idle).

**Step 2 · Appoint guardians (S2)**
- Prompt: "Set up social recovery."
- Add a **person** (e.g. a family member contact) + **select a recovery firm** from a list of
  social-recovery-as-a-service providers.
- Confirm → recovery configured. → back to empty home.

**Step 3 · Populate (S3)**
- Empty home shows the **Populate** button.
- Tap → animated fill: holdings stream into each class, **moons light up** one by one, **NAV counts
  up 0 → $3,000,000 CADX**. (Instant-ish, satisfying cascade; per Layer 2 prices are static seed.)

**Step 4 · View everything in one place (S3 → S5)**
- Scroll/rotate the orbit; tap an asset **moon** → its **dashboard** opens.
- See holdings, value, APYs (static), DeFi rails, history. Back out to home; NAV always centre.

**Step 5 · Edit the digital ID — the core moment (S4)**
- Tap the **centre DiD button** → editor lists ID/compliance components (toggles).
- Demo beat A: toggle a **data-sharing consent flag** → identity-data behavior changes.
- Demo beat B: attempt to **turn off KYC** → because Jane holds real estate, the **integrity rule
  blocks it** with a clear message ("Disable KYC requires offloading real-estate holdings first").
- Demo beat C (optional): in a clean state, turning a component off **greys/locks the dependent
  asset moon**, visibly demonstrating ID-as-access-control.

### Asset-dashboard pattern _(LOCKED)_

**Standard layout (4 financial assets — real estate, equities, money products, ag/commodities):**
1. **Header** — asset name, icon, total value (CADX), % of portfolio.
2. **Holdings list** — specific positions (e.g. "Toronto condo · $1.1M", "fractional farm #4012 · $80k").
3. **Primary actions** — Buy · Sell · Swap.
4. **Intent input** — embedded natural-language field ("tell me what you want to do…").
5. **DeFi rails** — varied per asset (see matrix).
6. **Activity** — per-asset transaction history.

**Per-asset DeFi matrix (varied — only what makes sense):**

| Asset | Vault / yield | Borrow against | Lend / supply | Notes |
|---|---|---|---|---|
| Residential real estate | — | ✓ (collateralize home → CADX) | — | Native rental-yield stat shown; "home equity" is the hero action |
| Equities | ✓ (yield strategies) | ✓ (margin → CADX) | ✓ (securities lending APY) | Full DeFi surface |
| Money products | ✓ (CADX savings vault) | — | ✓ (supply CADX → APY) | MMF shows native yield; it's the borrow currency, so no borrow-against |
| Ag land + commodities | ✓ (farmland income / commodity yield) | ✓ (collateralize farmland/gold → CADX) | — | Gold redeemable; farmland income stat |

**Special dashboards:**
- **Identity data (S5e):** not buy/sell. A list of data **attributes** Jane can share/monetize —
  each with a **consent toggle**, who's consuming it, and a small **CADX earnings line** per shared
  attribute. (Consent management + light monetization.)
- **TBD placeholder (S5f):** a locked **"More asset types coming"** card; no interactions.

### Flow 2 — Intent execution (S6) _(LOCKED)_

Intents are kept **simple** — single clear actions (buy / sell / swap X for Y). No compound or
abstract "rebalance me" planning.

1. **Type intent** in a dashboard's NL field — e.g. "Sell $50k of equities for CADX."
2. **Interpretation** — system echoes the understood action for confirm/edit.
3. **Best-execution search** — shows **competing named venues** with their quotes, highlights the
   winner. Invented liquidity brands: **MapleSwap · CADX AMM · BoreaPool · Voyageur DEX ·
   Algonquin Pool**. (Display ~3–5 with slightly different outputs; best one wins.)
4. **Review** — final amounts, **CADX gas fee line**, route summary.
5. **Confirm** → **"confirming…" stall** (~1–2s) → **Confirmed**; balances + NAV update.

_(Next: onboarding S1/S2 fine detail, DiD editor S4 detail, then Layer 4 visual design.)_

## Layer 4 — Visual & interaction design
_(LOCKED — see mockup: warm-organic single-orbit home)_

### Foundations _(LOCKED)_
- **Form factor:** Desktop / tablet **landscape** — a wide "command center" canvas. Orbit has room
  to breathe; a context **side panel** can sit alongside it (see open question on S5).
- **Aesthetic:** **Warm organic** — soft gradients, rounded forms, tactile, earthy. A warm
  *planetarium*, not cold deep space. Deliberately downplays "crypto"; feels like a calm premium
  consumer product. Explicitly NOT traditional fintech.
- **Theming:** **Both light + dark**, via toggle.
- **Motion:** **Ambient & alive** — orbit drifts continuously, gentle parallax, soft glowing pulses,
  satisfying populate cascade.

### Proposed visual system _(pending review)_

**Palette — warm, earthy:**
- _Light:_ cream/sand base (`#FAF6F0`), warm espresso text (`#2B2420`), honey-gold accent.
- _Dark:_ warm charcoal base (`#1A1510`), cream text (`#F3EDE4`), same honey-gold glow.
- **NAV + CADX accent:** honey/amber gold (warm = value, ties to the "gold" instinct).

**Asset hues (each moon a distinct earthy tone):**
- Residential real estate → terracotta / clay
- Equities → sage green
- Money products → honey gold
- Ag land + commodities → wheat / olive
- Identity data → warm plum (set apart — it's the key, not a value asset)
- TBD → muted neutral, dashed/ghosted outline

**Typography:** humanist rounded sans for UI; a warm display cut (or large rounded numerals) for the
big centre **NAV** to feel premium and editorial.

**Orbital composition (landscape):** DiD button + NAV at the gravitational centre; the 5 asset moons
sit on a **single shared orbit, evenly spaced** (72° apart), drifting continuously as one ring.
Moons are **large and icon-bearing** (slightly larger than the mockup; not tiny dots). Pointer
parallax. Hover → moon scales, glows, reveals its label.

**Dashboard presentation:** tapping a moon opens its dashboard as a **central pop-up that covers most
of the screen but leaves the edges**, with the orbit faintly visible behind at the margins (keeps the
"everything in one place" feel). Same for the centre DiD pop-up.

**Asset moon icons (Tabler set):** Real estate `home` · Money `coin` · Equities `trending-up` ·
Farmland & gold `plant-2` · More-soon `dots` (dashed/ghosted). Centre DiD `fingerprint`.

**Canadian accent (subtle):** warm **maple-red** (`#B5482F`) for the central identity ring and small
accents, sitting against the earthy palette. Light touch, not a flag.

**Motion specifics:**
- Populate: moons spiral inward as NAV counts up 0 → $3M.
- Confirm stall: a warm pulsing ring around the action.
- Theme toggle: a soft day↔dusk crossfade.

## Layer 5 — Tech & data
_(LOCKED)_

**Stack:** React + Vite + Tailwind + **Framer Motion** (orbit drift, populate cascade, pop-up
transitions, confirm-stall pulse). Front-end only — no real backend.

**Intent engine:** **scripted simulation.** A recognizer matches a set of demo phrases and returns
canned best-execution results (with the named venues). No API key, no latency, reliable on stage.

**Persistence:** **localStorage + reset button.** State survives reloads (safe mid-demo refresh);
reset returns to the empty **$0** state to re-run the populate beat.

**Deployment:** develop locally, **deploy to a shareable link** (Vercel/Netlify-style) so
stakeholders can click through on their own.

**Seed data (single module, e.g. `seed.ts`):**
- `persona` — Jane Doe profile.
- `assets[]` — per class: positions, values, APYs, DeFi config (per the matrix), icon.
- `idComponents[]` — catalog, on/off state, and the gating map → assets.
- `guardians` — appointed person + selectable recovery-firm list.
- `venues[]` — liquidity brands (MapleSwap, CADX AMM, BoreaPool, Voyageur DEX, Algonquin Pool).
- `intents[]` — recognized demo phrase → interpreted action + venue quotes + result.

**Runtime state shape:** `populated` (bool), `nav`, `holdings`, `idComponents` (toggles),
`guardians`, `txHistory[]`, `theme` (light/dark). All in a store (e.g. Zustand) mirrored to
localStorage.

---

## Open questions / parking lot
- **CADX stablecoin** is the unit of account for everything, including gas/fees. (Pin down in
  Layer 1: is CADX the 6th-class "money product," CAD-pegged, who issues it.)
- _(resolved Layer 0 follow-ups — see locked section above)_
