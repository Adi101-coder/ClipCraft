import { motion } from 'framer-motion'
import {
  MessageSquare, Scissors, Clock, Brain, User, Smartphone,
  Download, Palette
} from 'lucide-react'

const features = [
  {
    icon: MessageSquare,
    title: 'AI Caption Generation',
    description: 'Generate highly accurate subtitles using state-of-the-art speech recognition with 99% accuracy.',
    gradient: 'from-purple-500/20 to-violet-500/10',
    iconColor: 'text-purple-400',
    iconBg: 'bg-purple-500/15',
  },
  {
    icon: Scissors,
    title: 'Auto Clip Generation',
    description: 'Intelligently split long videos into engaging short clips that retain full context.',
    gradient: 'from-blue-500/20 to-cyan-500/10',
    iconColor: 'text-blue-400',
    iconBg: 'bg-blue-500/15',
  },
  {
    icon: Clock,
    title: '15s / 30s / Custom Length',
    description: 'Choose from preset durations or define your own custom clip length for each platform.',
    gradient: 'from-violet-500/20 to-purple-500/10',
    iconColor: 'text-violet-400',
    iconBg: 'bg-violet-500/15',
  },
  {
    icon: Brain,
    title: 'Smart Scene Detection',
    description: 'Avoid awkward cuts mid-sentence. AI detects natural speech pauses and topic transitions.',
    gradient: 'from-pink-500/20 to-rose-500/10',
    iconColor: 'text-pink-400',
    iconBg: 'bg-pink-500/15',
  },
  {
    icon: User,
    title: 'Speaker Tracking',
    description: 'Automatically identify and keep speakers centered in frame for professional-quality output.',
    gradient: 'from-amber-500/20 to-orange-500/10',
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/15',
  },
  {
    icon: Smartphone,
    title: 'Auto Vertical Resize',
    description: 'Instantly convert widescreen landscape videos into 9:16 vertical format for Shorts.',
    gradient: 'from-green-500/20 to-emerald-500/10',
    iconColor: 'text-green-400',
    iconBg: 'bg-green-500/15',
  },
  {
    icon: Download,
    title: 'Export in HD',
    description: 'Download individual clips or the full batch as a ZIP in 720p, 1080p, or 4K quality.',
    gradient: 'from-cyan-500/20 to-blue-500/10',
    iconColor: 'text-cyan-400',
    iconBg: 'bg-cyan-500/15',
  },
  {
    icon: Palette,
    title: 'Brand Templates',
    description: 'Save your fonts, brand colors, logo placement, and subtitle styles for consistent output.',
    gradient: 'from-rose-500/20 to-pink-500/10',
    iconColor: 'text-rose-400',
    iconBg: 'bg-rose-500/15',
  },
]

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function Features() {
  return (
    <section id="features" className="relative py-28 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/[0.03] to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label mb-4 inline-flex">
            <Scissors className="w-3 h-3" />
            Everything you need
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Built for serious{' '}
            <span className="gradient-text">creators</span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50 text-lg">
            Every feature you need to turn raw footage into scroll-stopping content — without touching a timeline editor.
          </p>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              className={`relative group rounded-2xl p-6 border border-white/[0.06] bg-gradient-to-br ${feature.gradient} backdrop-blur-sm overflow-hidden cursor-default
                         hover:border-white/[0.12] hover:shadow-card transition-all duration-300`}
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-white/[0.03] to-transparent" />

              {/* Icon */}
              <div className={`w-10 h-10 rounded-xl ${feature.iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
              </div>

              {/* Content */}
              <h3 className="font-bold text-white text-sm mb-2">{feature.title}</h3>
              <p className="text-white/45 text-sm leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
