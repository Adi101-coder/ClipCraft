import { motion } from 'framer-motion'
import { Upload, Cpu, Film, FolderDown, CheckCircle2, ArrowDown } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Video',
    description: 'Drag & drop your video file or paste a YouTube URL directly.',
    details: ['MP4, MOV, AVI supported', 'Up to 4 hours long', 'Paste YouTube / Vimeo link'],
    color: 'from-purple-600 to-violet-600',
    glow: 'rgba(124,58,237,0.3)',
  },
  {
    number: '02',
    icon: Cpu,
    title: 'AI Processing',
    description: 'Our AI analyzes your video — transcribing speech, detecting scenes, and generating subtitles.',
    details: ['Speech recognition', 'Scene detection', 'Subtitle generation'],
    color: 'from-blue-600 to-cyan-600',
    glow: 'rgba(59,130,246,0.3)',
  },
  {
    number: '03',
    icon: Film,
    title: 'Clip Generation',
    description: 'Choose your preferred clip durations and the AI generates all variants simultaneously.',
    details: ['15 second clips', '30 second clips', 'Custom duration'],
    color: 'from-violet-600 to-pink-600',
    glow: 'rgba(139,92,246,0.3)',
  },
  {
    number: '04',
    icon: FolderDown,
    title: 'Download & Share',
    description: 'Preview every clip, make tweaks, and download as individual files or a ZIP archive.',
    details: ['Preview all clips', 'Download individually', 'Bulk ZIP download'],
    color: 'from-green-600 to-emerald-600',
    glow: 'rgba(16,185,129,0.3)',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-950/[0.04] to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20"
        >
          <span className="section-label mb-4 inline-flex">
            <CheckCircle2 className="w-3 h-3" />
            Simple workflow
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            From upload to{' '}
            <span className="gradient-text">viral in 4 steps</span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50 text-lg">
            No complex editors. No wasted hours. Just upload and let AI handle the rest.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical line (desktop) */}
          <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-purple-500/0 via-purple-500/30 to-purple-500/0 -translate-x-1/2" />

          <div className="space-y-16 lg:space-y-0">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: index % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className={`relative lg:grid lg:grid-cols-2 lg:gap-16 items-center ${index % 2 !== 0 ? 'lg:[&>*:first-child]:order-2' : ''}`}
              >
                {/* Content */}
                <div className={`${index % 2 !== 0 ? 'lg:text-right' : ''} mb-8 lg:mb-0`}>
                  <div className="inline-flex items-center gap-3 mb-4">
                    <span className="text-xs font-bold text-white/20 font-mono tracking-widest">STEP {step.number}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black mb-3 text-white">{step.title}</h3>
                  <p className="text-white/50 text-base leading-relaxed mb-4">{step.description}</p>
                  <div className={`flex flex-col gap-2 ${index % 2 !== 0 ? 'lg:items-end' : ''}`}>
                    {step.details.map((detail) => (
                      <div key={detail} className={`flex items-center gap-2 ${index % 2 !== 0 ? 'lg:flex-row-reverse' : ''}`}>
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
                        <span className="text-sm text-white/60">{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card */}
                <div className="relative">
                  {/* Center dot on timeline */}
                  <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full z-10 items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${step.glow.replace('0.3', '0.8')}, ${step.glow})` }}>
                    <div className="w-3 h-3 rounded-full bg-white" />
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] glass p-6 hover:border-white/[0.14] transition-all duration-300 group"
                    style={{ boxShadow: `0 0 60px ${step.glow}` }}>
                    {/* Step number */}
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}>
                        <step.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-xs text-white/30 font-mono font-bold">{step.number}</p>
                        <p className="font-bold text-white">{step.title}</p>
                      </div>
                    </div>

                    {/* Visual indicator */}
                    {index === 0 && (
                      <div className="rounded-xl border border-dashed border-purple-500/30 bg-purple-500/5 p-4 flex items-center justify-center gap-3 text-sm text-white/50">
                        <Upload className="w-4 h-4 text-purple-400" />
                        <span>Drag & Drop or paste YouTube URL</span>
                      </div>
                    )}
                    {index === 1 && (
                      <div className="space-y-2">
                        {['Speech Recognition', 'Scene Detection', 'Subtitle Generation'].map((item, i) => (
                          <div key={item} className="flex items-center gap-3">
                            <motion.div
                              animate={{ width: ['0%', '70%', '100%'][i] + '' }}
                              className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden"
                            >
                              <motion.div
                                initial={{ width: 0 }}
                                whileInView={{ width: ['85%', '60%', '95%'][i] }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.3 + i * 0.2, duration: 1 }}
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-500"
                              />
                            </motion.div>
                            <span className="text-xs text-white/40 w-12 text-right">{['85%', '60%', '95%'][i]}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {index === 2 && (
                      <div className="flex gap-3 justify-center">
                        {['15s', '30s', 'Custom'].map((dur) => (
                          <div key={dur} className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                            dur === '30s' ? 'border-purple-500/50 bg-purple-500/15 text-purple-300' : 'border-white/[0.08] text-white/40'
                          }`}>
                            {dur}
                          </div>
                        ))}
                      </div>
                    )}
                    {index === 3 && (
                      <div className="flex items-center justify-between p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                          <span className="text-sm text-white/70 font-medium">8 clips ready</span>
                        </div>
                        <button className="text-xs font-semibold text-white px-3 py-1.5 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600">
                          Download ZIP
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Arrow between steps (mobile) */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center mt-6">
                    <ArrowDown className="w-5 h-5 text-purple-500/40" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
