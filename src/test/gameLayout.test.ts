import { describe, expect, it } from 'vitest'
import { createGameLayout, type GameLayout } from '@/features/game/domain/gameLayout'

const viewports = [
  { name: 'desktop 1280x720', width: 1280, height: 720 },
  { name: 'portrait 390x844', width: 390, height: 844 },
  { name: 'landscape 844x390', width: 844, height: 390 },
]

const EPSILON = 0.001

const expectHorizontallyInside = (
  layout: GameLayout,
  rect: { x: number; width: number },
) => {
  expect(rect.x - rect.width / 2).toBeGreaterThanOrEqual(layout.safeLeft - EPSILON)
  expect(rect.x + rect.width / 2).toBeLessThanOrEqual(layout.safeRight + EPSILON)
}

describe('createGameLayout', () => {
  for (const viewport of viewports) {
    describe(viewport.name, () => {
      const layout = createGameLayout({
        width: viewport.width,
        height: viewport.height,
        slotCount: 5,
        tileCount: 8,
      })

      it('keeps every answer slot inside the safe horizontal bounds', () => {
        for (const position of layout.slot.positions) {
          expectHorizontallyInside(layout, { x: position.x, width: layout.slot.width })
        }
      })

      it('keeps every tile inside the safe bounds and viewport height', () => {
        for (const position of layout.tile.positions) {
          expectHorizontallyInside(layout, { x: position.x, width: layout.tile.width })
          expect(position.y - layout.tile.height / 2).toBeGreaterThanOrEqual(0)
          expect(position.y + layout.tile.height / 2).toBeLessThanOrEqual(
            viewport.height + EPSILON,
          )
        }
      })

      it('never lets the instruction exceed the viewport width', () => {
        expect(layout.instruction.maxWidth).toBeLessThanOrEqual(viewport.width)
      })

      it('produces one position per slot and tile', () => {
        expect(layout.slot.positions).toHaveLength(5)
        expect(layout.tile.positions).toHaveLength(8)
      })
    })
  }
})
