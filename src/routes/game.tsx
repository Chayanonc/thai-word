import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { WordSpeechService } from '../features/game/audio/WordSpeechService'
import { GameHost } from '../features/game/components/GameHost'
import { GameHud } from '../features/game/components/GameHud'
import { TurnCompleteOverlay } from '../features/game/components/TurnCompleteOverlay'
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

  const elapsed = useElapsed(session.startedAt)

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
      <GameHud
        current={session.currentIndex + 1}
        total={session.wordIds.length}
        completedCount={session.completedWords}
        elapsedLabel={elapsed.label}
        elapsedAriaLabel={elapsed.ariaLabel}
        canSpeak={speechRef.current.isSupported()}
        onSpeak={speakCurrentWord}
        onEnd={finishActivity}
      />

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
        <TurnCompleteOverlay
          completedWord={currentWord.text}
          nextLabel={
            session.currentIndex + 1 < session.wordIds.length
              ? 'คำถัดไป →'
              : 'ดูสรุปกิจกรรม →'
          }
          onNext={goToNextTurn}
        />
      )}
    </main>
  )
}

function useElapsed(startedAt: number | null) {
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const seconds = startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return {
    label: `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`,
    ariaLabel: `เวลาที่ใช้ ${minutes} นาที ${remainingSeconds} วินาที`,
  }
}
