import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Download, RotateCcw } from 'lucide-react'
import type { Clip } from '@/types'
import ClipCard from './ClipCard'

interface ResultsGridProps {
  clips: Clip[]
  downloadAllUrl: string | null
  onReset: () => void
}

function triggerDownload(url: string, filename?: string) {
  const a = document.createElement('a')
  a.href = url
  if (filename) a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
}

export default function ResultsGrid({ clips, downloadAllUrl, onReset }: ResultsGridProps) {
  const [downloadingAll, setDownloadingAll] = useState<'idle' | 'busy' | 'done'>('idle')

  const handleDownloadAll = () => {
    if (!downloadAllUrl) return
    setDownloadingAll('busy')
    triggerDownload(downloadAllUrl)
    window.setTimeout(() => setDownloadingAll('done'), 900)
    window.setTimeout(() => setDownloadingAll('idle'), 2600)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 26 }}
      className="mx-auto w-full max-w-[1100px]"
    >
      {/* Header row */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 20, delay: 0.1 }}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-success/15"
          >
            <Check className="h-4 w-4 text-success" strokeWidth={3} />
          </motion.span>
          <h2 className="text-[16px] font-semibold tracking-tightish text-text">
            {clips.length} clips ready
          </h2>
        </div>

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 rounded-[10px] border border-border px-3 py-1.5 text-[13px] font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
          New video
        </button>
      </div>

      {/* Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {clips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} />
        ))}
      </motion.div>

      {/* Download all */}
      <motion.button
        onClick={handleDownloadAll}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        className="mt-8 flex w-full items-center justify-center gap-2.5 overflow-hidden rounded-[14px] bg-gradient-to-r from-primary to-primary-hover py-4 text-[15px] font-semibold text-white shadow-btn-glow transition-shadow hover:shadow-[0_10px_44px_rgba(124,58,237,0.5)]"
      >
        {downloadingAll === 'done' ? (
          <>
            <Check className="h-[18px] w-[18px]" strokeWidth={2.5} />
            Downloaded {clips.length} clips
          </>
        ) : downloadingAll === 'busy' ? (
          <>
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, ease: 'linear', duration: 0.9 }}
              className="flex"
            >
              <Download className="h-[18px] w-[18px]" strokeWidth={2} />
            </motion.span>
            Packaging…
          </>
        ) : (
          <>
            <Download className="h-[18px] w-[18px]" strokeWidth={2} />
            Download All Clips
          </>
        )}
      </motion.button>
    </motion.section>
  )
}
