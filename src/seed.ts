// Domain seed data — Jane Doe's wallet. Mirrors SPEC.md Layers 1–2.

export type AssetId = 'real-estate' | 'equities' | 'money' | 'ag' | 'tbd'

export interface Position {
  id: string
  name: string
  value: number // CADX
  meta?: string
}

export interface DefiRails {
  vault?: { label: string; apy: number }
  borrow?: { label: string; maxLtv: number } // borrow CADX against
  lend?: { label: string; apy: number }
}

export interface Asset {
  id: AssetId
  label: string
  icon: string // tabler icon key, mapped in components
  accent: string // hex brand tone (light)
  accentDark: string
  value: number
  positions: Position[]
  nativeYield?: { label: string; apy: number }
  defi: DefiRails
  locked?: boolean
  requires: string[] // idComponent ids needed to access
  tokenization?: string // the headline benefit of tokenizing this asset class
}

export const ASSETS: Asset[] = [
  {
    id: 'real-estate',
    label: 'Real estate',
    tokenization:
      'Own a fraction of prime property and sell any time — no agents, no months-long closings, settlement in seconds.',
    icon: 'home',
    accent: '#b5653a',
    accentDark: '#d98a5e',
    value: 1_283_400,
    positions: [
      { id: 're-condo', name: 'Toronto condo — your home', value: 1_147_200, meta: 'Fully tokenized title' },
      { id: 're-401bay', name: 'Fractional — 401 Bay St #1204', value: 136_200, meta: '0.81% of building' },
    ],
    nativeYield: { label: 'Rental yield', apy: 4.2 },
    defi: { borrow: { label: 'Borrow CADX against home equity', maxLtv: 65 } },
    requires: ['basic-id', 'kyc', 'residency'],
  },
  {
    id: 'equities',
    label: 'Equities',
    tokenization:
      'Trade 24/7 and settle instantly — no market hours, no T+2, and fractional shares of any company.',
    icon: 'trending-up',
    accent: '#6e8055',
    accentDark: '#9cae86',
    value: 792_650,
    positions: [
      { id: 'eq-tsx60', name: 'TSX 60 index token', value: 418_900 },
      { id: 'eq-tech', name: 'Global tech basket', value: 224_300 },
      { id: 'eq-maplebank', name: 'Maple Bank Inc.', value: 149_450 },
    ],
    defi: {
      vault: { label: 'Yield strategy vault', apy: 6.1 },
      borrow: { label: 'Borrow CADX (margin)', maxLtv: 50 },
      lend: { label: 'Securities lending', apy: 2.4 },
    },
    requires: ['basic-id', 'kyc'],
  },
  {
    id: 'money',
    label: 'Money',
    tokenization:
      'Programmable cash and a money-market fund that move instantly, 24/7, and earn yield while you hold them.',
    icon: 'coin',
    accent: '#b5821e',
    accentDark: '#e6b85a',
    value: 612_180,
    positions: [
      { id: 'mn-cash', name: 'CADX — cash', value: 98_640, meta: 'Stablecoin balance' },
      { id: 'mn-mmf', name: 'Canadian money-market fund', value: 513_540, meta: 'CADX-MMF' },
    ],
    nativeYield: { label: 'MMF yield', apy: 4.8 },
    defi: {
      vault: { label: 'CADX savings vault', apy: 4.9 },
      lend: { label: 'Supply CADX to lending pool', apy: 5.3 },
    },
    requires: ['basic-id', 'aml'],
  },
  {
    id: 'ag',
    label: 'Farmland & gold',
    tokenization:
      'Democratized access to high barrier-to-entry assets — own a slice of farmland and commodities in any size.',
    icon: 'plant',
    accent: '#807a3e',
    accentDark: '#c5bd6e',
    value: 393_400,
    positions: [
      { id: 'ag-farm', name: 'Fractional farmland — Alberta', value: 214_700, meta: '41.3 acres equiv.' },
      { id: 'ag-gold', name: 'Tokenized gold — CADX-AU', value: 127_220, meta: '1.87 kg redeemable' },
      { id: 'ag-nickel', name: 'Tokenized nickel — CADX-NI', value: 51_480, meta: '2.8 t · battery-grade' },
    ],
    nativeYield: { label: 'Farmland income', apy: 3.1 },
    defi: {
      vault: { label: 'Commodity yield vault', apy: 3.4 },
      borrow: { label: 'Borrow CADX against gold', maxLtv: 70 },
    },
    requires: ['basic-id', 'kyc'],
  },
  {
    id: 'tbd',
    label: 'More soon',
    icon: 'dots',
    accent: '#b6ad9c',
    accentDark: '#8a8170',
    value: 0,
    positions: [],
    defi: {},
    locked: true,
    requires: [],
  },
]

export const NAV_TOTAL = ASSETS.reduce((s, a) => s + a.value, 0)

// Flat list of every position with its owning asset class — powers per-position trading.
export const ALL_POSITIONS = ASSETS.flatMap((a) => a.positions.map((p) => ({ ...p, asset: a.id })))

// ── Identity / compliance components ─────────────────────────────
export interface IdComponent {
  id: string
  label: string
  description: string
  on: boolean
  locked?: boolean // cannot be toggled off (e.g. basic identity)
  gates: AssetId[]
}

export const ID_COMPONENTS: IdComponent[] = [
  { id: 'basic-id', label: 'Basic identity', description: 'Legal name + government ID', on: true, locked: true, gates: ['real-estate', 'equities', 'money', 'ag'] },
  { id: 'kyc', label: 'KYC verified', description: 'Identity verification complete', on: true, gates: ['real-estate', 'equities', 'ag'] },
  { id: 'residency', label: 'Tax residency', description: 'Canadian residency + proof of address', on: true, gates: ['real-estate'] },
  { id: 'aml', label: 'AML / source of funds', description: 'Anti-money-laundering screening', on: true, gates: ['money'] },
  { id: 'accredited', label: 'Accredited investor', description: 'Eligible for private deals', on: true, gates: [] },
  { id: 'age', label: 'Age 18+', description: 'Verified age of majority', on: true, gates: [] },
  { id: 'consent', label: 'Data-sharing consent', description: 'Monetize verified data attributes', on: true, gates: [] },
]

// ── Identity data attributes (monetization) ──────────────────────
export interface DataAttribute {
  id: string
  label: string
  consumer: string
  shared: boolean
  earns: number // CADX / yr
}

export const DATA_ATTRIBUTES: DataAttribute[] = [
  { id: 'spend', label: 'Anonymized spending patterns', consumer: 'Maple Insights', shared: true, earns: 240 },
  { id: 'credit', label: 'Verified credit standing', consumer: 'BoreaLend', shared: true, earns: 180 },
  { id: 'location', label: 'Region of residence', consumer: 'Civic Planning DAO', shared: false, earns: 60 },
]

// ── Guardians / social recovery ──────────────────────────────────
export const GUARDIAN_FIRMS = ['Maple Trust Guardianship', 'Borea Recovery', 'Voyageur Custody']
export const DEFAULT_RECOVERY = {
  people: ['michael.doe@example.ca'], // trusted people, identified by email
  firms: ['Maple Trust Guardianship'], // recovery firms, a distinct category
}

// ── Liquidity venues (best-execution display) ────────────────────
export const VENUES = ['MapleSwap', 'CADX AMM', 'BoreaPool', 'Voyageur DEX', 'Algonquin Pool']

// ── Money asset: split into liquid CADX cash + MMF ───────────────
export const SEED_CASH = 98_640 // CADX cash portion of the Money asset at populate (rest is MMF)

// Traditional-finance on/off-ramp rails for depositing/withdrawing CADX.
export const RAMP_METHODS = [
  'Interac e-Transfer',
  'EFT (bank transfer)',
  'Direct deposit',
  'Wire transfer',
] as const
