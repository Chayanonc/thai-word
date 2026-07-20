export interface NormalizedPoint {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export class PointerMapper {
  toViewportPoint(
    point: NormalizedPoint,
    video: Size,
    viewport: Size,
    mirrored = true,
  ): NormalizedPoint {
    if (!video.width || !video.height || !viewport.width || !viewport.height) {
      return { x: 0, y: 0 }
    }

    const scale = Math.max(viewport.width / video.width, viewport.height / video.height)
    const renderedWidth = video.width * scale
    const renderedHeight = video.height * scale
    const offsetX = (viewport.width - renderedWidth) / 2
    const offsetY = (viewport.height - renderedHeight) / 2
    const videoX = (mirrored ? 1 - point.x : point.x) * video.width

    return {
      x: offsetX + videoX * scale,
      y: offsetY + point.y * video.height * scale,
    }
  }
}
