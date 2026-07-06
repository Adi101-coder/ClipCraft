import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, HelpCircle } from 'lucide-react'

const faqs = [
  {
    q: 'Can I upload YouTube videos directly?',
    a: 'Yes! Simply paste any public YouTube URL and ClipCraft AI will automatically fetch and process the video. We support YouTube, Vimeo, Loom, and direct file uploads (MP4, MOV, AVI, WebM).',
  },
  {
    q: 'Can I choose the clip duration?',
    a: 'Absolutely. You can choose from preset durations (15s, 30s, 60s) or enter any custom duration. You can also generate multiple length variants simultaneously — perfect for A/B testing across platforms.',
  },
  {
    q: 'How accurate are the AI captions?',
    a: 'Our speech recognition achieves 98.7% accuracy on clear audio using the latest Whisper v3 model. Caption accuracy depends on audio quality and background noise. You can always edit captions manually in the clip editor.',
  },
  {
    q: 'How long does processing take?',
    a: 'Processing time depends on video length. A 60-minute podcast typically takes 4–8 minutes to fully process. Pro plan users get priority queue access with 2x faster processing speeds.',
  },
  {
    q: 'What platforms are the clips optimized for?',
    a: 'ClipCraft exports in 9:16 vertical format optimized for TikTok, Instagram Reels, YouTube Shorts, Facebook Reels, and LinkedIn Video. Each platform has recommended aspect ratios, resolutions, and file sizes which we handle automatically.',
  },
  {
    q: 'Can I use my own branding on the clips?',
    a: 'Yes. Pro and Business plans include Brand Templates where you can save your logo, brand colors, fonts, and custom subtitle styles. Every clip will automatically apply your branding.',
  },
  {
    q: 'Is my video data secure?',
    a: 'All videos are encrypted at rest and in transit. We use AWS S3 with AES-256 encryption and automatically delete source files after 30 days. We never share your content with third parties.',
  },
  {
    q: 'Do you offer an API?',
    a: 'Yes, the Business plan includes full API access for integrating ClipCraft into your own workflows, CMS, or media pipeline. API documentation is available in the developer portal.',
  },
]

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      className="border-b border-white/[0.06] last:border-0"
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 py-5 text-left group"
      >
        <span className="font-semibold text-white/80 group-hover:text-white transition-colors text-sm sm:text-base">
          {q}
        </span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 w-6 h-6 rounded-full bg-white/[0.04] flex items-center justify-center group-hover:bg-purple-500/20 transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5 text-white/40 group-hover:text-purple-400 transition-colors" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-white/50 text-sm leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function FAQ() {
  return (
    <section id="faq" className="relative py-28 overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label mb-4 inline-flex">
            <HelpCircle className="w-3 h-3" />
            FAQ
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Common{' '}
            <span className="gradient-text">questions</span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50 text-lg">
            Everything you need to know about ClipCraft AI. Can't find an answer? Email us at hello@clipcraft.ai
          </p>
        </motion.div>

        {/* FAQ list */}
        <div className="glass rounded-2xl px-6 sm:px-8 divide-y-0">
          {faqs.map((faq, i) => (
            <FAQItem key={i} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
