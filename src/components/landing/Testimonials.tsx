import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Alex Rivera',
    handle: '@alexcreates',
    role: 'Podcast Creator — 480K subscribers',
    avatar: 'AR',
    avatarColor: 'from-purple-500 to-violet-600',
    content:
      'ClipCraft AI turned my 2-hour podcast episodes into 40+ viral TikToks in under 10 minutes. My follower count tripled in 3 months. This is genuinely magic.',
    rating: 5,
    platform: 'TikTok Creator',
  },
  {
    name: 'Sarah Chen',
    handle: '@sarahmarkets',
    role: 'Finance YouTuber — 1.2M subscribers',
    avatar: 'SC',
    avatarColor: 'from-blue-500 to-cyan-600',
    content:
      'I was spending 6 hours every week cutting Reels manually. ClipCraft cut that to 15 minutes and the clips actually perform better because the AI picks the best moments.',
    rating: 5,
    platform: 'YouTube Creator',
  },
  {
    name: 'Marcus Thompson',
    handle: '@marcusfitness',
    role: 'Fitness Coach — 890K followers',
    avatar: 'MT',
    avatarColor: 'from-green-500 to-emerald-600',
    content:
      'The speaker tracking feature is unreal — it keeps me centered in every single clip. The captions are so accurate my audience actually says they prefer watching with sound off.',
    rating: 5,
    platform: 'Instagram Creator',
  },
  {
    name: 'Priya Nair',
    handle: '@priyatech',
    role: 'Tech Content Creator — 320K subs',
    avatar: 'PN',
    avatarColor: 'from-violet-500 to-purple-600',
    content:
      'I publish daily content across 5 platforms. ClipCraft is the only reason that\'s even possible. The brand templates save me hours — my clips are always on-brand automatically.',
    rating: 5,
    platform: 'LinkedIn Thought Leader',
  },
  {
    name: 'Jordan Blake',
    handle: '@jordanventures',
    role: 'Startup Founder & Speaker',
    avatar: 'JB',
    avatarColor: 'from-amber-500 to-orange-600',
    content:
      'We use ClipCraft to repurpose investor pitch recordings and keynotes. It\'s an incredible distribution tool — one recording becomes 20+ pieces of content automatically.',
    rating: 5,
    platform: 'Business Content',
  },
  {
    name: 'Luna Williams',
    handle: '@lunawellness',
    role: 'Wellness Creator — 650K followers',
    avatar: 'LW',
    avatarColor: 'from-rose-500 to-pink-600',
    content:
      'Switching from manual editing to ClipCraft was the best decision I made this year. The AI captions alone are worth it — my engagement jumped 40% in the first month.',
    rating: 5,
    platform: 'Instagram & TikTok',
  },
]

export default function Testimonials() {
  return (
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-950/[0.04] to-transparent pointer-events-none" />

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
            <Star className="w-3 h-3 fill-current" />
            Loved by creators
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Trusted by{' '}
            <span className="gradient-text">12,000+ creators</span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50 text-lg">
            From solo podcasters to enterprise media teams — see what people are saying.
          </p>
        </motion.div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t, index) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08, duration: 0.5 }}
              className="glass rounded-2xl p-6 hover:border-white/[0.12] transition-all duration-300 group relative overflow-hidden"
            >
              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-purple-500/[0.04] to-transparent" />

              {/* Quote icon */}
              <Quote className="w-6 h-6 text-purple-500/30 mb-4" />

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>

              {/* Content */}
              <p className="text-white/65 text-sm leading-relaxed mb-6 relative z-10">
                "{t.content}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 relative z-10">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.avatarColor} flex items-center justify-center flex-shrink-0 text-xs font-bold text-white`}>
                  {t.avatar}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white text-sm">{t.name}</p>
                    <span className="text-[10px] text-white/30">{t.handle}</span>
                  </div>
                  <p className="text-xs text-white/40 truncate">{t.role}</p>
                </div>
              </div>

              {/* Platform badge */}
              <div className="absolute top-4 right-4">
                <span className="text-[10px] text-white/30 px-2 py-1 rounded-md bg-white/[0.03] border border-white/[0.06]">
                  {t.platform}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
