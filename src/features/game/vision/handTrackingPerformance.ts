import type { PerformanceMode } from '../../../types/game'

export interface HandTrackingProfile {
  width: number
  height: number
  detectionIntervalMs: number
  smoothingAlpha: number
}

const profiles: Record<PerformanceMode, HandTrackingProfile> = {
  smooth: {
    width: 640,
    height: 360,
    detectionIntervalMs: 50,
    smoothingAlpha: 0.55,
  },
  quality: {
    width: 1280,
    height: 720,
    detectionIntervalMs: 34,
    smoothingAlpha: 0.42,
  },
}

export function getHandTrackingProfile(mode: unknown): HandTrackingProfile {
  return mode === 'quality' ? profiles.quality : profiles.smooth
}
