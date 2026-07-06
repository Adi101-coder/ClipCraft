import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Download, Trash2, Eye, Check, FolderDown, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Clip {
  id: string
  title: string
  duration: string
  fileSize: string
  thumbnail: string
  selected: boolean
}

interface ClipsGridProps {
  clips: Clip[]
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onDownload: (id: string) => void
  onDownloadAll: () => void
}

const gradients = [
  'from-purple-900/50 via-blue-900/30 to-violet-900/40',
  'from-blue-900/50 via-cyan-900/30 to-blue-900/40',
  'from-violet-900/50 via-purple-900/30 to-indigo-900/40',
  'from-indigo-900/50 via-blue-900/30 to-purple-900/40',
  'from-purple-900/50 via-violet-900/30 to-blue-900/40',
  'from-blue-900/50 via-indigo-900/30 to-violet-900/40',
]

export default function ClipsGrid({ clips, onSelect, onDelete, onDownload, onDownloadAll }: ClipsGridProps) {
  const [previewId, setPreviewId] = useState<string | null>(null)
  const selectedCount = clips.filter((c) => c.selected).length

  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.08]">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="font-bold text-white">Generated Clips</h2>
          <p className="text-sm text-white/40 mt-0.5">{clips.length} clips ready · {selectedCount} selected</p>
        </div>
        <div className="flex items-center gap-2">
          {selectedCount > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => onDownloadAll()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white/80 hover:text-white text-sm font-medium transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Download {selectedCount}
            </motion.button>
          )}
          <button
            onClick={onDownloadAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white text-sm font-semibold hover:from-purple-500 hover:to-violet-500 transition-all shadow-glow-purple hover:scale-105 active:scale-95"
          >
            <FolderDown className="w-3.5 h-3.5" />
            Download All ZIP
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        <AnimatePresence>
          {clips.map((clip, index) => (
            <motion.div
              key={clip.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.06, duration: 0.3 }}
              className={cn(
                'group relative rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer',
                clip.selected
                  ? 'border-purple-500/60 shadow-[0_0_20px_rgba(124,58,237,0.25)]'
                  : 'border-white/[0.06] hover:border-white/[0.14]'
              )}
              onClick={() => onSelect(clip.id)}
            >
              {/* Thumbnail */}
              <div className={`aspect-[9/16] bg-gradient-to-br ${gradients[index % gradients.length]} relative overflow-hidden`}>
                {/* Fake waveform decoration */}
                <div className="absolute bottom-6 left-2 right-2 flex items-end gap-0.5 h-8">
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-white/20 rounded-full"
                      style={{ height: `${20 + Math.sin(i * 0.8 + index) * 60}%` }}
                    />
                  ))}
                </div>

                {/* Play button overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/0 group-hover:bg-white/20 flex items-center justify-center transition-all duration-300 scale-0 group-hover:scale-100">
                    <Play className="w-4 h-4 text-white ml-0.5" />
                  </div>
                </div>

                {/* Duration badge */}
                <div className="absolute bottom-2 left-2 text-[9px] font-mono text-white/80 bg-black/60 px-1.5 py-0.5 rounded">
                  {clip.duration}
                </div>

                {/* AI badge */}
                <div className="absolute top-2 left-2">
                  <div className="flex items-center gap-0.5 bg-purple-500/80 rounded-md px-1.5 py-0.5">
                    <Sparkles className="w-2 h-2 text-white" />
                    <span className="text-[8px] font-bold text-white">AI</span>
                  </div>
                </div>

                {/* Selection checkbox */}
                <div className={cn(
                  'absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200',
                  clip.selected
                    ? 'border-purple-400 bg-purple-500'
                    : 'border-white/30 bg-black/30 opacity-0 group-hover:opacity-100'
                )}>
                  {clip.selected && <Check className="w-2.5 h-2.5 text-white" />}
                </div>
              </div>

              {/* Info bar */}
              <div className="p-2.5 bg-[#0d0d1a]">
                <p className="text-[11px] font-medium text-white/70 truncate mb-1">{clip.title}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/30">{clip.fileSize}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setPreviewId(clip.id) }}
                      className="w-5 h-5 rounded bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-white/50 hover:text-white transition-all"
                    >
                      <Eye className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDownload(clip.id) }}
                      className="w-5 h-5 rounded bg-white/[0.06] hover:bg-purple-500/30 flex items-center justify-center text-white/50 hover:text-purple-400 transition-all"
                    >
                      <Download className="w-2.5 h-2.5" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(clip.id) }}
                      className="w-5 h-5 rounded bg-white/[0.06] hover:bg-red-500/20 flex items-center justify-center text-white/50 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Preview modal */}
      <AnimatePresence>
        {previewId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewId(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative glass rounded-2xl overflow-hidden w-full max-w-sm"
            >
              <div className={`aspect-[9/16] bg-gradient-to-br ${gradients[clips.findIndex(c => c.id === previewId) % gradients.length]} flex items-center justify-center`}>
                <div className="text-center">
                  <Play className="w-12 h-12 text-white/50 mx-auto mb-2" />
                  <p className="text-white/30 text-sm">Preview coming soon</p>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-white text-sm">
                    {clips.find(c => c.id === previewId)?.title}
                  </p>
                  <p className="text-xs text-white/40">
                    {clips.find(c => c.id === previewId)?.duration} · {clips.find(c => c.id === previewId)?.fileSize}
                  </p>
                </div>
                <button
                  onClick={() => { onDownload(previewId); setPreviewId(null) }}
                  className="btn-primary text-xs px-4 py-2"
                >
                  <Download className="w-3 h-3" />
                  Download
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
