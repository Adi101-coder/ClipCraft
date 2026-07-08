import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import Header from '@/components/Header'
import UploadZone from '@/components/UploadZone'
import UrlImport from '@/components/UrlImport'
import ClipSettings from '@/components/ClipSettings'
import ProcessingView from '@/components/ProcessingView'
import ResultsGrid from '@/components/ResultsGrid'
import { useClipProcessor } from '@/hooks/useClipProcessor'
import { useBackendHealth } from '@/hooks/useBackendHealth'
import type { ClipLength, Orientation } from '@/types'

export default function App() {
  const [clipLength, setClipLength] = useState<ClipLength>(30)
  const [customLength, setCustomLength] = useState(45)
  const [orientation, setOrientation] = useState<Orientation>('portrait')
  const [captions, setCaptions] = useState(false)
  const [leadPhase, setLeadPhase] = useState<'uploading' | 'downloading'>('uploading')
  const health = useBackendHealth()
  const { phase, progress, video, clips, error, downloadAllUrl, start, startUrl, reset } =
    useClipProcessor()

  const handleFile = (file: File) => {
    setLeadPhase('uploading')
    start(file, clipLength, customLength, orientation, captions)
  }

  const handleUrl = (url: string) => {
    setLeadPhase('downloading')
    startUrl(url, clipLength, customLength, orientation, captions)
  }

  const isProcessing =
    phase === 'uploading' ||
    phase === 'downloading' ||
    phase === 'extracting' ||
    phase === 'transcribing' ||
    phase === 'generating'

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Subtle radial glow behind the workspace */}
      <div aria-hidden className="radial-glow pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1100px] flex-col px-6 py-14 sm:py-20">
        <Header health={health.state} />

        <main className="flex flex-1 flex-col justify-center py-10">
          <AnimatePresence mode="wait">
            {/* SETUP + PROCESSING share the title */}
            {phase !== 'complete' && phase !== 'failed' && (
              <motion.div
                key="active"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                {/* Title */}
                <div className="mb-10 text-center sm:mb-12">
                  <h1 className="text-balance text-[40px] font-bold leading-[1.05] tracking-tighter2 text-text sm:text-[52px]">
                    Turn Long Videos
                    <br />
                    Into Perfect Clips
                  </h1>
                  <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-text-secondary">
                    Upload a video. Choose clip duration. Download every clip instantly.
                  </p>
                </div>

                {/* Morph between upload and processing */}
                <div className="w-full">
                  <AnimatePresence mode="wait">
                    {isProcessing ? (
                      <ProcessingView
                        key="processing"
                        phase={phase}
                        progress={progress}
                        video={video}
                        captions={captions}
                        leadPhase={leadPhase}
                      />
                    ) : (
                      <motion.div
                        key="upload"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col gap-4"
                      >
                        <UploadZone onFile={handleFile} />
                        {health.urlImport && <UrlImport onSubmit={handleUrl} />}
                        <ClipSettings
                          value={clipLength}
                          onChange={setClipLength}
                          customValue={customLength}
                          onCustomChange={setCustomLength}
                          orientation={orientation}
                          onOrientationChange={setOrientation}
                          captions={captions}
                          onCaptionsChange={setCaptions}
                          captionsAvailable={health.captions}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* RESULTS */}
            {phase === 'complete' && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <ResultsGrid clips={clips} downloadAllUrl={downloadAllUrl} onReset={reset} />
              </motion.div>
            )}

            {/* FAILED */}
            {phase === 'failed' && (
              <motion.div
                key="failed"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto flex w-full max-w-[700px] flex-col items-center rounded-[22px] border border-danger/25 bg-danger/[0.04] p-10 text-center"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/15">
                  <AlertTriangle className="h-7 w-7 text-danger" strokeWidth={1.75} />
                </div>
                <h2 className="text-[20px] font-semibold tracking-tightish text-text">
                  Something went wrong
                </h2>
                <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-text-secondary">
                  {error ?? 'The video could not be processed.'}
                </p>
                <button
                  onClick={reset}
                  className="mt-7 flex items-center gap-2 rounded-[12px] bg-gradient-to-r from-primary to-primary-hover px-5 py-2.5 text-[14px] font-semibold text-white shadow-btn-glow transition-transform hover:-translate-y-0.5"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={2} />
                  Try again
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
