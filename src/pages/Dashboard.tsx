import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Search, Plus, TrendingUp, Film, Clock, Download } from 'lucide-react'
import { toast } from 'sonner'
import Sidebar from '@/components/dashboard/Sidebar'
import UploadCard from '@/components/dashboard/UploadCard'
import SettingsCard from '@/components/dashboard/SettingsCard'
import ProgressSection from '@/components/dashboard/ProgressSection'
import ClipsGrid, { type Clip } from '@/components/dashboard/ClipsGrid'

interface ClipSettings {
  clipLength: '15' | '30' | '60' | 'custom'
  customLength: string
  captionStyle: 'tiktok' | 'minimal' | 'podcast' | 'bold'
  captionPosition: 'bottom' | 'center' | 'top'
  resolution: '1080x1920' | '720x1280' | 'original'
  outputFormat: 'mp4' | 'mov'
}

const MOCK_CLIPS: Clip[] = [
  { id: '1', title: 'Key Insight #1', duration: '0:28', fileSize: '12.4 MB', thumbnail: '', selected: false },
  { id: '2', title: 'Best Quote Moment', duration: '0:15', fileSize: '6.8 MB', thumbnail: '', selected: false },
  { id: '3', title: 'Viral Hook Clip', duration: '0:31', fileSize: '14.2 MB', thumbnail: '', selected: false },
  { id: '4', title: 'Actionable Tip', duration: '0:22', fileSize: '9.1 MB', thumbnail: '', selected: false },
  { id: '5', title: 'Story Highlight', duration: '0:19', fileSize: '8.3 MB', thumbnail: '', selected: false },
  { id: '6', title: 'Intro Hook', duration: '0:14', fileSize: '5.9 MB', thumbnail: '', selected: false },
  { id: '7', title: 'Expert Opinion', duration: '0:27', fileSize: '11.7 MB', thumbnail: '', selected: false },
  { id: '8', title: 'Call to Action', duration: '0:11', fileSize: '4.5 MB', thumbnail: '', selected: false },
]

const PROCESSING_STEPS = [
  { label: 'Uploading', key: 0 },
  { label: 'Transcribing audio', key: 1 },
  { label: 'Generating captions', key: 2 },
  { label: 'Rendering clips', key: 3 },
  { label: 'Completed', key: 4 },
]

const STATS = [
  { label: 'Videos Processed', value: '47', icon: Film, color: 'text-purple-400', bg: 'bg-purple-500/15' },
  { label: 'Clips Generated', value: '312', icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/15' },
  { label: 'Hours Saved', value: '89', icon: Clock, color: 'text-green-400', bg: 'bg-green-500/15' },
  { label: 'Total Downloads', value: '1.2K', icon: Download, color: 'text-amber-400', bg: 'bg-amber-500/15' },
]

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState(-1)
  const [stepProgress, setStepProgress] = useState(0)
  const [clips, setClips] = useState<Clip[]>([])
  const [showClips, setShowClips] = useState(false)

  const [settings, setSettings] = useState<ClipSettings>({
    clipLength: '30',
    customLength: '',
    captionStyle: 'tiktok',
    captionPosition: 'bottom',
    resolution: '1080x1920',
    outputFormat: 'mp4',
  })

  const steps = PROCESSING_STEPS.map((s, i) => ({
    label: s.label,
    status: (i < processingStep ? 'done' : i === processingStep ? 'active' : 'pending') as 'done' | 'active' | 'pending',
    progress: i === processingStep ? stepProgress : undefined,
  }))

  const overallProgress = processingStep < 0 ? 0 :
    processingStep >= PROCESSING_STEPS.length ? 100 :
    Math.round((processingStep / PROCESSING_STEPS.length) * 100 + stepProgress / PROCESSING_STEPS.length)

  const handleUpload = (_file: File | string) => {
    setIsProcessing(true)
    setProcessingStep(0)
    setStepProgress(0)
    setShowClips(false)
    setClips([])

    toast.success('Video received! Processing started.', { icon: '🎬' })

    let step = 0
    let progress = 0

    const interval = setInterval(() => {
      progress += 8 + Math.random() * 12
      if (progress >= 100) {
        progress = 0
        step++
        if (step >= PROCESSING_STEPS.length) {
          clearInterval(interval)
          setProcessingStep(PROCESSING_STEPS.length)
          setIsProcessing(false)
          setClips(MOCK_CLIPS)
          setShowClips(true)
          toast.success('8 clips generated successfully!', { icon: '✨' })
          return
        }
        setProcessingStep(step)
      }
      setStepProgress(Math.min(Math.round(progress), 99))
    }, 300)
  }

  const handleSelect = (id: string) => {
    setClips((prev) => prev.map((c) => c.id === id ? { ...c, selected: !c.selected } : c))
  }

  const handleDelete = (id: string) => {
    setClips((prev) => prev.filter((c) => c.id !== id))
    toast.success('Clip deleted')
  }

  const handleDownload = (id: string) => {
    const clip = clips.find((c) => c.id === id)
    if (clip) toast.success(`Downloading ${clip.title}...`, { icon: '⬇️' })
  }

  const handleDownloadAll = () => {
    toast.success('Preparing ZIP download...', { icon: '📦' })
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] bg-[#0a0a16]/50 backdrop-blur-xl flex-shrink-0">
          <div>
            <h1 className="font-bold text-white text-lg">Dashboard</h1>
            <p className="text-xs text-white/30">Welcome back, John 👋</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
              <input
                type="text"
                placeholder="Search projects..."
                className="pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-purple-500/40 w-52 transition-all"
              />
            </div>
            <button className="relative w-9 h-9 rounded-xl glass glass-hover flex items-center justify-center">
              <Bell className="w-4 h-4 text-white/50" />
              <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-purple-500" />
            </button>
            <button className="btn-primary py-2 px-4 text-sm">
              <Plus className="w-3.5 h-3.5" />
              New Project
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-4 border border-white/[0.06] hover:border-white/[0.1] transition-all"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                  <span className="text-xs text-white/40">{stat.label}</span>
                </div>
                <p className="text-2xl font-black text-white">{stat.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Main two-col layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left col: upload + settings */}
            <div className="lg:col-span-1 space-y-5">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                <UploadCard onUpload={handleUpload} isProcessing={isProcessing} />
              </motion.div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                <SettingsCard settings={settings} onChange={(s) => setSettings((prev: ClipSettings) => ({ ...prev, ...s }))} />
              </motion.div>
            </div>

            {/* Right col: progress + clips */}
            <div className="lg:col-span-2 space-y-5">
              {(isProcessing || processingStep >= 0) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <ProgressSection steps={steps} overallProgress={overallProgress} />
                </motion.div>
              )}

              {showClips && clips.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <ClipsGrid
                    clips={clips}
                    onSelect={handleSelect}
                    onDelete={handleDelete}
                    onDownload={handleDownload}
                    onDownloadAll={handleDownloadAll}
                  />
                </motion.div>
              )}

              {!isProcessing && processingStep < 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="glass rounded-2xl p-12 border border-white/[0.06] flex flex-col items-center justify-center text-center"
                >
                  <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4">
                    <Film className="w-8 h-8 text-purple-400/50" />
                  </div>
                  <h3 className="font-bold text-white/50 mb-2">No clips yet</h3>
                  <p className="text-sm text-white/25 max-w-xs">
                    Upload a video on the left to start generating viral short-form clips with AI.
                  </p>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
