import { useCallback, useEffect, useRef, useState } from 'react'
import {
  API_BASE,
  WS_BASE,
  absoluteUrl,
  type BackendJobStatus,
  type BackendPhase,
} from '@/lib/api'
import { formatTimecode } from '@/lib/format'
import type { Clip, ClipLength, Orientation, Phase, UploadedVideo } from '@/types'

const PHASE_MAP: Record<BackendPhase, Phase> = {
  queued: 'extracting',
  downloading: 'downloading',
  extracting: 'extracting',
  transcribing: 'transcribing',
  generating: 'generating',
  complete: 'complete',
  failed: 'failed',
}

function mapClips(status: BackendJobStatus): Clip[] {
  return status.clips.map((c) => ({
    id: c.id,
    index: c.index,
    duration: c.duration,
    start: c.start,
    end: c.end,
    hue: ((c.index - 1) * 47 + 262) % 360,
    downloadUrl: absoluteUrl(c.download_url),
    streamUrl: absoluteUrl(c.stream_url),
    thumbUrl: absoluteUrl(c.thumb_url),
    sizeBytes: c.size_bytes,
    hasCaptions: c.has_captions,
  }))
}

export function useClipProcessor() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState(0)
  const [video, setVideo] = useState<UploadedVideo | null>(null)
  const [clips, setClips] = useState<Clip[]>([])
  const [jobId, setJobId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)
  const xhrRef = useRef<XMLHttpRequest | null>(null)

  const cleanup = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.onmessage = null
      wsRef.current.onerror = null
      wsRef.current.onclose = null
      wsRef.current.close()
      wsRef.current = null
    }
    if (xhrRef.current) {
      xhrRef.current.abort()
      xhrRef.current = null
    }
  }, [])

  useEffect(() => cleanup, [cleanup])

  const reset = useCallback(() => {
    cleanup()
    setPhase('idle')
    setProgress(0)
    setVideo(null)
    setClips([])
    setJobId(null)
    setError(null)
  }, [cleanup])

  const fail = useCallback(
    (message: string) => {
      cleanup()
      setError(message)
      setPhase('failed')
    },
    [cleanup],
  )

  const applyStatus = useCallback(
    (status: BackendJobStatus) => {
      setProgress(status.progress)

      setVideo((prev) => {
        if (!prev) return prev
        const next = { ...prev }
        if (status.source_name) next.name = status.source_name
        if (status.source_duration != null) {
          next.durationLabel = formatTimecode(status.source_duration)
        }
        return next
      })

      if (status.phase === 'complete') {
        setClips(mapClips(status))
        setPhase('complete')
        setProgress(100)
        cleanup()
        return
      }

      if (status.phase === 'failed') {
        fail(status.error ?? 'Processing failed.')
        return
      }

      setPhase(PHASE_MAP[status.phase])
    },
    [cleanup, fail],
  )

  const openSocket = useCallback(
    (id: string) => {
      const ws = new WebSocket(`${WS_BASE}/ws/jobs/${id}`)
      wsRef.current = ws
      ws.onmessage = (evt) => {
        try {
          applyStatus(JSON.parse(evt.data) as BackendJobStatus)
        } catch {
          /* ignore malformed frame */
        }
      }
      ws.onerror = () => {
        // Socket failed after upload; fall back to a one-shot status poll.
        fetch(`${API_BASE}/api/jobs/${id}`)
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((s: BackendJobStatus) => applyStatus(s))
          .catch(() => fail('Lost connection to the server.'))
      }
    },
    [applyStatus, fail],
  )

  const start = useCallback(
    (
      file: File,
      clipLength: ClipLength,
      customLength: number,
      orientation: Orientation,
      captions: boolean,
    ) => {
      cleanup()
      const resolved = clipLength === 'custom' ? Math.max(1, Math.round(customLength)) : clipLength

      setVideo({ name: file.name, size: file.size, durationLabel: '—' })
      setClips([])
      setError(null)
      setJobId(null)
      setPhase('uploading')
      setProgress(0)

      const form = new FormData()
      form.append('file', file)
      form.append('clip_length', String(resolved))
      form.append('orientation', orientation)
      form.append('captions', String(captions))

      const xhr = new XMLHttpRequest()
      xhrRef.current = xhr
      xhr.open('POST', `${API_BASE}/api/upload`)

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100))
        }
      }

      xhr.onerror = () =>
        fail('Could not reach the server. Make sure the backend is running on ' + API_BASE + '.')

      xhr.onload = () => {
        xhrRef.current = null
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const data = JSON.parse(xhr.responseText) as { job_id: string }
            setJobId(data.job_id)
            setPhase('extracting')
            setProgress(0)
            openSocket(data.job_id)
          } catch {
            fail('Received an invalid response from the server.')
          }
        } else {
          let detail = `Upload failed (HTTP ${xhr.status}).`
          try {
            detail = (JSON.parse(xhr.responseText) as { detail?: string }).detail ?? detail
          } catch {
            /* keep default */
          }
          fail(detail)
        }
      }

      xhr.send(form)
    },
    [cleanup, fail, openSocket],
  )

  const startUrl = useCallback(
    (
      url: string,
      clipLength: ClipLength,
      customLength: number,
      orientation: Orientation,
      captions: boolean,
    ) => {
      cleanup()
      const resolved = clipLength === 'custom' ? Math.max(1, Math.round(customLength)) : clipLength

      setVideo({ name: url, size: 0, durationLabel: '—' })
      setClips([])
      setError(null)
      setJobId(null)
      setPhase('downloading')
      setProgress(0)

      fetch(`${API_BASE}/api/import-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          clip_length: resolved,
          orientation,
          captions,
        }),
      })
        .then(async (res) => {
          if (!res.ok) {
            let detail = `Import failed (HTTP ${res.status}).`
            try {
              detail = ((await res.json()) as { detail?: string }).detail ?? detail
            } catch {
              /* keep default */
            }
            throw new Error(detail)
          }
          return res.json() as Promise<{ job_id: string }>
        })
        .then((data) => {
          setJobId(data.job_id)
          openSocket(data.job_id)
        })
        .catch((err: unknown) =>
          fail(err instanceof Error ? err.message : 'Could not start the import.'),
        )
    },
    [cleanup, fail, openSocket],
  )

  const downloadAllUrl = jobId ? `${API_BASE}/api/jobs/${jobId}/download-all` : null

  return { phase, progress, video, clips, jobId, error, downloadAllUrl, start, startUrl, reset }
}
