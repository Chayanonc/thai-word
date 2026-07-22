import Phaser from 'phaser'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { GameSettings, WordEntry } from '../../../types/game'
import { WordGameScene } from '../scenes/WordGameScene'
import { HandTracker } from '../vision/HandTracker'
import { PointerMapper } from '../vision/PointerMapper'
import { PointerSource } from '../vision/PointerSource'
import { PointerSmoother } from '../vision/PointerSmoother'
import { getHandTrackingProfile } from '../vision/handTrackingPerformance'

interface GameHostProps {
  word: WordEntry
  settings: GameSettings
  onWrong: () => void
  onComplete: () => void
  onUseMouse: () => void
}

type CameraStatus = 'demo' | 'requesting' | 'loading-model' | 'ready' | 'no-hand' | 'error'

export function GameHost({ word, settings, onWrong, onComplete, onUseMouse }: GameHostProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pointerRef = useRef(new PointerSource())
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>(
    settings.inputMode === 'mouse' ? 'demo' : 'requesting',
  )
  const [cameraError, setCameraError] = useState('')

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const scene = new WordGameScene({
      word,
      distractorCount: settings.distractorCount,
      hoverDurationMs: settings.hoverDurationMs,
      interactionMode: settings.interactionMode,
      pointer: pointerRef.current,
      onWrong,
      onComplete,
    })
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      transparent: true,
      scene,
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: container.clientWidth,
        height: container.clientHeight,
      },
      render: {
        antialias: true,
        roundPixels: true,
      },
    })

    return () => {
      game.destroy(true)
      pointerRef.current.clear()
    }
  }, [
    onComplete,
    onWrong,
    settings.distractorCount,
    settings.hoverDurationMs,
    settings.interactionMode,
    word,
  ])

  useEffect(() => {
    if (settings.inputMode === 'mouse') {
      setCameraStatus('demo')
      return
    }

    const profile = getHandTrackingProfile(settings.performanceMode)
    const video = videoRef.current
    const container = containerRef.current
    if (!video || !container) return

    let stream: MediaStream | null = null
    let tracker: HandTracker | null = null
    let cancelled = false
    const mapper = new PointerMapper()
    const smoother = new PointerSmoother(profile.smoothingAlpha)

    const startCamera = async () => {
      setCameraStatus('requesting')
      setCameraError('')
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Browser นี้ไม่รองรับการเปิดกล้อง กรุณาใช้ Chrome หรือ Edge')
        }
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: profile.width, max: profile.width },
            height: { ideal: profile.height, max: profile.height },
            facingMode: 'user',
          },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        video.srcObject = stream
        await video.play()
        setCameraStatus('loading-model')

        tracker = new HandTracker(video, {
          onReady: () => setCameraStatus('no-hand'),
          onPoint: (point) => {
            if (!point) {
              pointerRef.current.clear()
              smoother.reset()
              setCameraStatus('no-hand')
              return
            }
            pointerRef.current.set(
              smoother.update(
                mapper.toViewportPoint(
                  point,
                  { width: video.videoWidth, height: video.videoHeight },
                  { width: container.clientWidth, height: container.clientHeight },
                ),
              ),
            )
            setCameraStatus('ready')
          },
          onError: (message) => {
            setCameraError(message)
            setCameraStatus('error')
          },
        }, profile.detectionIntervalMs)
        tracker.start()
      } catch (error) {
        if (cancelled) return
        setCameraError(cameraErrorMessage(error))
        setCameraStatus('error')
      }
    }

    void startCamera()

    return () => {
      cancelled = true
      tracker?.stop()
      stream?.getTracks().forEach((track) => track.stop())
      video.srcObject = null
      pointerRef.current.clear()
    }
  }, [settings.inputMode, settings.performanceMode])

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (settings.inputMode !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerRef.current.set({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
  }

  return (
    <div
      className={`game-stage ${settings.inputMode === 'mouse' ? 'mouse-mode' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => settings.inputMode === 'mouse' && pointerRef.current.clear()}
    >
      <video ref={videoRef} className="camera-video" playsInline muted aria-label="ภาพจากกล้อง" />
      <div className="camera-shade" />
      <div ref={containerRef} className="phaser-container" />

      <div className={`vision-status vision-${cameraStatus}`} role="status">
        {cameraStatus === 'ready'
          ? `${statusLabel.ready} · ${
              settings.interactionMode === 'drag'
                ? 'ชี้ค้างเพื่อจับ แล้วลากไปวาง'
                : 'ชี้ค้างเพื่อเลือกตัวอักษร'
            }`
          : statusLabel[cameraStatus]}
      </div>

      {cameraStatus === 'error' && (
        <div className="camera-error-panel">
          <span aria-hidden="true">📷</span>
          <strong>เปิดกล้องไม่ได้</strong>
          <p>{cameraError}</p>
          <button className="button button-primary" onClick={onUseMouse}>ใช้เมาส์สาธิตแทน</button>
        </div>
      )}
    </div>
  )
}

const statusLabel: Record<CameraStatus, string> = {
  demo: 'โหมดเมาส์สาธิต',
  requesting: 'กำลังขอสิทธิ์กล้อง…',
  'loading-model': 'เปิดกล้องแล้ว · กำลังเตรียม AI…',
  ready: 'พบมือแล้ว',
  'no-hand': 'ยกมือให้อยู่ในภาพกล้อง',
  error: 'กล้องไม่พร้อม',
}

function cameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError') return 'ยังไม่ได้อนุญาตให้เว็บไซต์ใช้กล้อง'
    if (error.name === 'NotFoundError') return 'ไม่พบกล้องที่เชื่อมต่อกับคอมพิวเตอร์'
    if (error.name === 'NotReadableError') return 'กล้องอาจกำลังถูกใช้งานโดยโปรแกรมอื่น'
  }
  return error instanceof Error ? error.message : 'เกิดข้อผิดพลาดขณะเปิดกล้อง'
}
