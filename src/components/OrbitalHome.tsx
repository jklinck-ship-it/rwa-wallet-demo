import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimationFrame } from 'framer-motion'
import { ASSETS } from '../seed'
import { useStore, isAccessible } from '../store'
import { cadx, cadxCompact } from '../lib/format'
import { Icon } from '../lib/icons'
import { IconLock, IconChevronDown } from '@tabler/icons-react'

const SPEED = (2 * Math.PI) / 88000 // one slow revolution ~88s
const MOON = 78
const CORE = 170

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 900, h: 560 })
  useLayoutEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: e.contentRect.width, h: e.contentRect.height }),
    )
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export function OrbitalHome({
  onOpenAsset,
  onOpenIdentity,
}: {
  onOpenAsset: (id: string) => void
  onOpenIdentity: () => void
}) {
  const populated = useStore((s) => s.populated)
  const idOn = useStore((s) => s.idOn)
  const populate = useStore((s) => s.populate)
  const balances = useStore((s) => s.balances)

  const [stageRef, { w, h }] = useSize<HTMLDivElement>()
  const [rot, setRot] = useState(0)
  const [showSplit, setShowSplit] = useState(false)
  useAnimationFrame((t) => setRot(t * SPEED))

  const liveNav = Object.values(balances).reduce((s, v) => s + (v || 0), 0)

  const [nav, setNav] = useState(0)
  const introDone = useRef(false)
  useEffect(() => {
    if (!populated) {
      setNav(0)
      introDone.current = false
      return
    }
    if (introDone.current) {
      setNav(liveNav) // after the intro count-up, track live balances directly
      return
    }
    let raf = 0
    const start = performance.now()
    const dur = 1500
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setNav(Math.round(liveNav * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
      else introDone.current = true
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [populated, liveNav])

  const cx = w / 2
  const cy = h / 2
  const rx = Math.min(w * 0.4, 420)
  const ry = Math.min(h * 0.36, 230)
  const valueAssets = ASSETS.filter((a) => (balances[a.id] ?? 0) > 0)

  return (
    <div ref={stageRef} className="relative w-full" style={{ height: 'min(72vh, 620px)' }}>
      {/* orbit ring + glow */}
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="var(--orbit)" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={CORE * 0.72} fill="var(--glow)" opacity={0.5} />
      </svg>

      {/* moons */}
      {ASSETS.map((a, i) => {
        const angle = (i * 72 - 90) * (Math.PI / 180) + rot
        const x = cx + rx * Math.cos(angle)
        const y = cy + ry * Math.sin(angle)
        const depth = (Math.sin(angle) + 1) / 2 // 0 back .. 1 front
        const scale = (populated ? 0.92 : 0.8) + depth * 0.16
        const accessible = a.locked ? false : isAccessible(a.id, idOn)
        const interactive = populated && !a.locked && accessible
        const dim = !populated || a.locked || !accessible
        return (
          <motion.button
            key={a.id}
            disabled={!interactive}
            onClick={interactive ? () => onOpenAsset(a.id) : undefined}
            initial={false}
            animate={{ opacity: populated ? 1 : 0.4 }}
            transition={{ delay: populated ? 0.3 + i * 0.12 : 0, duration: 0.5 }}
            whileHover={interactive ? { scale: scale * 1.12 } : undefined}
            className="absolute flex flex-col items-center"
            style={{
              left: x - MOON / 2,
              top: y - MOON / 2,
              width: MOON,
              zIndex: 10 + Math.round(depth * 10),
              transform: `scale(${scale})`,
              cursor: interactive ? 'pointer' : 'not-allowed',
            }}
          >
            <span
              className="flex items-center justify-center rounded-full shadow-sm"
              style={{
                width: MOON,
                height: MOON,
                background: dim ? 'var(--bg-2)' : 'color-mix(in srgb, var(--moon) 22%, var(--surface))',
                border: `1.5px ${a.locked ? 'dashed' : 'solid'} ${dim ? 'var(--border-strong)' : 'var(--moon)'}`,
                // @ts-expect-error custom prop
                '--moon': a.accent,
                color: dim ? 'var(--text-muted)' : 'var(--moon)',
                filter: dim ? 'grayscale(0.5)' : 'none',
              }}
            >
              {a.locked ? <IconLock size={26} stroke={1.6} /> : <Icon name={a.icon} size={30} />}
            </span>
            <span className="mt-2 text-[12px] font-medium" style={{ color: 'var(--text-muted)' }}>
              {a.label}
            </span>
            {populated && !a.locked && accessible && (
              <span className="text-[12px] font-semibold" style={{ color: 'var(--text)' }}>
                {cadxCompact(balances[a.id] ?? 0)}
              </span>
            )}
            {populated && !a.locked && !accessible && (
              <span className="text-[12px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Locked
              </span>
            )}
          </motion.button>
        )
      })}

      {/* central DiD core */}
      <button
        onClick={onOpenIdentity}
        className="absolute flex cursor-pointer flex-col items-center justify-center rounded-full text-center transition-transform hover:scale-[1.03]"
        style={{
          left: cx - CORE / 2,
          top: cy - CORE / 2,
          width: CORE,
          height: CORE,
          zIndex: 30,
          background: 'var(--surface)',
          border: '2.5px solid var(--maple)',
          boxShadow: '0 0 0 8px var(--glow)',
        }}
      >
        <span
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={{ background: 'color-mix(in srgb, var(--maple) 14%, var(--surface))', color: 'var(--maple)' }}
        >
          <Icon name="fingerprint" size={26} />
        </span>
        <span className="mt-2 text-[13px] font-medium" style={{ color: 'var(--maple)' }}>
          Jane's identity
        </span>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          tap to edit
        </span>
      </button>

      {/* NAV + allocation bar — centred, just below the core */}
      {populated && (
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          className="absolute inset-x-0 flex flex-col items-center"
          style={{ top: cy + CORE / 2 + 16, zIndex: 40 }}
        >
          <div
            onMouseEnter={() => setShowSplit(true)}
            onMouseLeave={() => setShowSplit(false)}
            className="flex cursor-default flex-col items-center"
          >
            <span className="font-display leading-none" style={{ fontSize: 38, color: 'var(--gold-deep)' }}>
              ${nav.toLocaleString('en-CA')}
            </span>
            <span className="mt-1 flex items-center gap-1 text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
              CADX · net worth
              <IconChevronDown size={12} style={{ transform: showSplit ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
            </span>

            <AnimatePresence>
              {showSplit && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                  className="mt-3 rounded-2xl p-3.5"
                  style={{
                    width: 290,
                    background: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                    boxShadow: '0 18px 44px -14px color-mix(in srgb, var(--text) 38%, transparent)',
                  }}
                >
                  <div className="mb-3 flex h-2 overflow-hidden rounded-full" style={{ gap: 2 }}>
                    {valueAssets.map((a) => (
                      <span key={a.id} style={{ flex: `${balances[a.id]} 1 0`, background: a.accent }} />
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    {valueAssets.map((a) => (
                      <div key={a.id} className="flex items-center justify-between text-[12px]">
                        <span className="flex items-center gap-2">
                          <span style={{ width: 8, height: 8, borderRadius: 99, background: a.accent }} />
                          <span style={{ color: 'var(--text)' }}>{a.label}</span>
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          {cadx(balances[a.id] ?? 0)} · {Math.round(((balances[a.id] ?? 0) / liveNav) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* populate CTA (empty state) */}
      {!populated && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute inset-x-0 flex flex-col items-center"
          style={{ bottom: 8 }}
        >
          <p className="mb-3 text-sm" style={{ color: 'var(--text-muted)' }}>
            Your wallet is empty. Bring Jane's assets onto the ledger.
          </p>
          <button
            onClick={populate}
            className="rounded-full px-6 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
            style={{ background: 'var(--maple)' }}
          >
            Populate wallet
          </button>
        </motion.div>
      )}
    </div>
  )
}
