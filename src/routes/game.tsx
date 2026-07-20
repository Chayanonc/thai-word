import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { WordSpeechService } from '../features/game/audio/WordSpeechService'
import { GameHost } from '../features/game/components/GameHost'
import { getCurrentWord, useGameStore } from '../stores/useGameStore'

export const Route = createFileRoute('/game')({
  beforeLoad: () => {
    const state = useGameStore.getState()
    if (state.session.status === 'idle') {
      state.startSession()
    }
  },
  component: GamePage,
})

function GamePage() {
  const navigate = useNavigate()
  const speechRef = useRef(new WordSpeechService())
  const settings = useGameStore((state) => state.settings)
  const session = useGameStore((state) => state.session)
  const currentWord = useGameStore(getCurrentWord)
  const recordWrongSelection = useGameStore((state) => state.recordWrongSelection)
  const completeCurrentWord = useGameStore((state) => state.completeCurrentWord)
  const nextTurn = useGameStore((state) => state.nextTurn)
  const endSession = useGameStore((state) => state.endSession)
  const startSession = useGameStore((state) => state.startSession)
  const updateSettings = useGameStore((state) => state.updateSettings)

  const goToNextTurn = useCallback(() => {
    const hasNext = nextTurn()
    if (!hasNext) void navigate({ to: '/summary' })
  }, [navigate, nextTurn])

  const speakCurrentWord = useCallback(() => {
    if (currentWord) speechRef.current.speak(currentWord.text)
  }, [currentWord])

  useEffect(() => {
    if (!currentWord || session.status !== 'playing') return

    const timer = window.setTimeout(speakCurrentWord, 450)
    return () => {
      window.clearTimeout(timer)
      speechRef.current.stop()
    }
  }, [currentWord, session.status, speakCurrentWord])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' && session.status === 'between-turns') {
        event.preventDefault()
        goToNextTurn()
      }
      if (event.key.toLowerCase() === 's' && session.status === 'playing') {
        goToNextTurn()
      }
      if (event.key.toLowerCase() === 'r' && session.status === 'playing') {
        speakCurrentWord()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [goToNextTurn, session.status, speakCurrentWord])

  const finishActivity = () => {
    if (window.confirm('จบกิจกรรมและดูหน้าสรุปใช่หรือไม่?')) {
      endSession()
      void navigate({ to: '/summary' })
    }
  }

  if (!currentWord || session.status === 'idle') {
    return (
      <main className="game-empty">
        <div>
          <span aria-hidden="true">🧩</span>
          <h1>ยังเตรียมกิจกรรมไม่สำเร็จ</h1>
          <p>ลองเริ่มอีกครั้ง หรือกลับไปตรวจชุดคำศัพท์ที่เลือกไว้</p>
          <div className="game-empty-actions">
            <button className="button button-primary" onClick={startSession}>เริ่มกิจกรรมอีกครั้ง</button>
            <Link className="button button-secondary" to="/">กลับไปตั้งค่า</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="game-page">
      <div className="game-hud">
        <div className="game-progress">
          <span>คำที่</span>
          <strong>{session.currentIndex + 1}/{session.wordIds.length}</strong>
        </div>
        <button
          className="listen-word"
          type="button"
          onClick={speakCurrentWord}
          disabled={!speechRef.current.isSupported()}
          aria-label="ฟังคำศัพท์อีกครั้ง"
          title={speechRef.current.isSupported() ? 'ฟังคำศัพท์อีกครั้ง (R)' : 'เครื่องนี้ไม่รองรับเสียงอ่านคำ'}
        >
          <span className="listen-word-icon" aria-hidden="true">🔊</span>
          <span className="listen-word-label">ฟังอีกครั้ง</span>
        </button>
        <div className="score-pill">
          <span aria-hidden="true">★</span>
          <strong>{session.completedWords}</strong>
          <small>สำเร็จ</small>
        </div>
        <ElapsedClock startedAt={session.startedAt} />
        <button className="teacher-end" onClick={finishActivity}>จบกิจกรรม</button>
      </div>

      <GameHost
        key={`${currentWord.id}-${session.currentIndex}`}
        word={currentWord}
        settings={settings}
        onWrong={recordWrongSelection}
        onComplete={completeCurrentWord}
        onUseMouse={() => updateSettings({ inputMode: 'mouse' })}
      />

      <div className="teacher-shortcuts">
        <span>ครู: กด S เพื่อข้ามคำ</span>
        <span>กด R เพื่อฟังคำซ้ำ</span>
        <span>เลือกผิด {session.wrongSelections} ครั้ง</span>
      </div>

      {session.status === 'between-turns' && (
        <div className="turn-overlay" role="dialog" aria-modal="true" aria-labelledby="turn-title">
          <div className="turn-card">
            <div className="confetti" aria-hidden="true">✦ ★ ✦</div>
            <p className="eyebrow">เรียงคำสำเร็จ</p>
            <h1 id="turn-title">{currentWord.text}</h1>
            <p>เก่งมาก! พร้อมไปคำถัดไปได้เลย</p>
            <button className="button button-primary button-large" autoFocus onClick={goToNextTurn}>
              {session.currentIndex + 1 < session.wordIds.length ? 'คำถัดไป →' : 'ดูสรุปกิจกรรม →'}
            </button>
            <small>หรือกด Space บนคีย์บอร์ด</small>
          </div>
        </div>
      )}
    </main>
  )
}

function ElapsedClock({ startedAt }: { startedAt: number | null }) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const seconds = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return (
    <div className="time-pill" aria-label={`เวลาที่ใช้ ${minutes} นาที ${remainingSeconds} วินาที`}>
      <span>เวลา</span>
      <strong>{minutes}:{remainingSeconds.toString().padStart(2, '0')}</strong>
    </div>
  )
}
