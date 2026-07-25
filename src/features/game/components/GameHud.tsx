interface GameHudProps {
  current: number
  total: number
  completedCount: number
  elapsedLabel: string
  elapsedAriaLabel: string
  canSpeak: boolean
  onSpeak: () => void
  onEnd: () => void
}

export function GameHud({
  current,
  total,
  completedCount,
  elapsedLabel,
  elapsedAriaLabel,
  canSpeak,
  onSpeak,
  onEnd,
}: GameHudProps) {
  return (
    <div className="game-hud">
      <div className="game-progress">
        <span>คำที่</span>
        <strong>
          {current}/{total}
        </strong>
      </div>
      <button
        className="listen-word"
        type="button"
        onClick={onSpeak}
        disabled={!canSpeak}
        aria-label="ฟังคำศัพท์อีกครั้ง"
        title={canSpeak ? 'ฟังคำศัพท์อีกครั้ง (R)' : 'เครื่องนี้ไม่รองรับเสียงอ่านคำ'}
      >
        <span className="listen-word-icon" aria-hidden="true">🔊</span>
        <span className="listen-word-label">ฟังอีกครั้ง</span>
      </button>
      <div className="score-pill">
        <span aria-hidden="true">★</span>
        <strong>{completedCount}</strong>
        <small>สำเร็จ</small>
      </div>
      <div className="time-pill" aria-label={elapsedAriaLabel}>
        <span>เวลา</span>
        <strong>{elapsedLabel}</strong>
      </div>
      <button className="teacher-end" type="button" onClick={onEnd}>
        จบกิจกรรม
      </button>
    </div>
  )
}
