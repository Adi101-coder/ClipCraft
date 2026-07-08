import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link2, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UrlImportProps {
  onSubmit: (url: string) => void
  disabled?: boolean
}

export default function UrlImport({ onSubmit, disabled }: UrlImportProps) {
  const [url, setUrl] = useState('')
  const trimmed = url.trim()
  const canSubmit = trimmed.length > 0 && !disabled

  const submit = () => {
    if (!canSubmit) return
    onSubmit(trimmed)
  }

  return (
    <div className="mx-auto w-full max-w-[700px]">
      <div className="mb-3 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-text-muted">or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div
        className={cn(
          'flex items-center gap-2 rounded-[14px] border border-border bg-surface/60 py-1.5 pl-4 pr-1.5 transition-colors',
          'focus-within:border-primary/40',
          disabled && 'opacity-50',
        )}
      >
        <Link2 className="h-4 w-4 shrink-0 text-text-muted" strokeWidth={2} />
        <input
          type="url"
          inputMode="url"
          value={url}
          disabled={disabled}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              submit()
            }
          }}
          placeholder="Paste a YouTube link"
          aria-label="YouTube video link"
          className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-text placeholder:text-text-muted focus:outline-none"
        />
        <motion.button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          whileTap={canSubmit ? { scale: 0.96 } : undefined}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[13px] font-semibold transition-all',
            canSubmit
              ? 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-btn-glow hover:-translate-y-0.5'
              : 'cursor-not-allowed bg-white/[0.04] text-text-muted',
          )}
        >
          Import
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.25} />
        </motion.button>
      </div>
    </div>
  )
}
