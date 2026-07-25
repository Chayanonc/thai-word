import Phaser from 'phaser'
import type { InteractionMode, WordEntry } from '../../../types/game'
import { FeedbackService } from '../audio/FeedbackService'
import { buildTiles } from '../domain/buildTiles'
import { createGameLayout, type GameLayout } from '../domain/gameLayout'
import {
  canPlaceTile,
  findPointTargetSlot,
  isPlacementComplete,
} from '../domain/placement'
import { HoverSelector } from '../interaction/HoverSelector'
import { PointerSource } from '../vision/PointerSource'

interface SceneOptions {
  word: WordEntry
  distractorCount: number
  hoverDurationMs: number
  interactionMode: InteractionMode
  pointer: PointerSource
  onWrong: () => void
  onComplete: () => void
}

interface TileView {
  id: string
  label: string
  displayLabel: string
  container: Phaser.GameObjects.Container
  background: Phaser.GameObjects.Graphics
  text: Phaser.GameObjects.Text
  width: number
  height: number
  homeX: number
  homeY: number
}

interface SlotView {
  expectedToken: string
  filled: boolean
  x: number
  y: number
  width: number
  height: number
  background: Phaser.GameObjects.Graphics
  text: Phaser.GameObjects.Text
}

export class WordGameScene extends Phaser.Scene {
  private readonly hoverSelector: HoverSelector
  private readonly dropSelector = new HoverSelector(450)
  private readonly feedback = new FeedbackService()
  private tiles: TileView[] = []
  private slots: SlotView[] = []
  private layout!: GameLayout
  private cursor!: Phaser.GameObjects.Graphics
  private hoverRing!: Phaser.GameObjects.Graphics
  private helperText!: Phaser.GameObjects.Text
  private draggedTile: TileView | null = null
  private pointerMissingAt: number | null = null
  private completed = false

  constructor(private readonly options: SceneOptions) {
    super({ key: 'WordGameScene' })
    const selectionDurationMs =
      options.interactionMode === 'drag'
        ? Math.max(550, options.hoverDurationMs - 300)
        : options.hoverDurationMs
    this.hoverSelector = new HoverSelector(selectionDurationMs)
  }

  create() {
    this.feedback.unlock()
    const tileData = buildTiles(this.options.word, this.options.distractorCount)
    this.layout = this.computeLayout(tileData.length)
    this.createAnswerSlots()
    this.createTiles(tileData)
    this.helperText = this.add
      .text(this.scale.width / 2, this.layout.instruction.y, this.instructionText(), {
        fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
        fontSize: `${this.layout.instruction.fontSize}px`,
        color: '#ffffff',
        backgroundColor: 'rgba(24, 28, 48, 0.76)',
        padding: { x: 18, y: 9 },
        align: 'center',
        wordWrap: { width: this.layout.instruction.maxWidth },
      })
      .setOrigin(0.5)
      .setDepth(15)

    this.hoverRing = this.add.graphics().setDepth(50)
    this.cursor = this.add.graphics().setDepth(51)

    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this)
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this)
    })
  }

  private computeLayout(tileCount: number): GameLayout {
    return createGameLayout({
      width: this.scale.width,
      height: this.scale.height,
      slotCount: this.options.word.answerTokens.length,
      tileCount,
    })
  }

  private handleResize() {
    if (this.completed || !this.layout) return
    this.layout = this.computeLayout(this.tiles.length)
    this.relayout()
  }

  private relayout() {
    const { slot, tile, instruction } = this.layout

    this.slots.forEach((slotView, index) => {
      const position = slot.positions[index]
      if (!position) return
      slotView.x = position.x
      slotView.y = position.y
      slotView.width = slot.width
      slotView.height = slot.height
      slotView.text.setPosition(position.x, position.y)
      slotView.text.setFontSize(Math.min(52, slot.width * 0.52))
      if (slotView.filled) {
        this.paintFilledSlot(slotView)
      } else {
        this.drawEmptySlot(slotView, false)
      }
    })

    this.tiles.forEach((tileView, index) => {
      const position = tile.positions[index]
      if (!position) return
      tileView.width = tile.width
      tileView.height = tile.height
      tileView.homeX = position.x
      tileView.homeY = position.y
      this.drawTileBackground(tileView.background, tile.width, tile.height)
      tileView.text.setFontSize(tile.fontSize)
      if (tileView !== this.draggedTile && tileView.container.visible) {
        this.tweens.killTweensOf(tileView.container)
        tileView.container.setSize(tile.width, tile.height)
        tileView.container.setPosition(position.x, position.y)
        this.floatTile(tileView, index)
      }
    })

    if (this.helperText) {
      this.helperText.setPosition(this.scale.width / 2, instruction.y)
      this.helperText.setFontSize(instruction.fontSize)
      this.helperText.setWordWrapWidth(instruction.maxWidth)
    }
  }

  update(time: number) {
    if (this.completed) return

    const point = this.options.pointer.get()
    this.drawCursor(point?.x, point?.y)
    if (!point) {
      this.hoverSelector.update(null, time)
      this.dropSelector.update(null, time)
      this.hoverRing.clear()
      if (this.draggedTile) {
        this.pointerMissingAt ??= time
        if (time - this.pointerMissingAt >= 500) this.cancelDrag()
      }
      return
    }
    this.pointerMissingAt = null

    if (this.draggedTile) {
      this.updateDrag(point.x, point.y, time)
      return
    }

    const target = this.tiles.find((tile) => tile.container.visible && tile.container.getBounds().contains(point.x, point.y))
    const hover = this.hoverSelector.update(target?.id ?? null, time)
    this.drawHoverRing(point.x, point.y, hover.progress)

    if (hover.selectedId) {
      if (this.options.interactionMode === 'drag') {
        this.beginDrag(hover.selectedId)
      } else {
        this.selectPointedTile(hover.selectedId)
      }
    }
  }

  shutdown() {
    this.feedback.dispose()
  }

  private createTiles(tileData: ReturnType<typeof buildTiles>) {
    const { positions, width, height, fontSize } = this.layout.tile

    this.tiles = tileData.map((tile, index) => {
      const position = positions[index] ?? { x: this.scale.width / 2, y: this.scale.height / 2 }
      const background = this.add.graphics()
      this.drawTileBackground(background, width, height)

      const text = this.add
        .text(0, 1, tile.displayLabel, {
          fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: 'bold',
          color: '#202538',
        })
        .setOrigin(0.5)

      const container = this.add.container(position.x, position.y, [background, text])
      container.setSize(width, height)
      container.setDepth(10)

      const view: TileView = {
        id: tile.id,
        label: tile.label,
        displayLabel: tile.displayLabel,
        container,
        background,
        text,
        width,
        height,
        homeX: position.x,
        homeY: position.y,
      }
      this.floatTile(view, index)
      return view
    })
  }

  private drawTileBackground(background: Phaser.GameObjects.Graphics, width: number, height: number) {
    background.clear()
    background.fillStyle(0xffffff, 0.96)
    background.fillRoundedRect(-width / 2, -height / 2, width, height, 20)
    background.lineStyle(2, 0x8b80eb, 0.95)
    background.strokeRoundedRect(-width / 2, -height / 2, width, height, 20)
  }

  private floatTile(tile: TileView, index: number) {
    this.tweens.add({
      targets: tile.container,
      y: tile.homeY - 6,
      duration: 900 + index * 70,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    })
  }

  private createAnswerSlots() {
    const { positions, width, height, fontSize } = this.layout.slot

    this.slots = this.options.word.answerTokens.map((expectedToken, index) => {
      const position = positions[index] ?? { x: this.scale.width / 2, y: this.layout.slot.y }
      const background = this.add.graphics().setDepth(20)
      const text = this.add
        .text(position.x, position.y, '', {
          fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: 'bold',
          color: '#263238',
        })
        .setOrigin(0.5)
        .setDepth(22)
      const slot = {
        expectedToken,
        filled: false,
        x: position.x,
        y: position.y,
        width,
        height,
        background,
        text,
      }
      this.drawEmptySlot(slot, false)
      return slot
    })
  }

  private beginDrag(tileId: string) {
    const tile = this.tiles.find((item) => item.id === tileId)
    if (!tile) return

    this.tweens.killTweensOf(tile.container)
    tile.container.setDepth(40)
    tile.container.setScale(1.08)
    this.draggedTile = tile
    this.hoverSelector.reset()
    this.dropSelector.reset()
    this.helperText.setText('ลากตัวอักษรไปวางในช่องที่ตรงกัน')
  }

  private selectPointedTile(tileId: string) {
    const tile = this.tiles.find((item) => item.id === tileId)
    const slotIndex = findPointTargetSlot(this.slots)
    this.hoverSelector.reset()
    if (!tile || slotIndex === null) return

    this.attemptPlacement(tile, slotIndex, false)
  }

  private updateDrag(x: number, y: number, time: number) {
    const tile = this.draggedTile
    if (!tile) return

    tile.container.setPosition(x, y - 26)
    const targetSlotIndex = this.slots.findIndex(
      (slot) =>
        !slot.filled &&
        Math.abs(x - slot.x) <= slot.width / 2 + 18 &&
        Math.abs(y - slot.y) <= slot.height / 2 + 18,
    )

    this.slots.forEach((slot, index) => {
      if (!slot.filled) this.drawEmptySlot(slot, index === targetSlotIndex)
    })

    const targetId = targetSlotIndex >= 0 ? `slot-${targetSlotIndex}` : null
    const drop = this.dropSelector.update(targetId, time)
    this.drawHoverRing(x, y, drop.progress)
    if (drop.selectedId && targetSlotIndex >= 0) {
      this.dropTile(targetSlotIndex)
    }
  }

  private dropTile(slotIndex: number) {
    const tile = this.draggedTile
    if (!tile) return

    this.draggedTile = null
    this.dropSelector.reset()
    this.hoverRing.clear()
    this.resetEmptySlots()
    this.attemptPlacement(tile, slotIndex, true)
  }

  private attemptPlacement(tile: TileView, slotIndex: number, fromDrag: boolean) {
    if (!canPlaceTile(tile.label, slotIndex, this.slots)) {
      this.feedback.incorrect()
      this.options.onWrong()
      this.helperText.setText('เกือบแล้ว ลองอีกครั้งนะ')
      this.cameras.main.shake(110, 0.004)
      if (fromDrag) {
        this.returnTile(tile, true)
      } else {
        this.tweens.add({
          targets: tile.container,
          angle: { from: -5, to: 5 },
          duration: 55,
          yoyo: true,
          repeat: 2,
          onComplete: () => tile.container.setAngle(0),
        })
      }
      return
    }

    this.placeTile(tile, slotIndex)
  }

  private placeTile(tile: TileView, slotIndex: number) {
    const slot = this.slots[slotIndex]
    slot.filled = true
    this.feedback.correct()
    this.tweens.killTweensOf(tile.container)
    tile.container.setDepth(30)
    this.tweens.add({
      targets: tile.container,
      x: slot.x,
      y: slot.y,
      scale: 0.78,
      duration: 380,
      ease: 'Back.out',
      onComplete: () => {
        tile.container.setVisible(false)
        slot.text.setText(tile.displayLabel)
        this.paintFilledSlot(slot)
      },
    })

    if (isPlacementComplete(this.slots)) {
      this.completed = true
      this.helperText.setText(`สำเร็จ! “${this.options.word.text}”`)
      this.time.delayedCall(550, () => {
        this.feedback.complete()
        this.options.onComplete()
      })
    } else {
      this.helperText.setText(
        this.options.interactionMode === 'drag'
          ? 'ถูกต้อง! เลือกช่องที่ตรงกันช่องไหนก่อนก็ได้'
          : 'ถูกต้อง! เลือกตัวถัดไปได้เลย',
      )
    }
  }

  private cancelDrag() {
    const tile = this.draggedTile
    if (!tile) return

    this.draggedTile = null
    this.pointerMissingAt = null
    this.dropSelector.reset()
    this.hoverRing.clear()
    this.resetEmptySlots()
    this.returnTile(tile, false)
    this.helperText.setText(this.instructionText())
  }

  private resetEmptySlots() {
    this.slots.forEach((slot) => {
      if (!slot.filled) this.drawEmptySlot(slot, false)
    })
  }

  private instructionText() {
    return this.options.interactionMode === 'drag'
      ? 'ชี้ค้างเพื่อจับ แล้วลากไปวางในช่องที่ตรงกัน'
      : 'ชี้ค้างที่ตัวอักษร ระบบจะใส่ช่องถัดไปให้อัตโนมัติ'
  }

  private returnTile(tile: TileView, shake: boolean) {
    this.tweens.add({
      targets: tile.container,
      x: tile.homeX,
      y: tile.homeY,
      scale: 1,
      angle: shake ? { from: -5, to: 0 } : 0,
      duration: 320,
      ease: 'Back.out',
      onComplete: () => tile.container.setDepth(10),
    })
  }

  private paintFilledSlot(slot: SlotView) {
    slot.background.clear()
    slot.background.fillStyle(0xdaf7e5, 0.98)
    slot.background.fillRoundedRect(
      slot.x - slot.width / 2,
      slot.y - slot.height / 2,
      slot.width,
      slot.height,
      18,
    )
  }

  private drawEmptySlot(slot: SlotView, active: boolean) {
    slot.background.clear()
    slot.background.fillStyle(active ? 0x6d5ce8 : 0xffffff, active ? 0.42 : 0.2)
    slot.background.fillRoundedRect(
      slot.x - slot.width / 2,
      slot.y - slot.height / 2,
      slot.width,
      slot.height,
      18,
    )
    slot.background.lineStyle(active ? 4 : 2, active ? 0xffd84d : 0xffffff, active ? 1 : 0.72)
    slot.background.strokeRoundedRect(
      slot.x - slot.width / 2,
      slot.y - slot.height / 2,
      slot.width,
      slot.height,
      18,
    )
  }

  private drawCursor(x?: number, y?: number) {
    this.cursor.clear()
    if (x === undefined || y === undefined) return
    this.cursor.fillStyle(0xffd84d, 0.98)
    this.cursor.fillCircle(x, y, 13)
    this.cursor.lineStyle(4, 0xffffff, 1)
    this.cursor.strokeCircle(x, y, 17)
  }

  private drawHoverRing(x: number, y: number, progress: number) {
    this.hoverRing.clear()
    if (progress <= 0) return
    this.hoverRing.lineStyle(8, 0xffd84d, 0.95)
    this.hoverRing.beginPath()
    this.hoverRing.arc(x, y, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress)
    this.hoverRing.strokePath()
  }
}
