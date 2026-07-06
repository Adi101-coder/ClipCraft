import { motion } from 'framer-motion'
import { Scissors, Twitter, Github, Linkedin, Youtube } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

const links = {
  Product: ['Features', 'Pricing', 'Changelog', 'Roadmap'],
  Resources: ['Blog', 'Documentation', 'API Reference', 'Status'],
  Company: ['About', 'Careers', 'Press', 'Contact'],
  Legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'GDPR'],
}

const socials = [
  { icon: Twitter, href: '#', label: 'Twitter' },
  { icon: Github, href: '#', label: 'GitHub' },
  { icon: Linkedin, href: '#', label: 'LinkedIn' },
  { icon: Youtube, href: '#', label: 'YouTube' },
]

export default function Footer() {
  const navigate = useNavigate()

  return (
    <footer className="relative border-t border-white/[0.06] pt-16 pb-8 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-t from-purple-950/[0.05] to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-2xl overflow-hidden border border-purple-500/20 bg-gradient-to-r from-purple-900/30 via-violet-900/20 to-blue-900/30 p-8 sm:p-12 mb-16 text-center"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 via-violet-600/5 to-blue-600/10" />
          <h2 className="relative text-3xl sm:text-4xl font-black mb-4 text-balance">
            Start turning your videos into{' '}
            <span className="gradient-text">viral content today</span>
          </h2>
          <p className="relative text-white/50 mb-8 max-w-lg mx-auto">
            Join 12,000+ creators already using ClipCraft AI. No credit card required.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary px-8 py-4 text-base"
          >
            Get Started Free
          </button>
        </motion.div>

        {/* Footer main */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Logo col */}
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">
                Clip<span className="gradient-text">Craft</span>
                <span className="text-purple-400 ml-1 text-sm font-semibold">AI</span>
              </span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed mb-5 max-w-xs">
              The AI-powered platform that turns long-form videos into professional short-form content.
            </p>
            {/* Socials */}
            <div className="flex items-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-lg glass glass-hover flex items-center justify-center text-white/40 hover:text-white transition-colors"
                >
                  <s.icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h3 className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-4">{category}</h3>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-white/50 hover:text-white transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/30">
            © {new Date().getFullYear()} ClipCraft AI. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-white/30">All systems operational</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
