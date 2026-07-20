import { Link, createFileRoute } from '@tanstack/react-router'
import { useGameStore } from '../stores/useGameStore'

export const Route = createFileRoute('/summary')({
  component: SummaryPage,
})

function SummaryPage() {
  const session = useGameStore((state) => state.session)
  const resetSession = useGameStore((state) => state.resetSession)
  const finishedAt = session.finishedAt ?? Date.now()
  const durationSeconds = session.startedAt ? Math.max(0, Math.round((finishedAt - session.startedAt) / 1000)) : 0
  const minutes = Math.floor(durationSeconds / 60)
  const seconds = durationSeconds % 60

  return (
    <main className="page narrow-page summary-page">
      <section className="summary-card">
        <div className="celebration-mark" aria-hidden="true">★</div>
        <p className="eyebrow">จบกิจกรรมแล้ว</p>
        <h1>เก่งมากทั้งห้อง!</h1>
        <p className="summary-lead">วันนี้ทุกคนช่วยกันเรียงคำจนสำเร็จ</p>

        <div className="summary-stats">
          <div>
            <strong>{session.completedWords}</strong>
            <span>คำที่สำเร็จ</span>
          </div>
          <div>
            <strong>{minutes}:{seconds.toString().padStart(2, '0')}</strong>
            <span>เวลารวม</span>
          </div>
          <div>
            <strong>{session.wrongSelections}</strong>
            <span>ครั้งที่ลองใหม่</span>
          </div>
        </div>

        <p className="kind-note">เราไม่หักคะแนนเมื่อเลือกผิด เพราะทุกครั้งที่ลองคือการเรียนรู้ 🌱</p>

        <div className="summary-actions">
          <Link className="button button-primary button-large" to="/" onClick={resetSession}>
            เล่นกิจกรรมใหม่
          </Link>
          <Link className="button button-secondary" to="/words">
            จัดการคำศัพท์
          </Link>
        </div>
      </section>
    </main>
  )
}
