import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ASSETS, ID_COMPONENTS, DATA_ATTRIBUTES, ALL_POSITIONS, SEED_CASH, type AssetId } from './seed'
import { cadx } from './lib/format'

const labelOf = (a: AssetId) => ASSETS.find((x) => x.id === a)?.label ?? a
const seedBalances = () => Object.fromEntries(ASSETS.map((a) => [a.id, a.value])) as Record<AssetId, number>
const seedPositions = () =>
  Object.fromEntries(
    ALL_POSITIONS.filter((p) => p.asset !== 'money' && p.asset !== 'tbd').map((p) => [p.id, p.value]),
  ) as Record<string, number>
const gasFee = () => Math.round((0.04 + Math.random() * 0.3) * 100) / 100

export interface Tx {
  id: number
  asset: AssetId
  summary: string
  venue: string
  gas: number
  ts: string
}

interface Guardians {
  people: string[] // trusted people, by email
  firms: string[] // recovery firms (distinct category)
}

export interface Kyc {
  fullName: string
  dob: string
  country: string
  idNumber: string
  email: string
}

interface State {
  walletCreated: boolean
  populated: boolean
  theme: 'light' | 'dark'
  idOn: Record<string, boolean>
  dataShared: Record<string, boolean>
  balances: Record<string, number> // class-level totals (kept in sync with positions)
  positions: Record<string, number> // per-holding balances (re/eq/ag)
  cash: number // liquid CADX portion of the Money asset (rest is MMF)
  kyc: Kyc | null
  guardians: Guardians | null
  txHistory: Tx[]

  createWallet: (kyc: Kyc, guardians: Guardians) => void
  populate: () => void
  reset: () => void
  tradePosition: (action: 'buy' | 'sell', positionId: string, amount: number) => void
  mmfTrade: (action: 'buy' | 'sell', amount: number) => void
  ramp: (action: 'deposit' | 'withdraw', amount: number, method: string) => void
  setTheme: (t: 'light' | 'dark') => void
  toggleTheme: () => void
  toggleId: (id: string) => { ok: boolean; reason?: string }
  toggleData: (id: string) => void
  appointGuardians: (g: Guardians) => void
  addTx: (tx: Omit<Tx, 'id' | 'ts'>) => void
}

const initIdOn = () =>
  Object.fromEntries(ID_COMPONENTS.map((c) => [c.id, c.on])) as Record<string, boolean>
const initData = () =>
  Object.fromEntries(DATA_ATTRIBUTES.map((d) => [d.id, d.shared])) as Record<string, boolean>

// An asset is accessible only if every ID component it requires is on.
export const isAccessible = (assetId: AssetId, idOn: Record<string, boolean>) => {
  const asset = ASSETS.find((a) => a.id === assetId)!
  return asset.requires.every((r) => idOn[r])
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      walletCreated: false,
      populated: false,
      theme: 'light',
      idOn: initIdOn(),
      dataShared: initData(),
      balances: {},
      positions: {},
      cash: 0,
      kyc: null,
      guardians: null,
      txHistory: [],

      // Self-custody wallet can only be created if one does not already exist.
      createWallet: (kyc, guardians) => {
        if (get().walletCreated) return
        set({ walletCreated: true, kyc, guardians })
      },

      populate: () =>
        set({ populated: true, balances: seedBalances(), positions: seedPositions(), cash: SEED_CASH }),

      reset: () =>
        set({
          walletCreated: false,
          populated: false,
          idOn: initIdOn(),
          dataShared: initData(),
          balances: {},
          positions: {},
          cash: 0,
          kyc: null,
          guardians: null,
          txHistory: [],
        }),

      // Buy/Sell a SPECIFIC holding. Proceeds settle to liquid CADX cash; class total + NAV stay in sync.
      tradePosition: (action, positionId, amount) => {
        const meta = ALL_POSITIONS.find((p) => p.id === positionId)
        if (!meta || meta.asset === 'money' || meta.asset === 'tbd') return
        const asset = meta.asset
        const pos = { ...get().positions }
        const b = { ...get().balances }
        let cash = get().cash
        amount = Math.floor(Math.max(0, amount))
        if (amount <= 0) return
        if (action === 'sell') {
          amount = Math.min(amount, pos[positionId] ?? 0)
          if (amount <= 0) return
          pos[positionId] = (pos[positionId] ?? 0) - amount
          b[asset] = (b[asset] ?? 0) - amount
          b.money = (b.money ?? 0) + amount
          cash += amount
          set({ positions: pos, balances: b, cash })
          get().addTx({ asset, summary: `Sold ${cadx(amount)} of ${meta.name}`, venue: 'Direct', gas: gasFee() })
        } else {
          amount = Math.min(amount, cash) // buys draw from liquid CADX
          if (amount <= 0) return
          pos[positionId] = (pos[positionId] ?? 0) + amount
          b[asset] = (b[asset] ?? 0) + amount
          b.money = (b.money ?? 0) - amount
          cash -= amount
          set({ positions: pos, balances: b, cash })
          get().addTx({ asset, summary: `Bought ${cadx(amount)} of ${meta.name}`, venue: 'Direct', gas: gasFee() })
        }
      },

      // MMF buy/sell shifts value between CADX cash and the money-market fund (money total unchanged).
      mmfTrade: (action, amount) => {
        let cash = get().cash
        const money = get().balances.money ?? 0
        const mmf = money - cash
        amount = Math.floor(Math.max(0, amount))
        if (amount <= 0) return
        if (action === 'buy') {
          amount = Math.min(amount, cash)
          if (amount <= 0) return
          cash -= amount
          set({ cash })
          get().addTx({ asset: 'money', summary: `Bought ${cadx(amount)} of money-market fund`, venue: 'Direct', gas: gasFee() })
        } else {
          amount = Math.min(amount, mmf)
          if (amount <= 0) return
          cash += amount
          set({ cash })
          get().addTx({ asset: 'money', summary: `Sold ${cadx(amount)} of money-market fund`, venue: 'Direct', gas: gasFee() })
        }
      },

      // On/off-ramp to traditional finance — deposit adds CADX (NAV up), withdraw removes it (NAV down).
      ramp: (action, amount, method) => {
        const b = { ...get().balances }
        let cash = get().cash
        amount = Math.floor(Math.max(0, amount))
        if (amount <= 0) return
        if (action === 'deposit') {
          b.money = (b.money ?? 0) + amount
          cash += amount
          set({ balances: b, cash })
          get().addTx({ asset: 'money', summary: `Deposited ${cadx(amount)} via ${method}`, venue: method, gas: 0 })
        } else {
          amount = Math.min(amount, cash)
          if (amount <= 0) return
          b.money = (b.money ?? 0) - amount
          cash -= amount
          set({ balances: b, cash })
          get().addTx({ asset: 'money', summary: `Withdrew ${cadx(amount)} via ${method}`, venue: method, gas: 0 })
        }
      },

      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'light' ? 'dark' : 'light' }),

      toggleId: (id) => {
        const { idOn, populated, balances } = get()
        const comp = ID_COMPONENTS.find((c) => c.id === id)!
        if (comp.locked) return { ok: false, reason: 'Basic identity is required and cannot be removed.' }
        const turningOff = idOn[id]
        if (turningOff && populated) {
          // Integrity: block if this orphans a *held* asset (live balance > 0).
          const orphaned = ASSETS.find(
            (a) => (balances[a.id] ?? 0) > 0 && a.requires.includes(id) && a.requires.every((r) => (r === id ? true : idOn[r])),
          )
          if (orphaned) {
            return {
              ok: false,
              reason: `You still hold ${orphaned.label.toLowerCase()}. Offload those holdings before removing ${comp.label}.`,
            }
          }
        }
        set({ idOn: { ...idOn, [id]: !idOn[id] } })
        return { ok: true }
      },

      toggleData: (id) => set({ dataShared: { ...get().dataShared, [id]: !get().dataShared[id] } }),

      appointGuardians: (guardians) => set({ guardians }),

      addTx: (tx) =>
        set({
          txHistory: [
            { ...tx, id: get().txHistory.length + 1, ts: new Date().toLocaleString('en-CA') },
            ...get().txHistory,
          ],
        }),
    }),
    { name: 'ledger-wallet' },
  ),
)
