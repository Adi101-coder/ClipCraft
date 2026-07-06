import { motion } from 'framer-motion'
import { CheckCircle2, Loader2, Clock } from 'lucide-react'

interface Step {
  label: string
  status: 'pending' | 'active' | 'done'
  progress?: number
}

interface ProgressSectionProps {
  steps: Step[]
  overallProgress: number
}

export default function ProgressSection({ steps, overallProgress }: ProgressSectionProps) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.08]">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-bold text-white">Processing Status</h2>
        <span className="text-sm font-mono text-purple-400 font-bold">{overallProgress}%</span>
      </div>

      {/* Overall progress bar */}
      <div className="h-1.5 rounded-full bg-white/[0.06] mb-6 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${overallProgress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
        />
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, i) => (
          <motion.div
            key={step.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3"
          >
            {/* Status icon */}
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0">
              {step.status === 'done' && (
                <div className="w-7 h-7 rounded-full bg-green-500/15 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                </div>
              )}
              {step.status === 'active' && (
                <div className="w-7 h-7 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                </div>
              )}
              {step.status === 'pending' && (
                <div className="w-7 h-7 rounded-full bg-white/[0.04] flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5 text-white/20" />
                </div>
              )}
            </div>

            {/* Label + progress */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className={`text-sm font-medium ${
                  step.status === 'done' ? 'text-white/60 line-through' :
                  step.status === 'active' ? 'text-white' :
                  'text-white/25'
                }`}>
                  {step.label}
                </span>
                {step.status === 'active' && step.progress !== undefined && (
                  <span className="text-xs text-purple-400 font-mono">{step.progress}%</span>
                )}
                {step.status === 'done' && (
                  <span className="text-xs text-green-400">Done</span>
                )}
              </div>
              {step.status === 'active' && step.progress !== undefined && (
                <div className="h-0.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <motion.div
                    animate={{ width: `${step.progress}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
                  />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
