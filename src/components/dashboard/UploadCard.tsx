import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Link2, X, FileVideo, Loader2, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UploadCardProps {
  onUpload: (file: File | string) => void
  isProcessing: boolean
}

export default function UploadCard({ onUpload, isProcessing }: UploadCardProps) {
  const [tab, setTab] = useState<'file' | 'url'>('file')
  const [url, setUrl] = useState('')
  const [dragFile, setDragFile] = useState<File | null>(null)

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) {
      setDragFile(accepted[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': ['.mp4', '.mov', '.avi', '.webm', '.mkv'] },
    maxFiles: 1,
    disabled: isProcessing,
  })

  const handleSubmit = () => {
    if (tab === 'file' && dragFile) onUpload(dragFile)
    else if (tab === 'url' && url) onUpload(url)
  }

  const isYouTube = url.includes('youtube.com') || url.includes('youtu.be')

  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.08] hover:border-white/[0.12] transition-all duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-bold text-white text-lg">Upload Video</h2>
          <p className="text-sm text-white/40 mt-0.5">Upload a file or paste a video URL</p>
        </div>
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-xs text-purple-400 font-medium">AI-Powered</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/[0.04] rounded-xl mb-5 w-fit">
        {(['file', 'url'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
              tab === t ? 'bg-purple-600 text-white shadow-glow-purple' : 'text-white/40 hover:text-white/70'
            )}
          >
            {t === 'file' ? 'Upload File' : 'Paste URL'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'file' ? (
          <motion.div
            key="file"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {dragFile ? (
              <div className="rounded-xl border border-purple-500/30 bg-purple-500/5 p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <FileVideo className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{dragFile.name}</p>
                  <p className="text-xs text-white/40">{(dragFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button
                  onClick={() => setDragFile(null)}
                  className="w-6 h-6 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/40 hover:text-white transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={cn(
                  'relative rounded-xl border-2 border-dashed p-10 text-center transition-all duration-300 cursor-pointer group',
                  isDragActive
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-white/[0.08] hover:border-purple-500/40 hover:bg-white/[0.02]'
                )}
              >
                <input {...getInputProps()} />
                <div className={cn(
                  'w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all duration-300',
                  isDragActive ? 'bg-purple-500/30 scale-110' : 'bg-white/[0.04] group-hover:bg-purple-500/15'
                )}>
                  <Upload className={cn('w-6 h-6 transition-colors', isDragActive ? 'text-purple-300' : 'text-white/30 group-hover:text-purple-400')} />
                </div>
                <p className="font-semibold text-white/70 group-hover:text-white transition-colors mb-1">
                  {isDragActive ? 'Drop your video here' : 'Drag & drop your video'}
                </p>
                <p className="text-sm text-white/30">or <span className="text-purple-400 hover:text-purple-300">browse files</span></p>
                <p className="text-xs text-white/20 mt-3">MP4, MOV, AVI, WebM · Up to 4 hours · Max 10GB</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="url"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="relative">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder:text-white/25 text-sm focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.06] transition-all"
              />
            </div>
            {isYouTube && url && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20"
              >
                <div className="w-5 h-5 rounded bg-red-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-[8px] text-white font-bold">YT</span>
                </div>
                <span className="text-xs text-white/60">YouTube URL detected</span>
              </motion.div>
            )}
            <p className="text-xs text-white/30">Supports YouTube, Vimeo, and Loom links</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={isProcessing || (tab === 'file' ? !dragFile : !url)}
        className={cn(
          'mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300',
          isProcessing || (tab === 'file' ? !dragFile : !url)
            ? 'bg-white/[0.04] text-white/25 cursor-not-allowed'
            : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500 hover:scale-[1.02] shadow-glow-purple active:scale-[0.98]'
        )}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate Clips
          </>
        )}
      </button>
    </div>
  )
}
