import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import type { HealthState } from '@/hooks/useBackendHealth'
import { cn } from '@/lib/utils'

const HEALTH_META: Record<HealthState, { dot: string; label: string; pulse: boolean }> = {
  checking: { dot: 'bg-text-muted', label: 'Connecting…', pulse: true },
  ready: { dot: 'bg-success', label: 'Powered by AI', pulse: false },
  'no-ffmpeg': { dot: 'bg-yellow-500', label: 'FFmpeg missing', pulse: false },
  offline: { dot: 'bg-danger', label: 'Backend offline', pulse: false },
}

export default function Header({ health }: { health: HealthState }) {
  const meta = HEALTH_META[health]

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center justify-between"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-[15px] font-semibold tracking-tightish text-text">
          ClipCraft <span className="text-text-secondary font-medium">AI</span>
        </span>
      </div>

      <div
        className="flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5"
        title={
          health === 'no-ffmpeg'
            ? 'The backend is running but FFmpeg is not installed — clip generation will fail until it is.'
            : health === 'offline'
              ? 'Cannot reach the backend API.'
              : undefined
        }
      >
        {health === 'ready' ? (
          <Sparkles className="h-3.5 w-3.5 text-primary-hover" strokeWidth={2} />
        ) : (
          <span className="relative flex h-2 w-2">
            {meta.pulse && (
              <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', meta.dot)} />
            )}
            <span className={cn('relative inline-flex h-2 w-2 rounded-full', meta.dot)} />
          </span>
        )}
        <span className="text-[12px] font-medium text-text-secondary">{meta.label}</span>
      </div>
    </motion.header>
  )
}
