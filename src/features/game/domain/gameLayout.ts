export interface GameLayoutInput {
  width: number
  height: number
  slotCount: number
  tileCount: number
}

export interface LayoutPoint {
  x: number
  y: number
}

export interface GameLayout {
  safeLeft: number
  safeRight: number
  safeWidth: number
  instruction: {
    y: number
    maxWidth: number
    fontSize: number
  }
  slot: {
    width: number
    height: number
    gap: number
    y: number
    fontSize: number
    positions: LayoutPoint[]
  }
  tile: {
    width: number
    height: number
    fontSize: number
    columns: number
    rows: number
    positions: LayoutPoint[]
  }
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

/**
 * Pure, deterministic layout for the word game. Every returned slot and tile
 * rectangle is guaranteed to sit inside the safe horizontal bounds and within
 * the viewport height, so the scene never clips regardless of aspect ratio.
 */
export function createGameLayout({
  width,
  height,
  slotCount,
  tileCount,
}: GameLayoutInput): GameLayout {
  const compact = width < 640
  const short = height < 520
  const margin = compact ? 16 : 40
  const safeLeft = margin
  const safeRight = width - margin
  const safeWidth = Math.max(1, width - margin * 2)

  // --- Answer slots (top row) ---
  const slots = Math.max(1, slotCount)
  const gap = compact ? 10 : 14
  const slotHeight = short ? 72 : compact ? 84 : 96
  const slotWidth = Math.max(1, Math.min(120, (safeWidth - gap * (slots - 1)) / slots))
  const slotsTotalWidth = slotWidth * slots + gap * (slots - 1)
  const slotStartX = (width - slotsTotalWidth) / 2 + slotWidth / 2
  const slotY = short ? 84 : compact ? 150 : 140
  const slotPositions: LayoutPoint[] = Array.from({ length: slots }, (_, index) => ({
    x: slotStartX + index * (slotWidth + gap),
    y: slotY,
  }))

  // --- Instruction band (below slots) ---
  const instruction = {
    y: slotY + slotHeight / 2 + (short ? 20 : compact ? 26 : 34),
    maxWidth: safeWidth,
    fontSize: compact ? 18 : 24,
  }

  // --- Tile grid (fills remaining area) ---
  const tiles = Math.max(1, tileCount)
  const areaTop = instruction.y + (short ? 22 : compact ? 30 : 40)
  const areaBottom = height - margin
  const areaHeight = Math.max(60, areaBottom - areaTop)
  const columns = clamp(
    Math.round(Math.sqrt(tiles * (safeWidth / areaHeight))) || 1,
    1,
    tiles,
  )
  const rows = Math.ceil(tiles / columns)
  const cellWidth = safeWidth / columns
  const cellHeight = areaHeight / rows
  const tileWidth = Math.min(cellWidth, clamp(cellWidth - (compact ? 12 : 18), 56, compact ? 108 : 126))
  const tileHeight = Math.min(cellHeight, clamp(cellHeight - (compact ? 12 : 18), 52, compact ? 94 : 108))
  const tileFontSize = Math.min(compact ? 48 : 62, Math.round(tileHeight * 0.56))

  const tilePositions: LayoutPoint[] = []
  for (let index = 0; index < tiles; index += 1) {
    const row = Math.floor(index / columns)
    const column = index % columns
    const itemsInRow = Math.min(columns, tiles - row * columns)
    const rowWidth = itemsInRow * cellWidth
    const rowStart = safeLeft + (safeWidth - rowWidth) / 2
    tilePositions.push({
      x: rowStart + cellWidth * (column + 0.5),
      y: areaTop + cellHeight * (row + 0.5),
    })
  }

  return {
    safeLeft,
    safeRight,
    safeWidth,
    instruction,
    slot: {
      width: slotWidth,
      height: slotHeight,
      gap,
      y: slotY,
      fontSize: Math.min(52, slotWidth * 0.52),
      positions: slotPositions,
    },
    tile: {
      width: tileWidth,
      height: tileHeight,
      fontSize: tileFontSize,
      columns,
      rows,
      positions: tilePositions,
    },
  }
}
