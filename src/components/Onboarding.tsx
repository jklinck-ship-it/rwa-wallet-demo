import { useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../store'
import { GUARDIAN_FIRMS, DEFAULT_RECOVERY } from '../seed'
import {
  IconKey,
  IconId,
  IconUsers,
  IconArrowRight,
  IconArrowLeft,
  IconShieldLock,
  IconMoon,
  IconSun,
  IconPlus,
  IconTrash,
  IconMail,
  IconBuildingBank,
} from '@tabler/icons-react'

const STEPS = [
  { key: 'custody', label: 'Self-custody', icon: IconKey },
  { key: 'identity', label: 'Identity', icon: IconId },
  { key: 'recovery', label: 'Recovery', icon: IconUsers },
]

export function Onboarding() {
  const createWallet = useStore((s) => s.createWallet)
  const populate = useStore((s) => s.populate)
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)

  const [step, setStep] = useState(0)
  const [kyc, setKyc] = useState({
    fullName: 'Jane Doe',
    dob: '1987-03-14',
    country: 'Canada',
    idNumber: 'AB 123 456',
    email: 'jane.doe@example.ca',
  })
  const [people, setPeople] = useState<string[]>([...DEFAULT_RECOVERY.people])
  const [firms, setFirms] = useState<string[]>([...DEFAULT_RECOVERY.firms])

  const setPerson = (i: number, v: string) => setPeople(people.map((p, idx) => (idx === i ? v : p)))
  const addPerson = () => setPeople([...people, ''])
  const removePerson = (i: number) => setPeople(people.filter((_, idx) => idx !== i))
  const addFirm = (f: string) => f && !firms.includes(f) && setFirms([...firms, f])
  const removeFirm = (f: string) => setFirms(firms.filter((x) => x !== f))
  const availableFirms = GUARDIAN_FIRMS.filter((f) => !firms.includes(f))

  const finish = () => {
    createWallet(kyc, { people: people.map((p) => p.trim()).filter(Boolean), firms })
    populate()
  }
  const next = () => (step < 2 ? setStep(step + 1) : finish())
  const back = () => setStep((s) => Math.max(0, s - 1))

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-6">
      <header className="flex items-center justify-between py-5">
        <div>
          <div className="font-display text-xl leading-none">The Transactix Unified Ledger</div>
          <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
            money &amp; real-world assets, in your hand
          </div>
        </div>
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: 'var(--bg-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
        >
          {theme === 'light' ? <IconMoon size={17} /> : <IconSun size={17} />}
        </button>
      </header>

      <main className="flex flex-1 items-center">
        <div className="w-full">
          {/* stepper */}
          <div className="mb-7 flex items-center justify-center gap-2">
            {STEPS.map((s, i) => {
              const S = s.icon
              const done = i < step
              const active = i === step
              return (
                <div key={s.key} className="flex items-center gap-2">
                  <div
                    className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors"
                    style={{
                      background: active || done ? 'color-mix(in srgb, var(--maple) 14%, var(--bg))' : 'var(--bg-2)',
                      color: active || done ? 'var(--maple)' : 'var(--text-muted)',
                      border: `1px solid ${active ? 'var(--maple)' : 'var(--border)'}`,
                    }}
                  >
                    <S size={15} /> {s.label}
                  </div>
                  {i < STEPS.length - 1 && (
                    <span style={{ width: 18, height: 1.5, background: 'var(--border-strong)' }} />
                  )}
                </div>
              )
            })}
          </div>

          {/* card */}
          <div
            className="rounded-3xl p-8"
            style={{ background: 'var(--surface)', border: '1px solid var(--border-strong)' }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.25 }}
              >
                {step === 0 && (
                  <div className="text-center">
                    <div
                      className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
                      style={{ background: 'color-mix(in srgb, var(--maple) 14%, var(--surface))', color: 'var(--maple)' }}
                    >
                      <IconShieldLock size={32} />
                    </div>
                    <h2 className="font-display text-2xl">Create a self-custody wallet</h2>
                    <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
                      Your keys are generated on your device and never leave it. No bank, no platform,
                      no custodian holds your assets — only you. You'll appoint trusted guardians next so
                      access can be recovered if a key is ever lost.
                    </p>
                    <div
                      className="mx-auto mt-5 max-w-md rounded-2xl px-4 py-3 text-left text-[13px]"
                      style={{ background: 'var(--bg-2)', color: 'var(--text-muted)' }}
                    >
                      <IconKey size={15} style={{ display: 'inline', verticalAlign: -2, marginRight: 6, color: 'var(--maple)' }} />
                      A new key pair will be created for this device. Only one self-custody wallet can exist
                      at a time.
                    </div>
                    <p className="mx-auto mt-3 max-w-md text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      Prefer not to hold your own keys?{' '}
                      <span style={{ color: 'var(--maple)', fontWeight: 500 }}>
                        Custodial wallets are coming soon as a Transactix offering.
                      </span>
                    </p>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <h2 className="font-display text-2xl">Verify your identity</h2>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                      Basic KYC unlocks regulated asset classes. You stay in control of what's shared later.
                    </p>
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Field label="Full legal name">
                        <input value={kyc.fullName} onChange={(e) => setKyc({ ...kyc, fullName: e.target.value })} style={inputStyle} />
                      </Field>
                      <Field label="Date of birth">
                        <input value={kyc.dob} onChange={(e) => setKyc({ ...kyc, dob: e.target.value })} style={inputStyle} />
                      </Field>
                      <Field label="Country of residence">
                        <input value={kyc.country} onChange={(e) => setKyc({ ...kyc, country: e.target.value })} style={inputStyle} />
                      </Field>
                      <Field label="Government ID number">
                        <input value={kyc.idNumber} onChange={(e) => setKyc({ ...kyc, idNumber: e.target.value })} style={inputStyle} />
                      </Field>
                      <Field label="Email" full>
                        <input value={kyc.email} onChange={(e) => setKyc({ ...kyc, email: e.target.value })} style={inputStyle} />
                      </Field>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h2 className="font-display text-2xl">Set up social recovery</h2>
                    <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                      Appoint guardians who can help restore access if you lose a key. Add as many as you
                      like — trusted people by email, and recovery firms.
                    </p>

                    {/* trusted people */}
                    <div className="mt-5">
                      <span className="mb-2 flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                        <IconMail size={14} /> Trusted people
                      </span>
                      <div className="space-y-2">
                        {people.map((email, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <input
                              value={email}
                              onChange={(e) => setPerson(i, e.target.value)}
                              placeholder="name@email.com"
                              style={inputStyle}
                            />
                            <button
                              onClick={() => removePerson(i)}
                              aria-label="Remove person"
                              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
                              style={{ background: 'var(--bg-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
                            >
                              <IconTrash size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={addPerson}
                        className="mt-2 flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-medium"
                        style={{ color: 'var(--maple)', border: '1px solid var(--border)' }}
                      >
                        <IconPlus size={15} /> Add person
                      </button>
                    </div>

                    {/* recovery firms */}
                    <div className="mt-6">
                      <span className="mb-2 flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                        <IconBuildingBank size={14} /> Recovery firms
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {firms.map((f) => (
                          <span
                            key={f}
                            className="flex items-center gap-2 rounded-full py-1.5 pl-3 pr-2 text-[13px]"
                            style={{ background: 'color-mix(in srgb, var(--maple) 12%, var(--bg))', color: 'var(--maple)', border: '1px solid var(--maple)' }}
                          >
                            {f}
                            <button onClick={() => removeFirm(f)} aria-label={`Remove ${f}`} className="flex h-4 w-4 items-center justify-center">
                              <IconTrash size={13} />
                            </button>
                          </span>
                        ))}
                        {firms.length === 0 && (
                          <span className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                            No firms added.
                          </span>
                        )}
                      </div>
                      {availableFirms.length > 0 && (
                        <select
                          value=""
                          onChange={(e) => addFirm(e.target.value)}
                          className="mt-2"
                          style={{ ...inputStyle, width: 'auto', color: 'var(--text-muted)' }}
                        >
                          <option value="" disabled>
                            + Add a recovery firm…
                          </option>
                          {availableFirms.map((f) => (
                            <option key={f} value={f} style={{ color: 'var(--text)' }}>
                              {f}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* footer */}
            <div className="mt-8 flex items-center justify-between">
              <button
                onClick={back}
                disabled={step === 0}
                className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm disabled:opacity-0"
                style={{ color: 'var(--text-muted)' }}
              >
                <IconArrowLeft size={16} /> Back
              </button>
              <button
                onClick={next}
                className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.03]"
                style={{ background: 'var(--maple)' }}
              >
                {step === 0 ? 'Create wallet' : step === 1 ? 'Continue' : 'Enter the ledger'}
                <IconArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 12,
  padding: '9px 12px',
  fontSize: 14,
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  outline: 'none',
}

function Field({ label, full, children }: { label: string; full?: boolean; children: ReactNode }) {
  return (
    <label className={full ? 'sm:col-span-2' : ''} style={{ display: 'block' }}>
      <span className="mb-1.5 block text-[12px] font-medium uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
        {label}
      </span>
      {children}
    </label>
  )
}
