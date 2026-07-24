interface TurnCompleteOverlayProps {
  completedWord: string
  nextLabel: string
  onNext: () => void
}

export function TurnCompleteOverlay({ completedWord, nextLabel, onNext }: TurnCompleteOverlayProps) {
  return (
    <div className="turn-overlay" role="dialog" aria-modal="true" aria-labelledby="turn-title">
      <div className="turn-card">
        <div className="confetti" aria-hidden="true">✦ ★ ✦</div>
        <p className="eyebrow">เรียงคำสำเร็จ</p>
        <h1 id="turn-title">{completedWord}</h1>
        <p>เก่งมาก! พร้อมไปคำถัดไปได้เลย</p>
        <button className="button button-primary button-large" autoFocus onClick={onNext}>
          {nextLabel}
        </button>
        <small>หรือกด Space บนคีย์บอร์ด</small>
      </div>
    </div>
  )
}
