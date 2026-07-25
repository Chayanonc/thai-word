import { useEffect, useRef } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { useGameStore } from '../stores/useGameStore'

export const Route = createFileRoute('/summary')({
  component: SummaryPage,
})

function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    const width = (canvas.width = window.innerWidth)
    const height = (canvas.height = window.innerHeight)

    const colors = ['#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#fbbf24', '#a855f7']
    const particles = Array.from({ length: 75 }, () => ({
      x: Math.random() * width,
      y: Math.random() * (height * 0.4) - 20,
      size: Math.random() * 8 + 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 2.5 + 1.5,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 6,
      opacity: 1,
      shape: Math.random() > 0.35 ? ('rect' as const) : ('circle' as const),
    }))

    const startTime = performance.now()

    const render = (now: number) => {
      const elapsed = now - startTime
      ctx.clearRect(0, 0, width, height)

      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed

        if (elapsed > 2800) {
          p.opacity = Math.max(0, p.opacity - 0.015)
        }

        ctx.save()
        ctx.globalAlpha = p.opacity
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.fillStyle = p.color

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.restore()
      })

      if (elapsed < 6000 && particles.some((p) => p.opacity > 0)) {
        animationFrameId = requestAnimationFrame(render)
      }
    }

    animationFrameId = requestAnimationFrame(render)

    const handleResize = () => {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)
    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    />
  )
}

function SummaryPage() {
  const session = useGameStore((state) => state.session)
  const words = useGameStore((state) => state.words)
  const resetSession = useGameStore((state) => state.resetSession)

  const finishedAt = session.finishedAt ?? Date.now()
  const durationSeconds = session.startedAt
    ? Math.max(0, Math.round((finishedAt - session.startedAt) / 1000))
    : 0
  const minutes = Math.floor(durationSeconds / 60)
  const seconds = durationSeconds % 60

  const totalAttempts = session.completedWords + session.wrongSelections
  const accuracyPercentage =
    totalAttempts > 0 ? Math.round((session.completedWords / totalAttempts) * 100) : 100

  const avgSecondsPerWord =
    session.completedWords > 0 ? Math.round(durationSeconds / session.completedWords) : 0

  const practicedWords = (session.wordIds || [])
    .map((id) => words.find((w) => w.id === id))
    .filter((w): w is (typeof words)[number] => Boolean(w))

  let starCount = 3
  let evaluationTitle = 'เก่งมากทั้งห้อง!'
  let evaluationSub = 'วันนี้ทุกคนช่วยกันเรียงคำจนสำเร็จเรียบร้อยแล้ว'
  let evaluationBadge = 'จบกิจกรรมเรียบร้อยแล้ว ✨'

  if (accuracyPercentage >= 90) {
    starCount = 3
    evaluationTitle = 'เก่งมากทั้งห้อง!'
    evaluationSub = 'เรียนรู้ได้รวดเร็วและแม่นยำมากๆ ช่วยกันได้ดีมาก 🎉'
    evaluationBadge = 'ระดับ 3 ดาว 🏆'
  } else if (accuracyPercentage >= 65) {
    starCount = 2
    evaluationTitle = 'ยอดเยี่ยมมาก!'
    evaluationSub = 'ทุกคนร่วมมือกันทำภารกิจคำศัพท์สำเร็จเรียบร้อยแล้ว ✨'
    evaluationBadge = 'ระดับ 2 ดาว ⭐⭐'
  } else {
    starCount = 1
    evaluationTitle = 'พยายามได้ดีมาก!'
    evaluationSub = 'ทุกครั้งที่ได้ลองสะกดคือการเพิ่มทักษะความรู้ใหม่ 🌱'
    evaluationBadge = 'ผ่านภารกิจแล้ว ⭐'
  }

  return (
    <main className="page summary-page relative">
      <ConfettiCanvas />

      <section className="summary-board animate-pop-in" aria-label="สรุปกิจกรรม">
        {/* Decorative Top Glow */}
        <div className="summary-board__glow" aria-hidden="true" />

        {/* Hero header */}
        <div className="summary-hero">
          <div className="summary-hero__mark-wrapper">
            <div className="summary-hero__mark-bg-pulse" aria-hidden="true" />
            <div className="summary-hero__mark" aria-hidden="true">
              <Trophy className="size-8 text-amber-500" />
            </div>
          </div>
          <div className="summary-hero__text">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="secondary"
                className="bg-violet-100/90 text-violet-700 border border-violet-200/70 px-3 py-1 font-semibold shadow-2xs"
              >
                <Sparkles className="size-3.5 mr-1.5 text-amber-500 animate-pulse" /> {evaluationBadge}
              </Badge>
              <div className="summary-stars" aria-label={`คะแนน ${starCount} จาก 3 ดาว`}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <Star
                    key={index}
                    className={`size-4 ${
                      index < starCount
                        ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            <h1 className="summary-hero__title">{evaluationTitle}</h1>
            <p className="summary-hero__lead">{evaluationSub}</p>
          </div>
        </div>

        {/* Metric grid */}
        <div className="summary-metrics">
          <div className="summary-metric summary-metric--violet">
            <div className="summary-metric__icon-wrapper bg-violet-100 text-violet-600">
              <CheckCircle2 className="size-5" />
            </div>
            <div className="summary-metric__content">
              <strong>{session.completedWords}</strong>
              <span>คำที่สำเร็จ</span>
              <small className="summary-metric__sub">
                {session.wordIds.length > 0
                  ? `จากทั้งหมด ${session.wordIds.length} คำ`
                  : 'สำเร็จครบถ้วน'}
              </small>
            </div>
          </div>

          <div className="summary-metric summary-metric--indigo">
            <div className="summary-metric__icon-wrapper bg-indigo-100 text-indigo-600">
              <Clock className="size-5" />
            </div>
            <div className="summary-metric__content">
              <strong>
                {minutes}:{seconds.toString().padStart(2, '0')}
              </strong>
              <span>เวลารวม</span>
              <small className="summary-metric__sub">
                {avgSecondsPerWord > 0 ? `~${avgSecondsPerWord} วินาที/คำ` : 'เวลาที่ใช้'}
              </small>
            </div>
          </div>

          <div className="summary-metric summary-metric--emerald">
            <div className="summary-metric__icon-wrapper bg-emerald-100 text-emerald-600">
              <Target className="size-5" />
            </div>
            <div className="summary-metric__content">
              <strong>{accuracyPercentage}%</strong>
              <span>ความแม่นยำ</span>
              <small className="summary-metric__sub">
                {accuracyPercentage >= 90 ? 'ตอบแม่นยำมาก' : 'ฝึกฝนต่อเนื่อง'}
              </small>
            </div>
          </div>

          <div className="summary-metric summary-metric--amber">
            <div className="summary-metric__icon-wrapper bg-amber-100 text-amber-600">
              <RotateCcw className="size-5" />
            </div>
            <div className="summary-metric__content">
              <strong>{session.wrongSelections}</strong>
              <span>ครั้งที่ลองใหม่</span>
              <small className="summary-metric__sub">เรียนรู้เพิ่มขึ้น</small>
            </div>
          </div>
        </div>

        {/* Practiced words list */}
        {practicedWords.length > 0 && (
          <div className="summary-practiced">
            <div className="summary-practiced__header">
              <BookOpen className="size-4 text-violet-600 mr-1.5" />
              <span>คำศัพท์ที่ฝึกสำเร็จ ({practicedWords.length} คำ)</span>
            </div>
            <div className="summary-practiced__chips">
              {practicedWords.map((word) => (
                <span key={word.id} className="summary-word-chip">
                  <CheckCircle2 className="size-3.5 text-emerald-500 mr-1 flex-shrink-0" />
                  <span className="summary-word-chip__text">{word.text}</span>
                  <span className="summary-word-chip__category">{word.category}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Encouragement note */}
        <div className="summary-note">
          <span className="summary-note__icon">🌱</span>
          <p className="summary-note__text">
            เราไม่หักคะแนนเมื่อเลือกผิด เพราะทุกครั้งที่ลองคือการเรียนรู้ 🌱
          </p>
        </div>

        {/* Action row: primary replay, then secondary vocabulary */}
        <div className="summary-actions">
          <div className="summary-actions__primary-grid">
            <Button
              size="lg"
              className="summary-btn-primary"
              asChild
              onClick={resetSession}
            >
              <Link to="/">
                <RotateCcw className="size-4.5 mr-2" />
                เล่นกิจกรรมใหม่
              </Link>
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="summary-btn-secondary"
              asChild
            >
              <Link to="/words">
                <BookOpen className="size-4.5 mr-2 text-violet-600" />
                จัดการคำศัพท์
              </Link>
            </Button>
          </div>

          <div className="summary-actions__footer">
            <Link to="/" className="summary-settings-link">
              <SlidersHorizontal className="size-3.5 mr-1.5" />
              ตั้งค่ากิจกรรม
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}

