import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  FolderPlus,
  Gauge,
  Hand,
  Layers3,
  Minus,
  MousePointer2,
  MoveRight,
  Plus,
  Pointer,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react'
import { useMemo } from 'react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { GlassPanel } from '../components/ui/glass-panel'
import { Label } from '../components/ui/label'
import { getOrderedCategories } from '../data/defaultWords'
import { useGameStore } from '../stores/useGameStore'
import type { InputMode, InteractionMode, PerformanceMode } from '../types/game'

export const Route = createFileRoute('/')({
  component: SetupPage,
})

function SetupPage() {
  const navigate = useNavigate()
  const words = useGameStore((state) => state.words)
  const settings = useGameStore((state) => state.settings)
  const updateSettings = useGameStore((state) => state.updateSettings)
  const startSession = useGameStore((state) => state.startSession)

  const categories = useMemo(
    () => ['ทั้งหมด', ...getOrderedCategories(words)],
    [words],
  )

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ทั้งหมด: words.length }
    words.forEach((word) => {
      counts[word.category] = (counts[word.category] || 0) + 1
    })
    return counts
  }, [words])

  const availableCount = useMemo(
    () => words.filter(
      (word) => settings.category === 'ทั้งหมด' || word.category === settings.category,
    ).length,
    [words, settings.category],
  )

  const currentWordCount = Math.min(
    settings.wordCount,
    Math.max(1, availableCount),
  )

  const handleWordCountChange = (newCount: number) => {
    const clamped = Math.max(1, Math.min(availableCount, newCount))
    updateSettings({ wordCount: clamped })
  }

  const startGame = () => {
    if (availableCount === 0) return
    startSession()
    void navigate({ to: '/game' })
  }

  const inputModeLabel = settings.inputMode === 'camera'
    ? 'ใช้มือผ่านกล้อง'
    : 'เมาส์หรือหน้าจอสัมผัส'

  return (
    <main className="page setup-page quick-start-page">
      <section className="quick-hero" aria-labelledby="page-title">
        <Badge
          variant="secondary"
          className="quick-hero-badge"
        >
          <Sparkles aria-hidden="true" />
          กิจกรรมสะกดคำสำหรับ ป.1–ป.3
        </Badge>

        <h1 id="page-title">
          พร้อมสอนในไม่กี่คลิก
          <span>ชี้ เรียง และเรียนรู้</span>
        </h1>

        <p>
          เลือกชุดคำศัพท์และวิธีควบคุม แล้วเริ่มกิจกรรมหน้าชั้นได้ทันที
          นักเรียนสนุกกับการสะกดคำโดยไม่ต้องแตะจอ
        </p>

        <div className="quick-benefits" aria-label="จุดเด่นของกิจกรรม">
          <div className="quick-benefit">
            <span className="quick-benefit-icon violet">
              <Hand aria-hidden="true" />
            </span>
            <span>
              <strong>ชี้ด้วยปลายนิ้ว</strong>
              <small>ตรวจจับมือด้วย AI</small>
            </span>
          </div>
          <div className="quick-benefit">
            <span className="quick-benefit-icon green">
              <ShieldCheck aria-hidden="true" />
            </span>
            <span>
              <strong>เป็นส่วนตัว</strong>
              <small>ไม่บันทึกภาพกล้อง</small>
            </span>
          </div>
          <div className="quick-benefit">
            <span className="quick-benefit-icon amber">
              <Trophy aria-hidden="true" />
            </span>
            <span>
              <strong>เรียนอย่างสนุก</strong>
              <small>ลองใหม่ได้เสมอ</small>
            </span>
          </div>
        </div>

        <div className="quick-tip">
          <Zap aria-hidden="true" />
          <span>
            <strong>เคล็ดลับสำหรับเริ่มครั้งแรก</strong>
            ใช้ค่าแนะนำได้เลย แล้วค่อยปรับความยากให้เหมาะกับห้องเรียน
          </span>
        </div>
      </section>

      <GlassPanel
        className="setup-card quick-start-card"
        aria-labelledby="setup-heading"
      >
        <header className="quick-start-header">
          <div className="quick-start-title">
            <span className="quick-start-icon">
              <Gauge aria-hidden="true" />
            </span>
            <span>
              <h2 id="setup-heading">เตรียมกิจกรรม</h2>
              <p>เลือก 3 อย่าง แล้วเริ่มเล่นได้เลย</p>
            </span>
          </div>
          <Badge variant="outline" className="quick-time-badge">
            <Clock aria-hidden="true" />
            ประมาณ 30 วินาที
          </Badge>
        </header>

        <div className="quick-setup-grid">
          <section className="quick-step">
            <div className="quick-step-heading">
              <span>1</span>
              <Label htmlFor="category-select">เลือกชุดคำศัพท์</Label>
            </div>
            <div className="quick-select-wrap">
              <BookOpen aria-hidden="true" />
              <select
                id="category-select"
                aria-label="เลือกชุดคำศัพท์"
                value={settings.category}
                onChange={(event) => updateSettings({ category: event.target.value })}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category} · {categoryCounts[category] || 0} คำ
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" />
            </div>
          </section>

          <section className="quick-step">
            <div className="quick-step-heading">
              <span>2</span>
              <Label>จำนวนคำ</Label>
              <small>{availableCount} คำในชุดนี้</small>
            </div>
            <div className="quick-count-row">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="quick-stepper-button"
                aria-label="ลดจำนวนคำ"
                onClick={() => handleWordCountChange(currentWordCount - 1)}
                disabled={currentWordCount <= 1 || availableCount === 0}
              >
                <Minus aria-hidden="true" />
              </Button>
              <output className="quick-count-value" aria-live="polite">
                <strong>{currentWordCount}</strong>
                <span>คำ</span>
              </output>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="quick-stepper-button"
                aria-label="เพิ่มจำนวนคำ"
                onClick={() => handleWordCountChange(currentWordCount + 1)}
                disabled={currentWordCount >= availableCount || availableCount === 0}
              >
                <Plus aria-hidden="true" />
              </Button>
              <div className="quick-presets" aria-label="จำนวนคำแนะนำ">
                {[5, 10, 15].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={currentWordCount === preset}
                    disabled={availableCount < preset}
                    onClick={() => handleWordCountChange(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <fieldset className="quick-step quick-step-wide quick-input-step">
            <legend className="quick-step-heading">
              <span>3</span>
              วิธีควบคุม
            </legend>
            <div className="quick-mode-grid">
              {([
                ['camera', <Hand key="camera" aria-hidden="true" />, 'ใช้มือผ่านกล้อง', 'เหมาะกับกิจกรรมหน้าชั้น'],
                ['mouse', <MousePointer2 key="mouse" aria-hidden="true" />, 'เมาส์ / สัมผัส', 'เหมาะกับการทดลองระบบ'],
              ] as const).map(([mode, icon, title, description]) => {
                const isSelected = settings.inputMode === mode
                return (
                  <label
                    key={mode}
                    className={`quick-mode-card ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="inputMode"
                      value={mode}
                      checked={isSelected}
                      onChange={() => updateSettings({ inputMode: mode as InputMode })}
                    />
                    <span className="quick-mode-icon">{icon}</span>
                    <span className="quick-mode-copy">
                      <strong>{title}</strong>
                      <small>{description}</small>
                    </span>
                    {isSelected && <CheckCircle2 className="quick-mode-check" aria-hidden="true" />}
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>

        <div className="quick-summary" aria-live="polite">
          <span className="quick-summary-icon">
            <Layers3 aria-hidden="true" />
          </span>
          <span>
            <small>กิจกรรมที่กำลังจะเริ่ม</small>
            <strong>
              {settings.category} · {availableCount > 0 ? `${currentWordCount} คำ` : 'ไม่มีคำศัพท์'} · {inputModeLabel}
            </strong>
          </span>
          <Badge variant="outline" className="quick-ready-badge">พร้อมเริ่ม</Badge>
        </div>

        <Button
          className="start-button quick-start-button"
          size="lg"
          onClick={startGame}
          disabled={availableCount === 0}
        >
          เริ่มกิจกรรม ({currentWordCount} คำ)
          <ArrowRight aria-hidden="true" />
        </Button>

        {availableCount === 0 && (
          <div className="empty-word-alert quick-empty-alert" role="alert">
            <AlertCircle aria-hidden="true" />
            <div>
              <strong>ไม่พบคำศัพท์ในชุดนี้</strong>
              <p>เลือกชุดอื่น หรือเพิ่มคำศัพท์ก่อนเริ่มกิจกรรม</p>
              <Button variant="link" size="sm" asChild>
                <Link to="/words">
                  <FolderPlus aria-hidden="true" />
                  ไปยังคลังคำศัพท์
                </Link>
              </Button>
            </div>
          </div>
        )}

        <details className="advanced-settings">
          <summary>
            <span>
              <span className="advanced-summary-icon">
                <Gauge aria-hidden="true" />
              </span>
              <span>
                <strong>ปรับความยากและวิธีเล่น</strong>
                <small>ใช้ค่าแนะนำได้ หรือเปิดเพื่อปรับละเอียด</small>
              </span>
            </span>
            <ChevronDown className="advanced-chevron" aria-hidden="true" />
          </summary>

          <div className="advanced-settings-content">
            <fieldset className="advanced-setting">
              <legend>รูปแบบการสะกดคำ</legend>
              <div className="quick-mode-grid compact">
                {([
                  ['point', <Pointer key="point" aria-hidden="true" />, 'ชี้เรียงลำดับ', 'เลือกซ้ายไปขวา'],
                  ['drag', <MoveRight key="drag" aria-hidden="true" />, 'วางอิสระ', 'วางช่องไหนก่อนก็ได้'],
                ] as const).map(([mode, icon, title, description]) => {
                  const isSelected = settings.interactionMode === mode
                  return (
                    <label
                      key={mode}
                      className={`quick-mode-card compact ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="interactionMode"
                        value={mode}
                        checked={isSelected}
                        onChange={() => updateSettings({
                          interactionMode: mode as InteractionMode,
                        })}
                      />
                      <span className="quick-mode-icon">{icon}</span>
                      <span className="quick-mode-copy">
                        <strong>{title}</strong>
                        <small>{description}</small>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <div className="advanced-setting">
              <Label>จำนวนตัวอักษรหลอก</Label>
              <div className="advanced-button-group five">
                {[0, 1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-label={`${count} ตัวอักษรหลอก`}
                    aria-pressed={settings.distractorCount === count}
                    onClick={() => updateSettings({ distractorCount: count })}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            <div className="advanced-setting">
              <Label>เวลาชี้ค้างเพื่อเลือก</Label>
              <div className="advanced-button-group three">
                {[
                  { ms: 1000, label: '1.0 วิ', description: 'ง่าย' },
                  { ms: 900, label: '0.9 วิ', description: 'ปกติ' },
                  { ms: 800, label: '0.8 วิ', description: 'คล่อง' },
                ].map(({ ms, label, description }) => (
                  <button
                    key={ms}
                    type="button"
                    aria-pressed={settings.hoverDurationMs === ms}
                    onClick={() => updateSettings({ hoverDurationMs: ms })}
                  >
                    <strong>{label}</strong>
                    <small>{description}</small>
                  </button>
                ))}
              </div>
            </div>

            {settings.inputMode === 'camera' && (
              <div className="advanced-setting">
                <Label>ประสิทธิภาพกล้อง</Label>
                <div className="advanced-button-group two">
                  {([
                    ['smooth', 'ลื่นไหล', 'แนะนำสำหรับห้องเรียน'],
                    ['quality', 'ภาพละเอียด', 'เหมาะกับเครื่องประสิทธิภาพสูง'],
                  ] as const).map(([mode, label, description]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={settings.performanceMode === mode}
                      onClick={() => updateSettings({
                        performanceMode: mode as PerformanceMode,
                      })}
                    >
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </details>
      </GlassPanel>
    </main>
  )
}
