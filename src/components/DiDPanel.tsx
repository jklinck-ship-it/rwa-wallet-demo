import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ASSETS, ID_COMPONENTS, DATA_ATTRIBUTES } from '../seed'
import { useStore, isAccessible } from '../store'
import { Icon } from '../lib/icons'
import { IconAlertTriangle, IconFingerprint, IconLock } from '@tabler/icons-react'

export function DiDPanel() {
  const idOn = useStore((s) => s.idOn)
  const dataShared = useStore((s) => s.dataShared)
  const toggleId = useStore((s) => s.toggleId)
  const toggleData = useStore((s) => s.toggleData)
  const guardians = useStore((s) => s.guardians)
  const [blocked, setBlocked] = useState<string | null>(null)

  const onToggle = (id: string) => {
    const res = toggleId(id)
    if (!res.ok && res.reason) {
      setBlocked(res.reason)
      setTimeout(() => setBlocked(null), 4000)
    }
  }

  const valueAssets = ASSETS.filter((a) => !a.locked)
  // Data-sharing consent gates all monetization: off → no earnings, attributes locked.
  const consentOn = idOn['consent']
  const earnings = consentOn
    ? DATA_ATTRIBUTES.filter((d) => dataShared[d.id]).reduce((s, d) => s + d.earns, 0)
    : 0

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ background: 'color-mix(in srgb, var(--maple) 16%, var(--surface))', color: 'var(--maple)' }}
        >
          <IconFingerprint size={26} />
        </div>
        <div>
          <h2 className="font-display text-2xl leading-none">Jane's identity</h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Your identity is the key. Editing it changes what the wallet can hold.
          </p>
        </div>
      </div>

      {/* live gating preview */}
      <div className="mb-5 flex flex-wrap gap-2">
        {valueAssets.map((a) => {
          const ok = isAccessible(a.id, idOn)
          return (
            <div
              key={a.id}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px]"
              style={{
                background: ok ? `color-mix(in srgb, ${a.accent} 16%, var(--bg))` : 'var(--bg-2)',
                border: `1px solid ${ok ? a.accent : 'var(--border-strong)'}`,
                color: ok ? a.accent : 'var(--text-muted)',
                opacity: ok ? 1 : 0.6,
              }}
            >
              {ok ? <Icon name={a.icon} size={15} /> : <IconLock size={14} />}
              {a.label}
            </div>
          )
        })}
      </div>

      <AnimatePresence>
        {blocked && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 flex items-start gap-2 overflow-hidden rounded-xl px-3 py-2.5 text-[13px]"
            style={{ background: 'color-mix(in srgb, #ba7517 16%, var(--bg))', color: 'var(--text)' }}
          >
            <IconAlertTriangle size={16} style={{ color: '#ba7517', flexShrink: 0, marginTop: 1 }} />
            {blocked}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* compliance components */}
        <section>
          <h3 className="mb-2 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            Identity & compliance
          </h3>
          <div className="space-y-2">
            {ID_COMPONENTS.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl px-3 py-2.5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="pr-3">
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    {c.label}
                    {c.locked && <IconLock size={13} style={{ color: 'var(--text-muted)' }} />}
                  </div>
                  <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                    {c.description}
                  </div>
                </div>
                <Switch on={idOn[c.id]} disabled={c.locked} onClick={() => onToggle(c.id)} />
              </div>
            ))}
          </div>
        </section>

        {/* data monetization */}
        <section>
          <h3 className="mb-2 flex items-center justify-between text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
            <span>Your data</span>
            <span style={{ color: 'var(--gold)' }}>+{earnings} CADX / yr</span>
          </h3>
          {!consentOn && (
            <div
              className="mb-2 rounded-xl px-3 py-2 text-[12px]"
              style={{ background: 'var(--bg-2)', color: 'var(--text-muted)' }}
            >
              Data-sharing consent is off — all sharing is paused and earnings are $0.
            </div>
          )}
          <div className="space-y-2" style={{ opacity: consentOn ? 1 : 0.5 }}>
            {DATA_ATTRIBUTES.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl px-3 py-2.5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="pr-3">
                  <div className="text-sm font-medium">{d.label}</div>
                  <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                    {!consentOn
                      ? 'Sharing paused'
                      : dataShared[d.id]
                        ? `Shared with ${d.consumer} · +${d.earns} CADX/yr`
                        : 'Private'}
                  </div>
                </div>
                <Switch on={consentOn && dataShared[d.id]} disabled={!consentOn} onClick={() => toggleData(d.id)} />
              </div>
            ))}
          </div>

          {guardians && (
            <div className="mt-4">
              <h3 className="mb-2 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                Social recovery
              </h3>
              <div className="space-y-2 rounded-xl px-3 py-2.5 text-[13px]" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                {guardians.people.length > 0 && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      Trusted people
                    </div>
                    {guardians.people.map((p) => (
                      <div key={p}>{p}</div>
                    ))}
                  </div>
                )}
                {guardians.firms.length > 0 && (
                  <div>
                    <div className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      Recovery firms
                    </div>
                    {guardians.firms.map((f) => (
                      <div key={f}>{f}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function Switch({ on, disabled, onClick }: { on: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      aria-pressed={on}
      disabled={disabled}
      className="relative h-6 w-11 flex-shrink-0 rounded-full transition-colors"
      style={{
        background: on ? 'var(--maple)' : 'var(--border-strong)',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <motion.span
        layout
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white"
        style={{ left: on ? 22 : 2 }}
      />
    </button>
  )
}
