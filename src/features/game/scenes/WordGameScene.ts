import Phaser from 'phaser'
import type { WordEntry } from '../../../types/game'
import { FeedbackService } from '../audio/FeedbackService'
import { buildTiles } from '../domain/buildTiles'
import { HoverSelector } from '../interaction/HoverSelector'
import { PointerSource } from '../vision/PointerSource'

interface SceneOptions {
  word: WordEntry
  distractorCount: number
  hoverDurationMs: number
  pointer: PointerSource
  onWrong: () => void
  onComplete: () => void
}

interface TileView {
  id: string
  label: string
  container: Phaser.GameObjects.Container
}

interface SlotView {
  x: number
  y: number
  background: Phaser.GameObjects.Graphics
  text: Phaser.GameObjects.Text
}

export class WordGameScene extends Phaser.Scene {
  private readonly hoverSelector: HoverSelector
  private readonly feedback = new FeedbackService()
  private tiles: TileView[] = []
  private slots: SlotView[] = []
  private nextTokenIndex = 0
  private cursor!: Phaser.GameObjects.Graphics
  private hoverRing!: Phaser.GameObjects.Graphics
  private helperText!: Phaser.GameObjects.Text
  private completed = false

  constructor(private readonly options: SceneOptions) {
    super({ key: 'WordGameScene' })
    this.hoverSelector = new HoverSelector(options.hoverDurationMs)
  }

  create() {
    this.feedback.unlock()
    this.createAnswerSlots()
    this.createTiles()
    this.helperText = this.add
      .text(this.scale.width / 2, 108, 'ชี้ค้างที่ตัวอักษรเพื่อเรียงคำ', {
        fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: 'rgba(24, 28, 48, 0.76)',
        padding: { x: 18, y: 9 },
      })
      .setOrigin(0.5)
      .setDepth(15)

    this.hoverRing = this.add.graphics().setDepth(50)
    this.cursor = this.add.graphics().setDepth(51)
  }

  update(time: number) {
    if (this.completed) return

    const point = this.options.pointer.get()
    this.drawCursor(point?.x, point?.y)
    if (!point) {
      this.hoverSelector.update(null, time)
      this.hoverRing.clear()
      return
    }

    const target = this.tiles.find((tile) => tile.container.visible && tile.container.getBounds().contains(point.x, point.y))
    const hover = this.hoverSelector.update(target?.id ?? null, time)
    this.drawHoverRing(point.x, point.y, hover.progress)

    if (hover.selectedId) {
      this.selectTile(hover.selectedId)
    }
  }

  shutdown() {
    this.feedback.dispose()
  }

  private createTiles() {
    const tileData = buildTiles(this.options.word, this.options.distractorCount)
    const positions = this.buildPositions(tileData.length)

    this.tiles = tileData.map((tile, index) => {
      const position = positions[index]
      const isLargeScreen = this.scale.width >= 900
      const fontSize = isLargeScreen ? 62 : 52
      const width = Math.max(isLargeScreen ? 126 : 108, 70 + Array.from(tile.label).length * 24)
      const height = isLargeScreen ? 108 : 94
      const background = this.add.graphics()
      background.fillStyle(0xffffff, 0.96)
      background.fillRoundedRect(-width / 2, -height / 2, width, height, 20)
      background.lineStyle(2, 0x8b80eb, 0.95)
      background.strokeRoundedRect(-width / 2, -height / 2, width, height, 20)

      const text = this.add
        .text(0, 1, tile.label, {
          fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
          fontSize: `${fontSize}px`,
          fontStyle: 'bold',
          color: '#202538',
        })
        .setOrigin(0.5)

      const container = this.add.container(position.x, position.y, [background, text])
      container.setSize(width, height)
      container.setDepth(10)

      this.tweens.add({
        targets: container,
        y: position.y - 6,
        duration: 900 + index * 70,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      })

      return { id: tile.id, label: tile.label, container }
    })
  }

  private createAnswerSlots() {
    const count = this.options.word.answerTokens.length
    const maxAvailableWidth = Math.min(this.scale.width - 40, 680)
    const gap = 10
    const slotWidth = Math.min(92, (maxAvailableWidth - gap * (count - 1)) / count)
    const totalWidth = slotWidth * count + gap * (count - 1)
    const startX = (this.scale.width - totalWidth) / 2 + slotWidth / 2
    const y = this.scale.height - 76

    this.slots = this.options.word.answerTokens.map((_, index) => {
      const x = startX + index * (slotWidth + gap)
      const background = this.add.graphics().setDepth(20)
      background.fillStyle(0xffffff, 0.2)
      background.fillRoundedRect(x - slotWidth / 2, y - 36, slotWidth, 72, 18)
      background.lineStyle(2, 0xffffff, 0.72)
      background.strokeRoundedRect(x - slotWidth / 2, y - 36, slotWidth, 72, 18)
      const text = this.add
        .text(x, y, '', {
          fontFamily: 'Noto Sans Thai Looped Variable, Noto Sans Thai, sans-serif',
          fontSize: `${Math.min(40, slotWidth * 0.5)}px`,
          fontStyle: 'bold',
          color: '#263238',
        })
        .setOrigin(0.5)
        .setDepth(22)
      return { x, y, background, text }
    })
  }

  private buildPositions(count: number) {
    const top = 180
    const bottom = this.scale.height - 155
    const usableHeight = Math.max(180, bottom - top)
    const columns = Math.max(2, Math.ceil(Math.sqrt(count * (this.scale.width / Math.max(usableHeight, 1)))))
    const rows = Math.ceil(count / columns)
    const cellWidth = this.scale.width / columns
    const cellHeight = usableHeight / rows
    const positions: Array<{ x: number; y: number }> = []

    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        positions.push({
          x: cellWidth * (column + 0.5) + Phaser.Math.Between(-14, 14),
          y: top + cellHeight * (row + 0.5) + Phaser.Math.Between(-8, 8),
        })
      }
    }
    return Phaser.Utils.Array.Shuffle(positions).slice(0, count)
  }

  private selectTile(tileId: string) {
    const tile = this.tiles.find((item) => item.id === tileId)
    if (!tile) return

    const expectedToken = this.options.word.answerTokens[this.nextTokenIndex]
    if (tile.label !== expectedToken) {
      this.feedback.incorrect()
      this.options.onWrong()
      this.helperText.setText('เกือบแล้ว ลองอีกครั้งนะ')
      this.cameras.main.shake(110, 0.004)
      this.tweens.add({
        targets: tile.container,
        angle: { from: -5, to: 5 },
        duration: 55,
        yoyo: true,
        repeat: 2,
        onComplete: () => tile.container.setAngle(0),
      })
      return
    }

    this.feedback.correct()
    const slot = this.slots[this.nextTokenIndex]
    this.tweens.killTweensOf(tile.container)
    tile.container.disableInteractive()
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
        slot.background.clear()
        slot.background.fillStyle(0xdaf7e5, 0.98)
        slot.background.fillRoundedRect(slot.x - slotWidth(slot, this.slots), slot.y - 36, slotWidth(slot, this.slots) * 2, 72, 18)
        slot.text.setText(tile.label)
      },
    })

    this.nextTokenIndex += 1
    if (this.nextTokenIndex >= this.options.word.answerTokens.length) {
      this.completed = true
      this.helperText.setText(`สำเร็จ! “${this.options.word.text}”`)
      this.time.delayedCall(550, () => {
        this.feedback.complete()
        this.options.onComplete()
      })
    } else {
      this.helperText.setText('ถูกต้อง! เลือกตัวถัดไปได้เลย')
    }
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

function slotWidth(_slot: SlotView, slots: SlotView[]) {
  if (slots.length <= 1) return 46
  return Math.min(46, Math.abs(slots[1].x - slots[0].x) / 2 - 5)
}
