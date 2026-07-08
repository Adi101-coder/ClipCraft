import { motion, AnimatePresence } from 'framer-motion'
import { RectangleVertical, RectangleHorizontal, Square, Captions } from 'lucide-react'
import type { ClipLength, Orientation } from '@/types'
import { cn } from '@/lib/utils'

interface ClipSettingsProps {
  value: ClipLength
  onChange: (value: ClipLength) => void
  customValue: number
  onCustomChange: (value: number) => void
  orientation: Orientation
  onOrientationChange: (value: Orientation) => void
  captions: boolean
  onCaptionsChange: (value: boolean) => void
  captionsAvailable: boolean
}

const LENGTH_OPTIONS: { label: string; value: ClipLength }[] = [
  { label: '15 Seconds', value: 15 },
  { label: '30 Seconds', value: 30 },
  { label: '60 Seconds', value: 60 },
  { label: 'Custom', value: 'custom' },
]

const ORIENTATION_OPTIONS: { label: string; value: Orientation; icon: typeof Square }[] = [
  { label: 'Portrait', value: 'portrait', icon: RectangleVertical },
  { label: 'Landscape', value: 'landscape', icon: RectangleHorizontal },
  { label: 'Original', value: 'original', icon: Square },
]

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-[13px] font-medium text-text-secondary">{label}</span>
      {children}
    </div>
  )
}

export default function ClipSettings({
  value,
  onChange,
  customValue,
  onCustomChange,
  orientation,
  onOrientationChange,
  captions,
  onCaptionsChange,
  captionsAvailable,
}: ClipSettingsProps) {
  return (
    <div className="mx-auto w-full max-w-[700px]">
      <div className="flex flex-col gap-5 rounded-[18px] border border-border bg-surface/60 p-4 sm:p-5">
        {/* Clip length */}
        <Row label="Clip Length">
          <div role="radiogroup" aria-label="Clip length" className="flex flex-wrap items-center gap-2">
            {LENGTH_OPTIONS.map((option) => {
              const active = value === option.value
              return (
                <button
                  key={option.label}
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange(option.value)}
                  className={cn(
                    'relative rounded-[10px] px-3.5 py-2 text-[13px] font-medium transition-colors duration-200',
                    active ? 'text-text' : 'text-text-secondary hover:text-text',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="clip-length-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-[10px] bg-primary/90 shadow-btn-glow"
                    />
                  )}
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>
        </Row>

        <AnimatePresence initial={false}>
          {value === 'custom' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="relative">
                <input
                  id="custom-length"
                  type="number"
                  min={1}
                  max={600}
                  value={customValue}
                  onChange={(e) => onCustomChange(Math.max(1, Number(e.target.value) || 0))}
                  aria-label="Custom clip duration in seconds"
                  className="w-full rounded-[10px] border border-border bg-card px-3 py-2 pr-16 text-[14px] text-text outline-none transition-colors focus:border-primary/60"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[12px] text-text-muted">
                  seconds
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="h-px bg-border" />

        {/* Orientation */}
        <Row label="Orientation">
          <div role="radiogroup" aria-label="Orientation" className="flex flex-wrap items-center gap-2">
            {ORIENTATION_OPTIONS.map((option) => {
              const active = orientation === option.value
              const Icon = option.icon
              return (
                <button
                  key={option.value}
                  role="radio"
                  aria-checked={active}
                  onClick={() => onOrientationChange(option.value)}
                  className={cn(
                    'relative flex items-center gap-1.5 rounded-[10px] px-3 py-2 text-[13px] font-medium transition-colors duration-200',
                    active ? 'text-text' : 'text-text-secondary hover:text-text',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="orientation-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute inset-0 rounded-[10px] bg-primary/90 shadow-btn-glow"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" strokeWidth={2} />
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>
        </Row>

        <div className="h-px bg-border" />

        {/* Captions */}
        <Row label="Subtitles">
          <button
            role="switch"
            aria-checked={captions}
            aria-label="Burn subtitles into clips"
            disabled={!captionsAvailable}
            onClick={() => onCaptionsChange(!captions)}
            title={captionsAvailable ? undefined : 'Transcription model unavailable on the server.'}
            className={cn(
              'group flex items-center gap-2.5 rounded-[10px] px-1 py-1 transition-opacity',
              !captionsAvailable && 'cursor-not-allowed opacity-40',
            )}
          >
            <span className="flex items-center gap-1.5 text-[13px] font-medium text-text-secondary">
              <Captions className="h-3.5 w-3.5" strokeWidth={2} />
              Burn captions
            </span>
            <span
              className={cn(
                'relative h-5 w-9 rounded-full transition-colors duration-200',
                captions && captionsAvailable ? 'bg-primary' : 'bg-white/10',
              )}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={cn(
                  'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm',
                  captions && captionsAvailable ? 'right-0.5' : 'left-0.5',
                )}
              />
            </span>
          </button>
        </Row>
      </div>
    </div>
  )
}
