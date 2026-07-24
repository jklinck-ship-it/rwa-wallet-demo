import { motion } from 'framer-motion'
import { IconX } from '@tabler/icons-react'
import type { ReactNode } from 'react'

export function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 flex items-center justify-center p-6 sm:p-10"
      style={{ zIndex: 100, background: 'color-mix(in srgb, var(--text) 45%, transparent)' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl"
        style={{
          maxHeight: '86vh',
          background: 'var(--bg)',
          border: '1px solid var(--border-strong)',
          boxShadow: '0 30px 80px -20px color-mix(in srgb, var(--text) 40%, transparent)',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full transition-colors"
          style={{ background: 'var(--bg-2)', color: 'var(--text-muted)' }}
        >
          <IconX size={18} />
        </button>
        <div className="overflow-y-auto p-7 sm:p-9">{children}</div>
      </motion.div>
    </motion.div>
  )
}
