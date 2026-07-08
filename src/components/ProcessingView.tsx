import { motion } from 'framer-motion'
import { Loader2, FileVideo } from 'lucide-react'
import type { Phase, UploadedVideo } from '@/types'
import { formatBytes } from '@/lib/format'

type ActivePhase = Extract<
  Phase,
  'uploading' | 'downloading' | 'extracting' | 'transcribing' | 'generating'
>

interface ProcessingViewProps {
  phase: ActivePhase
  progress: number
  video: UploadedVideo | null
  captions: boolean
  leadPhase?: 'uploading' | 'downloading'
}

const PHASE_META: Record<ActivePhase, { title: string; status: string }> = {
  uploading: { title: 'Uploading', status: 'Uploading your video…' },
  downloading: { title: 'Downloading', status: 'Fetching the video from the link…' },
  extracting: { title: 'Extracting Video', status: 'Preparing & analyzing frames…' },
  transcribing: { title: 'Transcribing', status: 'Generating captions with AI…' },
  generating: { title: 'Generating Clips', status: 'Rendering your clips…' },
}

export default function ProcessingView({
  phase,
  progress,
  video,
  captions,
  leadPhase = 'uploading',
}: ProcessingViewProps) {
  const steps: ActivePhase[] = [
    leadPhase,
    'extracting',
    ...(captions ? (['transcribing'] as const) : []),
    'generating',
  ]
  const currentIndex = steps.indexOf(phase)
  const meta = PHASE_META[phase]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="mx-auto flex min-h-[340px] w-full max-w-[700px] flex-col justify-center rounded-[22px] border border-border bg-card/70 p-8 shadow-card sm:p-10"
    >
      {/* File chip */}
      {video && (
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-text-secondary">
            <FileVideo className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium text-text">{video.name}</p>
            <p className="text-[12px] text-text-muted">
              {video.size > 0 ? `${formatBytes(video.size)} · ` : ''}
              {video.durationLabel}
            </p>
          </div>
        </div>
      )}

      {/* Phase heading with spinner */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, ease: 'linear', duration: 0.9 }}
            className="text-primary-hover"
          >
            <Loader2 className="h-[18px] w-[18px]" strokeWidth={2.5} />
          </motion.span>
          <h2 className="text-[20px] font-semibold tracking-tightish text-text">{meta.title}</h2>
        </div>
        <span className="tabular-nums text-[15px] font-semibold text-text-secondary">{progress}%</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
        <motion.div
          animate={{ width: `${progress}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 24 }}
          className="h-full rounded-full bg-gradient-to-r from-primary to-primary-hover"
        />
      </div>

      {/* Status text */}
      <div className="mt-4 flex items-center justify-between">
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-[13px] text-text-secondary"
        >
          {meta.status}
        </motion.p>
        <span className="text-[12px] text-text-muted">
          Step {currentIndex + 1} of {steps.length}
        </span>
      </div>

      {/* Stage dots */}
      <div className="mt-8 flex items-center gap-2">
        {steps.map((_, s) => (
          <div key={s} className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
            <motion.div
              initial={false}
              animate={{
                width: s < currentIndex ? '100%' : s === currentIndex ? `${progress}%` : '0%',
              }}
              transition={{ type: 'spring', stiffness: 120, damping: 24 }}
              className="h-full rounded-full bg-primary/70"
            />
          </div>
        ))}
      </div>
    </motion.div>
  )
}
