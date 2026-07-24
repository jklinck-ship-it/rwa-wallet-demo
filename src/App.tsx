import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useStore } from './store'
import { OrbitalHome } from './components/OrbitalHome'
import { Modal } from './components/Modal'
import { AssetDashboard } from './components/AssetDashboard'
import { DiDPanel } from './components/DiDPanel'
import { Onboarding } from './components/Onboarding'
import { LockScreen } from './components/LockScreen'
import { type AssetId } from './seed'
import { IconMoon, IconSun, IconRefresh } from '@tabler/icons-react'

type View = { kind: 'asset'; id: AssetId } | { kind: 'identity' } | null

export default function App() {
  const theme = useStore((s) => s.theme)
  const toggleTheme = useStore((s) => s.toggleTheme)
  const reset = useStore((s) => s.reset)
  const populated = useStore((s) => s.populated)
  const walletCreated = useStore((s) => s.walletCreated)
  const [view, setView] = useState<View>(null)
  const [unlocked, setUnlocked] = useState(() => localStorage.getItem('ledger-unlocked') === '1')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Soft access-code gate before anything else.
  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />

  // A self-custody wallet must be created (onboarding) before the ledger is shown.
  if (!walletCreated) return <Onboarding />

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6">
      <header className="flex items-center justify-between py-5">
        <div>
          <div className="font-display text-xl leading-none">The Transactix Unified Ledger</div>
          <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
            money &amp; real-world assets, in your hand
          </div>
        </div>
        <div className="flex items-center gap-2">
          {populated && (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px]"
              style={{ background: 'var(--bg-2)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              <IconRefresh size={15} /> Reset
            </button>
          )}
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--bg-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            {theme === 'light' ? <IconMoon size={17} /> : <IconSun size={17} />}
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="w-full">
          <OrbitalHome
            onOpenAsset={(id) => setView({ kind: 'asset', id: id as AssetId })}
            onOpenIdentity={() => setView({ kind: 'identity' })}
          />
        </div>
      </main>

      <AnimatePresence>
        {view && (
          <Modal onClose={() => setView(null)}>
            {view.kind === 'asset' ? <AssetDashboard id={view.id} /> : <DiDPanel />}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}
