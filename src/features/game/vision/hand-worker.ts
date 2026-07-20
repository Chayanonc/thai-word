/// <reference lib="webworker" />

import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

const visionWasmUrl = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
const modelUrl =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let landmarker: HandLandmarker | null = null

self.onmessage = async (event: MessageEvent) => {
  if (event.data.type === 'init') {
    try {
      // This worker is an ES module, so MediaPipe must load its module-aware
      // Wasm factory. The classic loader leaves ModuleFactory undefined here.
      const vision = await FilesetResolver.forVisionTasks(visionWasmUrl, true)
      landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: modelUrl },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5,
      })
      self.postMessage({ type: 'ready' })
    } catch (error) {
      self.postMessage({
        type: 'error',
        message: error instanceof Error ? error.message : 'โหลดโมเดลตรวจจับมือไม่สำเร็จ',
      })
    }
    return
  }

  if (event.data.type === 'detect') {
    const frame = event.data.frame as ImageBitmap
    try {
      if (!landmarker) throw new Error('Hand Landmarker ยังไม่พร้อม')
      const result = landmarker.detectForVideo(frame, event.data.timestamp as number)
      const tip = result.landmarks[0]?.[8]
      self.postMessage({
        type: 'result',
        point: tip ? { x: tip.x, y: tip.y } : null,
      })
    } catch (error) {
      self.postMessage({
        type: 'frame-error',
        message: error instanceof Error ? error.message : 'ตรวจจับมือไม่สำเร็จ',
      })
    } finally {
      frame.close()
    }
  }
}
