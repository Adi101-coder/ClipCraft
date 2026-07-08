import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, Play, Check, Captions, X } from 'lucide-react'
import type { Clip } from '@/types'
import { formatTimecode } from '@/lib/format'

interface ClipCardProps {
  clip: Clip
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 26 } },
}

export default function ClipCard({ clip }: ClipCardProps) {
  const [downloaded, setDownloaded] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [thumbFailed, setThumbFailed] = useState(false)
  const showThumb = !!clip.thumbUrl && !thumbFailed

  const handleDownload = () => {
    const a = document.createElement('a')
    a.href = clip.downloadUrl
    a.download = `${clip.id}.mp4`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setDownloaded(true)
    window.setTimeout(() => setDownloaded(false), 1600)
  }

  return (
    <>
      <motion.div
        variants={cardVariants}
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="group overflow-hidden rounded-18 border border-border bg-card shadow-soft transition-shadow duration-300 hover:shadow-card-hover"
      >
        {/* Thumbnail preview — click to play */}
        <button
          onClick={() => setPlaying(true)}
          aria-label={`Play clip ${clip.index}`}
          className="relative flex aspect-video w-full items-center justify-center overflow-hidden"
          style={
            showThumb
              ? undefined
              : {
                  background: `linear-gradient(135deg, hsl(${clip.hue} 60% 16%), hsl(${(clip.hue + 40) % 360} 55% 10%))`,
                }
          }
        >
          {showThumb ? (
            <img
              src={clip.thumbUrl}
              alt={`Clip ${clip.index} preview`}
              loading="lazy"
              onError={() => setThumbFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-x-4 bottom-3 flex h-6 items-end gap-[3px] opacity-40">
              {Array.from({ length: 22 }).map((_, i) => (
                <span
                  key={i}
                  className="flex-1 rounded-full bg-white/50"
                  style={{ height: `${20 + Math.abs(Math.sin(i * 0.9 + clip.index)) * 70}%` }}
                />
              ))}
            </div>
          )}

          {/* Contrast scrim so overlays stay readable over any frame */}
          {showThumb && (
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30" />
          )}

          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
            <Play className="h-4 w-4 translate-x-[1px] text-white/90" fill="currentColor" strokeWidth={0} />
          </div>

          <span className="absolute left-2.5 top-2.5 rounded-md bg-black/40 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white/90 backdrop-blur-sm">
            {formatTimecode(clip.duration)}
          </span>

          {clip.hasCaptions && (
            <span
              className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-md bg-primary/85 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm"
              title="Captions burned in"
            >
              <Captions className="h-3 w-3" strokeWidth={2.25} />
              CC
            </span>
          )}
        </button>

        {/* Meta */}
        <div className="flex items-center justify-between gap-2 p-3.5">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold tracking-tightish text-text">Clip {clip.index}</p>
            <p className="mt-0.5 truncate text-[12px] tabular-nums text-text-muted">
              {formatTimecode(clip.start)} – {formatTimecode(clip.end)}
            </p>
          </div>

          <button
            aria-label={`Download clip ${clip.index}`}
            onClick={handleDownload}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[10px] border border-border bg-white/[0.02] text-text-secondary transition-colors duration-200 hover:border-primary/40 hover:bg-primary/10 hover:text-primary-hover"
          >
            {downloaded ? (
              <Check className="h-4 w-4 text-success" strokeWidth={2.5} />
            ) : (
              <Download className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>
      </motion.div>

      {/* Player modal */}
      <AnimatePresence>
        {playing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPlaying(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[420px] overflow-hidden rounded-[18px] border border-border bg-card shadow-card-hover"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-text">Clip {clip.index}</span>
                  <span className="text-[12px] tabular-nums text-text-muted">
                    {formatTimecode(clip.start)} – {formatTimecode(clip.end)}
                  </span>
                </div>
                <button
                  onClick={() => setPlaying(false)}
                  aria-label="Close player"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-white/5 hover:text-text"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <div className="flex items-center justify-center bg-black">
                <video
                  src={clip.streamUrl}
                  poster={clip.thumbUrl || undefined}
                  controls
                  autoPlay
                  className="max-h-[70vh] w-full"
                />
              </div>

              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[12px] text-text-muted">
                  {clip.hasCaptions ? 'Captions burned in' : 'No captions'}
                </span>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-[10px] bg-primary px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={2} />
                  Download
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
