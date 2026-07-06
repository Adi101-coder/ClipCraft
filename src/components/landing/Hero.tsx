import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Play, ArrowRight, Sparkles, CheckCircle2, Upload, Wand2, Download } from 'lucide-react'
import { useRef } from 'react'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
}

function DashboardMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-4xl mx-auto"
    >
      {/* Glow behind mockup */}
      <div className="absolute -inset-4 bg-gradient-radial from-purple-600/20 via-violet-600/10 to-transparent rounded-3xl blur-3xl" />

      {/* Main mockup window */}
      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-[0_32px_80px_rgba(0,0,0,0.7)] bg-[#0d0d1a]">
        {/* Window chrome */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-[#0a0a16]">
          <div className="w-3 h-3 rounded-full bg-red-500/70" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <div className="w-3 h-3 rounded-full bg-green-500/70" />
          <div className="flex-1 mx-4">
            <div className="max-w-xs mx-auto h-5 rounded-md bg-white/[0.04] flex items-center justify-center">
              <span className="text-[10px] text-white/30 font-mono">app.clipcraft.ai/dashboard</span>
            </div>
          </div>
        </div>

        <div className="flex h-[340px] sm:h-[420px]">
          {/* Sidebar */}
          <div className="w-14 sm:w-48 border-r border-white/[0.06] p-2 sm:p-4 flex flex-col gap-1 bg-[#0a0a16]">
            {['Dashboard', 'Projects', 'Uploads', 'Templates', 'Settings'].map((item, i) => (
              <div
                key={item}
                className={`flex items-center gap-2 px-2 py-2 rounded-lg transition-all ${
                  i === 0
                    ? 'bg-purple-600/20 text-purple-300'
                    : 'text-white/30 hover:text-white/60'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-purple-400' : 'bg-white/20'}`} />
                <span className="hidden sm:block text-xs font-medium">{item}</span>
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 p-4 overflow-hidden">
            {/* Upload area */}
            <div className="mb-4 rounded-xl border border-dashed border-purple-500/30 bg-purple-500/5 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                <Upload className="w-5 h-5 text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/80">podcast_episode_47.mp4</p>
                <div className="mt-1.5 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ delay: 1.5, duration: 2.5, ease: 'easeInOut' }}
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
                  />
                </div>
                <p className="text-[10px] text-white/40 mt-1">Processing...</p>
              </div>
              <div className="text-[10px] font-mono text-purple-400 flex-shrink-0">87%</div>
            </div>

            {/* Timeline / Steps */}
            <div className="mb-4 flex items-center gap-2">
              {['Transcribing', 'Scenes', 'Captions', 'Rendering'].map((step, i) => (
                <div key={step} className="flex items-center gap-1.5">
                  <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium ${
                    i < 3 ? 'bg-purple-500/20 text-purple-300' : 'bg-white/[0.04] text-white/30'
                  }`}>
                    {i < 3 && <CheckCircle2 className="w-2.5 h-2.5" />}
                    <span className="hidden sm:block">{step}</span>
                    <span className="sm:hidden">{i + 1}</span>
                  </div>
                  {i < 3 && <div className="w-3 h-px bg-purple-500/30 hidden sm:block" />}
                </div>
              ))}
            </div>

            {/* Generated clips grid */}
            <p className="text-[10px] text-white/40 font-medium mb-2 uppercase tracking-wider">Generated Clips</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {[
                { dur: '0:28', size: '12MB', ready: true },
                { dur: '0:15', size: '7MB', ready: true },
                { dur: '0:31', size: '14MB', ready: true },
                { dur: '0:22', size: '9MB', ready: false },
              ].map((clip, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.8 + i * 0.15, duration: 0.4 }}
                  className="rounded-xl overflow-hidden border border-white/[0.06] bg-white/[0.03] group cursor-pointer hover:border-purple-500/30 transition-all"
                >
                  <div className="aspect-[9/16] bg-gradient-to-br from-purple-900/40 via-blue-900/30 to-violet-900/40 relative flex items-center justify-center">
                    {clip.ready ? (
                      <Play className="w-4 h-4 text-white/60 group-hover:text-white transition-colors" />
                    ) : (
                      <Wand2 className="w-4 h-4 text-purple-400 animate-pulse" />
                    )}
                    <div className="absolute bottom-1 left-1 text-[8px] text-white/60 font-mono bg-black/50 px-1 rounded">
                      {clip.dur}
                    </div>
                  </div>
                  <div className="px-2 py-1.5 flex items-center justify-between">
                    <span className="text-[9px] text-white/40">{clip.size}</span>
                    {clip.ready && <Download className="w-2.5 h-2.5 text-white/40 group-hover:text-purple-400 transition-colors" />}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* AI captions overlay bottom bar */}
        <div className="border-t border-white/[0.06] px-4 py-3 flex items-center gap-3 bg-[#0a0a16]">
          <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0" />
          <p className="text-xs text-white/50 font-mono flex-1 truncate">
            "...so the key insight here is that compounding growth requires consistency above all else..."
          </p>
          <span className="text-[10px] text-purple-400 font-medium px-2 py-0.5 rounded-md bg-purple-500/10 flex-shrink-0">AI Caption</span>
        </div>
      </div>

      {/* Floating badges */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -left-4 top-1/4 hidden lg:flex items-center gap-2 glass rounded-xl px-3 py-2 shadow-card"
      >
        <div className="w-6 h-6 rounded-lg bg-green-500/20 flex items-center justify-center">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
        </div>
        <div>
          <p className="text-[10px] font-semibold text-white">4 clips ready</p>
          <p className="text-[9px] text-white/40">Just now</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -right-4 top-1/3 hidden lg:flex items-center gap-2 glass rounded-xl px-3 py-2 shadow-card"
      >
        <div className="w-6 h-6 rounded-lg bg-purple-500/20 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
        </div>
        <div>
          <p className="text-[10px] font-semibold text-white">98.7% accuracy</p>
          <p className="text-[9px] text-white/40">AI Captions</p>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Hero() {
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref })
  const y = useTransform(scrollYProgress, [0, 1], [0, 150])

  const platforms = ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'LinkedIn', 'Facebook']

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-purple-600/[0.07] blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] rounded-full bg-blue-600/[0.05] blur-[100px] pointer-events-none" />

      <motion.div style={{ y }} className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          {/* Badge */}
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 mb-6"
          >
            <span className="section-label">
              <Sparkles className="w-3 h-3" />
              AI-Powered Video Repurposing
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6 text-balance"
          >
            Turn One Video Into{' '}
            <span className="gradient-text">Dozens of</span>
            <br />
            <span className="gradient-text">Viral Shorts.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="max-w-2xl mx-auto text-lg sm:text-xl text-white/50 font-medium leading-relaxed mb-8"
          >
            Upload a podcast, webinar, interview, or YouTube video and let AI automatically generate
            captioned, vertical clips in minutes.
          </motion.p>

          {/* Platform pills */}
          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap items-center justify-center gap-2 mb-10"
          >
            {platforms.map((p) => (
              <span key={p} className="text-xs text-white/40 px-3 py-1.5 rounded-full border border-white/[0.06] bg-white/[0.02]">
                {p}
              </span>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-primary px-8 py-4 text-base group"
            >
              Start Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="btn-secondary px-8 py-4 text-base group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center mr-1 group-hover:bg-purple-500/20 transition-colors">
                <Play className="w-3 h-3 text-white ml-0.5" />
              </div>
              Watch Demo
            </button>
          </motion.div>

          {/* Social proof */}
          <motion.div
            custom={5}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex items-center justify-center gap-4 mt-8"
          >
            <div className="flex -space-x-2">
              {['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981'].map((color, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-background"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}99)` }}
                />
              ))}
            </div>
            <p className="text-sm text-white/40">
              <span className="text-white font-semibold">12,000+</span> creators already using ClipCraft
            </p>
          </motion.div>
        </div>

        {/* Dashboard Mockup */}
        <DashboardMockup />
      </motion.div>
    </section>
  )
}
