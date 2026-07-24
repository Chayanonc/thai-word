import { createFileRoute, Link } from '@tanstack/react-router'
import { BookOpen, CheckCircle, Clock, RotateCcw, Sparkles } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useGameStore } from '../stores/useGameStore'

export const Route = createFileRoute('/summary')({
  component: SummaryPage,
})

function SummaryPage() {
  const session = useGameStore((state) => state.session)
  const resetSession = useGameStore((state) => state.resetSession)
  const finishedAt = session.finishedAt ?? Date.now()
  const durationSeconds = session.startedAt
    ? Math.max(0, Math.round((finishedAt - session.startedAt) / 1000))
    : 0
  const minutes = Math.floor(durationSeconds / 60)
  const seconds = durationSeconds % 60

  return (
    <main className="page summary-page">
      <section className="summary-board" aria-label="สรุปกิจกรรม">
        {/* Compact hero */}
        <div className="summary-hero">
          <div className="summary-hero__mark" aria-hidden="true">
            ★
          </div>
          <div className="summary-hero__text">
            <Badge variant="secondary" className="bg-violet-100 text-violet-700 px-3 py-1 font-semibold">
              <Sparkles className="size-3.5 mr-1" /> จบกิจกรรมแล้ว
            </Badge>
            <h1 className="summary-hero__title">เก่งมากทั้งห้อง!</h1>
            <p className="summary-hero__lead">วันนี้ทุกคนช่วยกันเรียงคำจนสำเร็จเรียบร้อยแล้ว</p>
          </div>
        </div>

        {/* Metric strip */}
        <div className="summary-metrics">
          <div className="summary-metric summary-metric--violet">
            <CheckCircle className="size-5 text-violet-600" />
            <strong>{session.completedWords}</strong>
            <span>คำที่สำเร็จ</span>
          </div>
          <div className="summary-metric summary-metric--indigo">
            <Clock className="size-5 text-indigo-600" />
            <strong>
              {minutes}:{seconds.toString().padStart(2, '0')}
            </strong>
            <span>เวลารวม</span>
          </div>
          <div className="summary-metric summary-metric--amber">
            <RotateCcw className="size-5 text-amber-600" />
            <strong>{session.wrongSelections}</strong>
            <span>ครั้งที่ลองใหม่</span>
          </div>
        </div>

        {/* Encouragement note */}
        <p className="summary-note">
          เราไม่หักคะแนนเมื่อเลือกผิด เพราะทุกครั้งที่ลองคือการเรียนรู้ 🌱
        </p>

        {/* Action row: primary replay, then secondary vocabulary */}
        <div className="summary-actions">
          <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-white font-bold" asChild onClick={resetSession}>
            <Link to="/">
              <RotateCcw className="size-4 mr-2" />
              เล่นกิจกรรมใหม่
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/words">
              <BookOpen className="size-4 mr-2" />
              จัดการคำศัพท์
            </Link>
          </Button>
        </div>
      </section>
    </main>
  )
}
