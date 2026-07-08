/**
 * Backend connection config.
 * Override in a local `.env` file with VITE_API_BASE=http://your-host:8000
 */
export const API_BASE: string =
  (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ??
  'http://localhost:8000'

export const WS_BASE: string = API_BASE.replace(/^http/, 'ws')

/** Shape of the JobStatus payload sent by the backend (REST + WebSocket). */
export interface BackendClip {
  id: string
  index: number
  filename: string
  duration: number
  start: number
  end: number
  size_bytes: number
  download_url: string
  stream_url: string
  thumb_url: string
  has_captions: boolean
}

export type BackendPhase =
  | 'queued'
  | 'downloading'
  | 'extracting'
  | 'transcribing'
  | 'generating'
  | 'complete'
  | 'failed'

export interface BackendJobStatus {
  job_id: string
  phase: BackendPhase
  progress: number
  status_text: string
  source_name: string
  source_duration: number | null
  clip_length: number
  orientation: string
  captions: boolean
  clips: BackendClip[]
  error: string | null
}

export function absoluteUrl(path: string): string {
  return path.startsWith('http') ? path : `${API_BASE}${path}`
}
