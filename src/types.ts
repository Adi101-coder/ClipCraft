export type Phase =
  | 'idle'
  | 'uploading'
  | 'downloading'
  | 'extracting'
  | 'transcribing'
  | 'generating'
  | 'complete'
  | 'failed'

export type ClipLength = 15 | 30 | 60 | 'custom'

export type Orientation = 'portrait' | 'landscape' | 'original'

export interface Clip {
  id: string
  index: number
  duration: number
  start: number
  end: number
  hue: number
  downloadUrl: string
  streamUrl: string
  thumbUrl: string
  sizeBytes: number
  hasCaptions: boolean
}

export interface UploadedVideo {
  name: string
  size: number
  durationLabel: string
}
