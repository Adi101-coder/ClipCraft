import { motion } from 'framer-motion'
import { Settings2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ClipSettings {
  clipLength: '15' | '30' | '60' | 'custom'
  customLength: string
  captionStyle: 'tiktok' | 'minimal' | 'podcast' | 'bold'
  captionPosition: 'bottom' | 'center' | 'top'
  resolution: '1080x1920' | '720x1280' | 'original'
  outputFormat: 'mp4' | 'mov'
}

interface SettingsCardProps {
  settings: ClipSettings
  onChange: (s: Partial<ClipSettings>) => void
}

function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div>
      <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
              value === opt.value
                ? 'bg-purple-600 text-white shadow-glow-purple'
                : 'bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-white/80 border border-white/[0.06]'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function SettingsCard({ settings, onChange }: SettingsCardProps) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/[0.08] hover:border-white/[0.12] transition-all duration-300">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-purple-500/15 flex items-center justify-center">
          <Settings2 className="w-4 h-4 text-purple-400" />
        </div>
        <h2 className="font-bold text-white">Clip Settings</h2>
      </div>

      <div className="space-y-5">
        <OptionGroup
          label="Clip Length"
          options={[
            { value: '15', label: '15 sec' },
            { value: '30', label: '30 sec' },
            { value: '60', label: '60 sec' },
            { value: 'custom', label: 'Custom' },
          ]}
          value={settings.clipLength}
          onChange={(v) => onChange({ clipLength: v as ClipSettings['clipLength'] })}
        />

        {settings.clipLength === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <input
              type="number"
              value={settings.customLength}
              onChange={(e) => onChange({ customLength: e.target.value })}
              placeholder="Enter seconds (e.g. 45)"
              className="w-full px-3 py-2 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder:text-white/25 focus:outline-none focus:border-purple-500/50 transition-all"
            />
          </motion.div>
        )}

        <OptionGroup
          label="Caption Style"
          options={[
            { value: 'tiktok', label: 'TikTok' },
            { value: 'minimal', label: 'Minimal' },
            { value: 'podcast', label: 'Podcast' },
            { value: 'bold', label: 'Bold' },
          ]}
          value={settings.captionStyle}
          onChange={(v) => onChange({ captionStyle: v as ClipSettings['captionStyle'] })}
        />

        <OptionGroup
          label="Caption Position"
          options={[
            { value: 'bottom', label: 'Bottom' },
            { value: 'center', label: 'Center' },
            { value: 'top', label: 'Top' },
          ]}
          value={settings.captionPosition}
          onChange={(v) => onChange({ captionPosition: v as ClipSettings['captionPosition'] })}
        />

        <OptionGroup
          label="Resolution"
          options={[
            { value: '1080x1920', label: '1080p' },
            { value: '720x1280', label: '720p' },
            { value: 'original', label: 'Original' },
          ]}
          value={settings.resolution}
          onChange={(v) => onChange({ resolution: v as ClipSettings['resolution'] })}
        />

        <OptionGroup
          label="Output Format"
          options={[
            { value: 'mp4', label: 'MP4' },
            { value: 'mov', label: 'MOV' },
          ]}
          value={settings.outputFormat}
          onChange={(v) => onChange({ outputFormat: v as ClipSettings['outputFormat'] })}
        />
      </div>
    </div>
  )
}
