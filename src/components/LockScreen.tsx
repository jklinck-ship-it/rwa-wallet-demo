import { useState } from 'react'
import { motion } from 'framer-motion'
import { IconLock } from '@tabler/icons-react'

// Soft client-side gate. Base64 to keep it out of a casual source grep — not real security.
const CODE = atob('dHJhbnNhY3RpeDIwMjY=')

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState(false)

  const submit = () => {
    if (val.trim() === CODE) {
      localStorage.setItem('ledger-unlocked', '1')
      onUnlock()
    } else {
      setErr(true)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm text-center"
      >
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: 'color-mix(in srgb, var(--maple) 14%, var(--surface))', color: 'var(--maple)' }}
        >
          <IconLock size={30} />
        </div>
        <h1 className="font-display text-2xl">The Transactix Unified Ledger</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          This preview is private. Enter your access code to continue.
        </p>

        <motion.div animate={err ? { x: [0, -8, 8, -6, 6, 0] } : {}} transition={{ duration: 0.4 }} className="mt-6">
          <input
            type="password"
            value={val}
            autoFocus
            onChange={(e) => {
              setVal(e.target.value)
              setErr(false)
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Access code"
            className="w-full rounded-xl px-4 py-2.5 text-center text-sm outline-none"
            style={{
              background: 'var(--surface)',
              border: `1px solid ${err ? 'var(--maple)' : 'var(--border-strong)'}`,
              color: 'var(--text)',
            }}
          />
        </motion.div>
        {err && (
          <p className="mt-2 text-[13px]" style={{ color: 'var(--maple)' }}>
            Incorrect code. Try again.
          </p>
        )}

        <button
          onClick={submit}
          className="mt-4 w-full rounded-xl py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02]"
          style={{ background: 'var(--maple)' }}
        >
          Unlock
        </button>
      </motion.div>
    </div>
  )
}
