import { motion } from 'framer-motion'
import { Check, Zap, Crown, Building2, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    period: 'forever',
    description: 'Perfect for trying out ClipCraft AI.',
    icon: Zap,
    iconColor: 'text-blue-400',
    iconBg: 'bg-blue-500/15',
    badge: null,
    features: [
      '3 videos per month',
      '720p export quality',
      'Basic AI captions',
      '15s & 30s clip lengths',
      '500MB storage',
      'Watermarked exports',
    ],
    cta: 'Get Started Free',
    highlighted: false,
    border: 'border-white/[0.08]',
  },
  {
    name: 'Pro',
    price: '$29',
    period: 'per month',
    description: 'For serious creators who publish daily.',
    icon: Crown,
    iconColor: 'text-purple-400',
    iconBg: 'bg-purple-500/20',
    badge: 'Most Popular',
    features: [
      'Unlimited videos',
      '1080p HD export',
      'Advanced AI captions',
      'Priority processing queue',
      'Custom clip durations',
      'Brand templates',
      '50GB storage',
      'No watermarks',
    ],
    cta: 'Start Pro Trial',
    highlighted: true,
    border: 'border-purple-500/40',
  },
  {
    name: 'Business',
    price: '$99',
    period: 'per month',
    description: 'For agencies and growing media teams.',
    icon: Building2,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-500/15',
    badge: null,
    features: [
      'Everything in Pro',
      '4K export quality',
      'Team workspace (10 seats)',
      'API access',
      'Custom integrations',
      'Dedicated support',
      'Unlimited storage',
      'White-label exports',
    ],
    cta: 'Contact Sales',
    highlighted: false,
    border: 'border-white/[0.08]',
  },
]

export default function Pricing() {
  const navigate = useNavigate()

  return (
    <section id="pricing" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/[0.06] to-transparent pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-purple-600/[0.04] blur-[100px] pointer-events-none" />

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
            <Crown className="w-3 h-3" />
            Simple pricing
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight mb-4">
            Start free,{' '}
            <span className="gradient-text">scale as you grow</span>
          </h2>
          <p className="max-w-xl mx-auto text-white/50 text-lg">
            No hidden fees. No per-clip charges. Cancel anytime.
          </p>
        </motion.div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className={`relative rounded-2xl border ${plan.border} overflow-hidden ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-purple-900/30 via-[#0d0d1a] to-[#0d0d1a] shadow-[0_0_60px_rgba(124,58,237,0.2)]'
                  : 'bg-[#0d0d1a]'
              }`}
            >
              {/* Popular badge */}
              {plan.badge && (
                <div className="absolute top-0 left-0 right-0 flex justify-center">
                  <div className="bg-gradient-to-r from-purple-600 to-violet-600 text-white text-xs font-bold px-4 py-1 rounded-b-lg">
                    {plan.badge}
                  </div>
                </div>
              )}

              <div className={`p-8 ${plan.badge ? 'pt-10' : ''}`}>
                {/* Plan header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-10 h-10 rounded-xl ${plan.iconBg} flex items-center justify-center`}>
                    <plan.icon className={`w-5 h-5 ${plan.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-white">{plan.name}</h3>
                    <p className="text-xs text-white/40">{plan.description}</p>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-black text-white">{plan.price}</span>
                    {plan.price !== 'Free' && (
                      <span className="text-white/40 text-sm mb-1">/{plan.period}</span>
                    )}
                    {plan.price === 'Free' && (
                      <span className="text-white/40 text-sm mb-1">{plan.period}</span>
                    )}
                  </div>
                </div>

                {/* CTA */}
                <button
                  onClick={() => navigate('/dashboard')}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm mb-8 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-glow-purple hover:from-purple-500 hover:to-violet-500'
                      : 'glass glass-hover text-white'
                  }`}
                >
                  {plan.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {/* Divider */}
                <div className="border-t border-white/[0.06] mb-6" />

                {/* Features */}
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                        plan.highlighted ? 'bg-purple-500/20' : 'bg-white/[0.05]'
                      }`}>
                        <Check className={`w-2.5 h-2.5 ${plan.highlighted ? 'text-purple-400' : 'text-white/40'}`} />
                      </div>
                      <span className="text-sm text-white/60">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center text-sm text-white/30 mt-8"
        >
          All plans include SSL encryption, 99.9% uptime SLA, and GDPR compliance.
        </motion.p>
      </div>
    </section>
  )
}
