import { useEffect, useState } from 'react'
import { API_BASE } from '@/lib/api'

export type HealthState = 'checking' | 'ready' | 'no-ffmpeg' | 'offline'

export interface BackendHealth {
  state: HealthState
  captions: boolean
  urlImport: boolean
}

interface HealthResponse {
  status: string
  ffmpeg: boolean
  captions: boolean
  url_import?: boolean
}

export function useBackendHealth(pollMs = 15000): BackendHealth {
  const [health, setHealth] = useState<BackendHealth>({
    state: 'checking',
    captions: false,
    urlImport: false,
  })

  useEffect(() => {
    let cancelled = false

    const check = async () => {
      try {
        const controller = new AbortController()
        const timer = window.setTimeout(() => controller.abort(), 4000)
        const res = await fetch(`${API_BASE}/api/health`, { signal: controller.signal })
        window.clearTimeout(timer)
        if (!res.ok) throw new Error('bad status')
        const data = (await res.json()) as HealthResponse
        if (!cancelled) {
          setHealth({
            state: data.ffmpeg ? 'ready' : 'no-ffmpeg',
            captions: !!data.captions,
            urlImport: !!data.url_import,
          })
        }
      } catch {
        if (!cancelled) setHealth({ state: 'offline', captions: false, urlImport: false })
      }
    }

    check()
    const id = window.setInterval(check, pollMs)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [pollMs])

  return health
}
