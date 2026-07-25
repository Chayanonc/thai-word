import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Flag, Play, Sparkles } from 'lucide-react'
import { Button } from '../components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog'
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

  const [isEndDialogOpen, setIsEndDialogOpen] = useState(false)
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

  const handleOpenEndDialog = () => {
    setIsEndDialogOpen(true)
  }

  const handleConfirmEndSession = () => {
    setIsEndDialogOpen(false)
    endSession()
    void navigate({ to: '/summary' })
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
        onEnd={handleOpenEndDialog}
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

      {/* End Activity Confirmation Modal using Shadcn Dialog */}
      <Dialog open={isEndDialogOpen} onOpenChange={setIsEndDialogOpen}>
        <DialogContent className="sm:max-w-md border-violet-100/80 bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl">
          <DialogHeader className="flex flex-col items-center text-center gap-2 pt-2">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 shadow-xs border border-violet-200/60">
              <Flag className="size-7 text-violet-600" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 mt-1">
              ต้องการจบกิจกรรมตอนนี้หรือไม่?
            </DialogTitle>
            <DialogDescription className="text-slate-600 text-sm leading-relaxed max-w-xs">
              กิจกรรมยังไม่สิ้นสุด คุณต้องการจบกิจกรรมเพื่อไปดูผลสรุปการเรียนรู้เลยหรือไม่
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2 mt-4 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsEndDialogOpen(false)}
              className="w-full sm:w-1/2 border-slate-200 hover:bg-slate-50 font-semibold"
            >
              <Play className="size-4 mr-1.5 text-slate-600" />
              เล่นกิจกรรมต่อ
            </Button>
            <Button
              type="button"
              onClick={handleConfirmEndSession}
              className="w-full sm:w-1/2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold shadow-md shadow-violet-500/20"
            >
              <Sparkles className="size-4 mr-1.5 text-amber-300" />
              จบและดูสรุป
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
