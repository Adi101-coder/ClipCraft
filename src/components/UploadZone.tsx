import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UploadZoneProps {
  onFile: (file: File) => void
}

const ACCEPTED = {
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/x-msvideo': ['.avi'],
  'video/x-matroska': ['.mkv'],
}

export default function UploadZone({ onFile }: UploadZoneProps) {
  const [ripple, setRipple] = useState(0)

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (!accepted[0]) return
      setRipple((r) => r + 1)
      // Let the success ripple play before morphing into the process view.
      window.setTimeout(() => onFile(accepted[0]), 320)
    },
    [onFile],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxFiles: 1,
    noClick: true,
    multiple: false,
  })

  return (
    <div
      {...getRootProps({
        role: 'button',
        tabIndex: 0,
        'aria-label': 'Upload a video. Drag and drop or press Enter to browse files.',
        onClick: open,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            open()
          }
        },
      })}
      className="mx-auto w-full max-w-[700px] outline-none"
    >
      <input {...getInputProps()} />

      <motion.div
        layout
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'group relative flex h-[340px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[22px] px-6 text-center transition-colors duration-300',
          'bg-card/70 shadow-card',
          isDragActive ? 'bg-primary/[0.06]' : 'hover:bg-card',
        )}
      >

      {/* Dashed animated border */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 rounded-[22px] border border-dashed transition-all duration-300',
          isDragActive
            ? 'border-primary/70 shadow-glow-primary'
            : 'border-border-strong group-hover:border-primary/40',
        )}
      />

      {/* Drop / success ripple */}
      <AnimatePresence>
        {ripple > 0 && (
          <motion.span
            key={ripple}
            aria-hidden
            initial={{ scale: 0, opacity: 0.5 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="pointer-events-none absolute h-40 w-40 rounded-full bg-primary/25"
          />
        )}
      </AnimatePresence>

      {/* Icon */}
      <motion.div
        animate={
          isDragActive
            ? { y: -6, scale: 1.06 }
            : { y: 0, scale: 1 }
        }
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={cn(
          'mb-6 flex h-[68px] w-[68px] items-center justify-center rounded-2xl transition-colors duration-300',
          isDragActive
            ? 'bg-primary/20 text-primary-hover'
            : 'bg-white/[0.04] text-text-secondary group-hover:text-primary-hover',
        )}
      >
        <UploadCloud className="h-8 w-8" strokeWidth={1.75} />
      </motion.div>

      <h2 className="text-[19px] font-semibold tracking-tightish text-text">
        {isDragActive ? 'Drop to begin' : 'Drag & Drop your video'}
      </h2>
      <p className="mt-1.5 text-[14px] text-text-secondary">
        or <span className="text-primary-hover">click to browse</span>
      </p>

      <div className="mt-7 flex items-center gap-2">
        {['MP4', 'MOV', 'AVI', 'MKV'].map((ext) => (
          <span
            key={ext}
            className="rounded-md border border-border px-2 py-1 text-[11px] font-medium tracking-wide text-text-muted"
          >
            {ext}
          </span>
        ))}
      </div>
      </motion.div>
    </div>
  )
}
