import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ASSETS, VENUES, RAMP_METHODS, type AssetId } from '../seed'
import { useStore } from '../store'
import { cadx, pct } from '../lib/format'
import { Icon } from '../lib/icons'
import {
  IconArrowRight,
  IconCheck,
  IconLoader2,
  IconSparkles,
  IconLock,
  IconBuildingBank,
  IconCoin,
  IconInfoCircle,
} from '@tabler/icons-react'

type Stage = 'idle' | 'interpreting' | 'quotes' | 'confirming' | 'done'

function bestExecution(seed: string) {
  // Deterministic-ish spread across venues; best output highlighted.
  const quotes = VENUES.map((v, i) => {
    const jitter = ((seed.length * (i + 3)) % 13) / 1000 // 0..0.012
    return { venue: v, factor: 0.991 + jitter }
  })
  const best = quotes.reduce((a, b) => (b.factor > a.factor ? b : a))
  return { quotes, best }
}

function IntentRunner({ asset }: { asset: (typeof ASSETS)[number] }) {
  const addTx = useStore((s) => s.addTx)
  const [text, setText] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [intent, setIntent] = useState('')
  const exec = stage === 'idle' || stage === 'interpreting' ? null : bestExecution(intent || text)
  const gas = 0.41

  const run = (phrase: string) => {
    if (!phrase.trim()) return
    setIntent(phrase)
    setStage('interpreting')
    setTimeout(() => setStage('quotes'), 750)
  }

  const confirm = () => {
    setStage('confirming')
    setTimeout(() => {
      setStage('done')
      addTx({ asset: asset.id, summary: intent, venue: exec!.best.venue, gas })
    }, 1200)
  }

  const reset = () => {
    setStage('idle')
    setText('')
    setIntent('')
  }

  return (
    <div
      className="rounded-2xl p-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <div className="mb-1 flex items-center gap-2 text-[13px] font-medium" style={{ color: 'var(--maple)' }}>
        <IconSparkles size={16} /> Tell the ledger what you want
      </div>
      <p className="mb-2.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
        State your intent — a competitive market of solvers searches for and bids on your optimal execution.
      </p>
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && run(text)}
          placeholder={`e.g. "Sell $50k of ${asset.label.toLowerCase()} for CADX"`}
          className="flex-1 rounded-xl px-3 py-2 text-sm outline-none"
          style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
        />
        <button
          onClick={() => run(text)}
          className="rounded-xl px-4 text-sm font-medium text-white"
          style={{ background: 'var(--maple)' }}
        >
          Run
        </button>
      </div>

      <AnimatePresence mode="wait">
        {stage !== 'idle' && (
          <motion.div
            key={stage}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 text-sm"
          >
            <div className="mb-2" style={{ color: 'var(--text-muted)' }}>
              Understood: <span style={{ color: 'var(--text)' }}>{intent}</span>
            </div>

            {stage === 'interpreting' && (
              <div className="flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <IconLoader2 size={16} className="animate-spin" /> Solvers competing to find your best execution…
              </div>
            )}

            {(stage === 'quotes' || stage === 'confirming') && exec && (
              <div>
                <div className="mb-2 text-[12px] uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                  {VENUES.length} solvers bidding · best execution wins
                </div>
                <div className="space-y-1.5">
                  {exec.quotes.map((q) => {
                    const isBest = q.venue === exec.best.venue
                    return (
                      <div
                        key={q.venue}
                        className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[13px]"
                        style={{
                          background: isBest ? 'color-mix(in srgb, var(--maple) 12%, var(--bg))' : 'var(--bg)',
                          border: `1px solid ${isBest ? 'var(--maple)' : 'var(--border)'}`,
                        }}
                      >
                        <span style={{ color: 'var(--text)' }}>{q.venue}</span>
                        <span style={{ color: isBest ? 'var(--maple)' : 'var(--text-muted)' }}>
                          {(q.factor * 100).toFixed(2)}% fill {isBest && '· best'}
                        </span>
                      </div>
                    )
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                    Network fee ≈ {gas} CADX
                  </span>
                  <button
                    onClick={confirm}
                    disabled={stage === 'confirming'}
                    className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-white disabled:opacity-70"
                    style={{ background: 'var(--maple)' }}
                  >
                    {stage === 'confirming' ? (
                      <>
                        <IconLoader2 size={16} className="animate-spin" /> Confirming…
                      </>
                    ) : (
                      <>
                        Confirm via {exec.best.venue} <IconArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {stage === 'done' && (
              <div
                className="flex items-center justify-between rounded-xl px-3 py-2"
                style={{ background: 'color-mix(in srgb, #1d9e75 14%, var(--bg))', color: 'var(--text)' }}
              >
                <span className="flex items-center gap-2 text-sm">
                  <IconCheck size={16} style={{ color: '#1d9e75' }} /> Settled via {exec!.best.venue}
                </span>
                <button onClick={reset} className="text-[13px] underline" style={{ color: 'var(--text-muted)' }}>
                  New intent
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function AssetDashboard({ id }: { id: AssetId }) {
  const asset = ASSETS.find((a) => a.id === id)!
  const txHistory = useStore((s) => s.txHistory).filter((t) => t.asset === id)
  const balances = useStore((s) => s.balances)
  const accent = asset.accent

  const liveValue = balances[id] ?? 0
  const liveNav = Object.values(balances).reduce((s, v) => s + (v || 0), 0) || 1

  if (asset.locked) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div
          className="mb-4 flex h-20 w-20 items-center justify-center rounded-full"
          style={{ background: 'var(--bg-2)', border: '1.5px dashed var(--border-strong)' }}
        >
          <Icon name="dots" size={32} color="var(--text-muted)" />
        </div>
        <h2 className="font-display text-2xl">More asset types coming</h2>
        <p className="mt-2 max-w-sm text-sm" style={{ color: 'var(--text-muted)' }}>
          The ledger is built to hold far more than five classes. New tokenized assets will appear here
          as they come onto the rail.
        </p>
      </div>
    )
  }

  return (
    <div>
      {/* header */}
      <div className="mb-6 flex items-center gap-4">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: `color-mix(in srgb, ${accent} 18%, var(--surface))`, color: accent }}
        >
          <Icon name={asset.icon} size={28} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl leading-none">{asset.label}</h2>
            {asset.tokenization && <InfoDot text={asset.tokenization} accent={accent} />}
          </div>
          <div className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            {cadx(liveValue)} · {pct((liveValue / liveNav) * 100)} of net worth
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* holdings */}
        <section>
          {id === 'money' ? <MoneySection accent={accent} /> : <PositionList asset={asset} accent={accent} />}
        </section>

        {/* defi rails */}
        <section>
          <h3 className="mb-2 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            DeFi
          </h3>
          <div className="space-y-2">
            {asset.defi.vault && <RailCard title={asset.defi.vault.label} stat={`${pct(asset.defi.vault.apy)} APY`} cta="Deposit" accent={accent} />}
            {asset.defi.borrow && <RailCard title={asset.defi.borrow.label} stat={`up to ${asset.defi.borrow.maxLtv}% LTV`} cta="Borrow" accent={accent} />}
            {asset.defi.lend && <RailCard title={asset.defi.lend.label} stat={`${pct(asset.defi.lend.apy)} APY`} cta="Supply" accent={accent} />}
            {!asset.defi.vault && !asset.defi.borrow && !asset.defi.lend && (
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No DeFi rails for this asset.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* intent */}
      <div className="mt-5">
        <IntentRunner asset={asset} />
      </div>

      {/* activity */}
      <div className="mt-5">
        <h3 className="mb-2 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
          Activity
        </h3>
        {txHistory.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            No transactions yet.
          </p>
        ) : (
          <div className="space-y-1.5">
            {txHistory.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-[13px]">
                <span>{t.summary}</span>
                <span style={{ color: 'var(--text-muted)' }}>
                  {t.venue}
                  {t.gas > 0 ? ` · ${t.gas} CADX gas` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function InfoDot({ text, accent }: { text: string; accent: string }) {
  const [show, setShow] = useState(false)
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      <IconInfoCircle size={17} style={{ color: 'var(--text-muted)', cursor: 'help' }} />
      <AnimatePresence>
        {show && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 top-7 z-50 block rounded-xl p-3 text-[12px] leading-relaxed"
            style={{
              width: 250,
              background: 'var(--surface)',
              border: `1px solid ${accent}`,
              color: 'var(--text)',
              boxShadow: '0 14px 36px -12px color-mix(in srgb, var(--text) 38%, transparent)',
            }}
          >
            <span className="mb-1 block font-medium" style={{ color: accent }}>
              Why tokenize?
            </span>
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

function PositionList({ asset, accent }: { asset: (typeof ASSETS)[number]; accent: string }) {
  const positions = useStore((s) => s.positions)
  const cash = useStore((s) => s.cash)
  const tradePosition = useStore((s) => s.tradePosition)
  const [active, setActive] = useState<{ posId: string; action: 'buy' | 'sell' } | null>(null)
  const [amount, setAmount] = useState('')

  const open = (posId: string, action: 'buy' | 'sell') => {
    setActive(active && active.posId === posId && active.action === action ? null : { posId, action })
    setAmount('')
  }
  const confirm = () => {
    const amt = Number(amount)
    if (!active || !amt || amt <= 0) return
    tradePosition(active.action, active.posId, amt)
    setActive(null)
    setAmount('')
  }

  const actBtn = (posId: string, action: 'buy' | 'sell', disabled: boolean) => {
    const on = active?.posId === posId && active.action === action
    return (
      <button
        onClick={() => open(posId, action)}
        disabled={disabled}
        className="rounded-lg px-3.5 py-1 text-[13px] font-medium capitalize"
        style={{
          background: on ? `color-mix(in srgb, ${accent} 18%, var(--bg))` : 'var(--bg-2)',
          color: on ? accent : 'var(--text)',
          border: `1px solid ${on ? accent : 'var(--border)'}`,
          opacity: disabled ? 0.4 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
      >
        {action}
      </button>
    )
  }

  return (
    <div>
      <h3 className="mb-2 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
        Holdings
      </h3>
      <div className="space-y-2">
        {asset.positions.map((p) => {
          const bal = positions[p.id] ?? 0
          const isActive = active?.posId === p.id
          const max = active?.action === 'buy' ? cash : bal
          return (
            <div
              key={p.id}
              className="rounded-xl px-3 py-2.5"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-start justify-between">
                <div className="pr-2">
                  <div className="text-sm font-medium">{p.name}</div>
                  {p.meta && (
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      {p.meta}
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium">{cadx(bal)}</span>
              </div>
              <div className="mt-2 flex gap-2">
                {actBtn(p.id, 'buy', false)}
                {actBtn(p.id, 'sell', bal <= 0)}
              </div>
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Amount in CADX"
                        className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                        style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                      />
                      <button
                        onClick={() => setAmount(String(Math.round(max)))}
                        className="rounded-lg px-3 py-2 text-[13px] font-medium"
                        style={{ background: 'var(--bg-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                      >
                        Max
                      </button>
                      <button
                        onClick={confirm}
                        className="rounded-lg px-4 py-2 text-sm font-medium capitalize text-white"
                        style={{ background: 'var(--maple)' }}
                      >
                        {active.action}
                      </button>
                    </div>
                    <div className="mt-1.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      {active.action === 'buy' ? `CADX available: ${cadx(cash)}` : `Holding: ${cadx(bal)}`}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
        {asset.nativeYield && (
          <div className="px-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>
            {asset.nativeYield.label}: {pct(asset.nativeYield.apy)} APY
          </div>
        )}
      </div>
    </div>
  )
}

type MoneyAct = null | 'deposit' | 'withdraw' | 'mmf-buy' | 'mmf-sell'

function MoneySection({ accent }: { accent: string }) {
  const cash = useStore((s) => s.cash)
  const money = useStore((s) => s.balances.money ?? 0)
  const idOn = useStore((s) => s.idOn)
  const ramp = useStore((s) => s.ramp)
  const mmfTrade = useStore((s) => s.mmfTrade)
  const mmf = Math.max(0, money - cash)
  const canRamp = idOn['basic-id'] && idOn['kyc'] && idOn['aml']

  const [act, setAct] = useState<MoneyAct>(null)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<string>(RAMP_METHODS[0])

  const toggle = (a: Exclude<MoneyAct, null>) => {
    setAct(act === a ? null : a)
    setAmount('')
  }
  const maxFor = () => (act === 'withdraw' || act === 'mmf-buy' ? cash : act === 'mmf-sell' ? mmf : 0)
  const isRamp = act === 'deposit' || act === 'withdraw'
  const confirm = () => {
    const amt = Number(amount)
    if (!act || !amt || amt <= 0) return
    if (act === 'deposit') ramp('deposit', amt, method)
    else if (act === 'withdraw') ramp('withdraw', amt, method)
    else if (act === 'mmf-buy') mmfTrade('buy', amt)
    else mmfTrade('sell', amt)
    setAct(null)
    setAmount('')
  }

  const pill = (label: string, a: Exclude<MoneyAct, null>, disabled?: boolean) => (
    <button
      disabled={disabled}
      onClick={() => toggle(a)}
      className="flex-1 rounded-xl py-2 text-sm font-medium"
      style={{
        background: act === a ? `color-mix(in srgb, ${accent} 18%, var(--bg))` : 'var(--bg-2)',
        color: act === a ? accent : 'var(--text)',
        border: `1px solid ${act === a ? accent : 'var(--border)'}`,
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      {label}
    </button>
  )

  const card = (
    title: string,
    sub: string,
    value: number,
    icon: React.ReactNode,
    actions: React.ReactNode,
  ) => (
    <div className="rounded-xl px-3 py-2.5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span style={{ color: accent }}>{icon}</span>
          <div>
            <div className="text-sm font-medium">{title}</div>
            <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
              {sub}
            </div>
          </div>
        </div>
        <span className="text-sm font-medium">{cadx(value)}</span>
      </div>
      <div className="mt-2 flex gap-2">{actions}</div>
    </div>
  )

  return (
    <div className="space-y-2">
      {card(
        'CADX — cash',
        'Stablecoin · spendable',
        cash,
        <IconCoin size={20} />,
        <>
          {pill('Deposit', 'deposit', !canRamp)}
          {pill('Withdraw', 'withdraw', !canRamp || cash <= 0)}
        </>,
      )}
      {!canRamp && (
        <div className="flex items-center gap-1.5 px-1 text-[12px]" style={{ color: 'var(--text-muted)' }}>
          <IconLock size={13} /> Deposits & withdrawals require KYC and AML verification.
        </div>
      )}

      {card(
        'Money-market fund',
        'CADX-MMF · 4.8% APY',
        mmf,
        <IconBuildingBank size={20} />,
        <>
          {pill('Buy', 'mmf-buy', cash <= 0)}
          {pill('Sell', 'mmf-sell', mmf <= 0)}
        </>,
      )}

      <AnimatePresence>
        {act && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="mt-1 rounded-xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              {isRamp && (
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="mb-2 w-full rounded-lg px-3 py-2 text-sm"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                >
                  {RAMP_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {act === 'deposit' ? 'from' : 'to'} {m}
                    </option>
                  ))}
                </select>
              )}
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount in CADX"
                  className="flex-1 rounded-lg px-3 py-2 text-sm outline-none"
                  style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)' }}
                />
                {act !== 'deposit' && (
                  <button
                    onClick={() => setAmount(String(Math.round(maxFor())))}
                    className="rounded-lg px-3 py-2 text-[13px] font-medium"
                    style={{ background: 'var(--bg-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                  >
                    Max
                  </button>
                )}
              </div>
              <div className="mt-1.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                {act === 'deposit'
                  ? 'New funds arrive as CADX in your wallet'
                  : act === 'withdraw'
                    ? `Cash available: ${cadx(cash)}`
                    : act === 'mmf-buy'
                      ? `Cash available: ${cadx(cash)}`
                      : `In fund: ${cadx(mmf)}`}
              </div>
              <button
                onClick={confirm}
                className="mt-2 w-full rounded-lg py-2 text-sm font-medium text-white"
                style={{ background: 'var(--maple)' }}
              >
                {act === 'deposit'
                  ? 'Deposit'
                  : act === 'withdraw'
                    ? 'Withdraw'
                    : act === 'mmf-buy'
                      ? 'Buy fund'
                      : 'Sell fund'}{' '}
                {amount && cadx(Number(amount) || 0)}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function RailCard({ title, stat, cta, accent }: { title: string; stat: string; cta: string; accent: string }) {
  const [done, setDone] = useState(false)
  return (
    <div
      className="flex items-center justify-between rounded-xl px-3 py-2.5"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <div>
        <div className="text-sm font-medium">{title}</div>
        <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
          {stat}
        </div>
      </div>
      <button
        onClick={() => setDone(true)}
        className="rounded-lg px-3 py-1.5 text-[13px] font-medium"
        style={{ background: `color-mix(in srgb, ${accent} 16%, var(--bg))`, color: accent }}
      >
        {done ? '✓ Done' : cta}
      </button>
    </div>
  )
}
