import { createFileRoute, Link } from '@tanstack/react-router'
import { BookOpen, CheckCircle, Clock, RotateCcw, Sparkles } from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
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
      <Card className="summary-card border-white/70 bg-white/90 shadow-2xl backdrop-blur-xl">
        <CardHeader className="text-center pb-2">
          <div className="celebration-mark mx-auto mb-4" aria-hidden="true">
            ★
          </div>
          <div className="flex justify-center mb-2">
            <Badge variant="secondary" className="bg-violet-100 text-violet-700 px-3 py-1 font-semibold">
              <Sparkles className="size-3.5 mr-1" /> จบกิจกรรมแล้ว
            </Badge>
          </div>
          <CardTitle className="text-4xl font-extrabold text-slate-800">
            เก่งมากทั้งห้อง!
          </CardTitle>
          <p className="summary-lead text-slate-500 mt-2">
            วันนี้ทุกคนช่วยกันเรียงคำจนสำเร็จเรียบร้อยแล้ว
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Stats Cards */}
          <div className="summary-stats grid grid-cols-3 gap-3 my-6">
            <div className="stat-box p-4 rounded-2xl bg-violet-50/70 border border-violet-100 text-center">
              <CheckCircle className="size-5 text-violet-600 mx-auto mb-1" />
              <strong className="text-3xl font-bold text-violet-700 block">{session.completedWords}</strong>
              <span className="text-xs font-semibold text-slate-500">คำที่สำเร็จ</span>
            </div>

            <div className="stat-box p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-center">
              <Clock className="size-5 text-indigo-600 mx-auto mb-1" />
              <strong className="text-3xl font-bold text-indigo-700 block">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </strong>
              <span className="text-xs font-semibold text-slate-500">เวลารวม</span>
            </div>

            <div className="stat-box p-4 rounded-2xl bg-amber-50/70 border border-amber-100 text-center">
              <RotateCcw className="size-5 text-amber-600 mx-auto mb-1" />
              <strong className="text-3xl font-bold text-amber-700 block">{session.wrongSelections}</strong>
              <span className="text-xs font-semibold text-slate-500">ครั้งที่ลองใหม่</span>
            </div>
          </div>

          <div className="kind-note text-center p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            เราไม่หักคะแนนเมื่อเลือกผิด เพราะทุกครั้งที่ลองคือการเรียนรู้ 🌱
          </div>

          {/* Action CTAs */}
          <div className="summary-actions flex flex-wrap justify-center gap-3 pt-4">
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
        </CardContent>
      </Card>
    </main>
  )
}
