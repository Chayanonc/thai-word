import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderPlus,
  Hand,
  Layers,
  MousePointer,
  MoveRight,
  Minus,
  Plus,
  Pointer,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/ui/glass-panel'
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
    words.forEach((w) => {
      counts[w.category] = (counts[w.category] || 0) + 1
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

  const startGame = () => {
    if (availableCount === 0) return
    startSession()
    void navigate({ to: '/game' })
  }

  const handleWordCountChange = (newCount: number) => {
    const clamped = Math.max(1, Math.min(availableCount, newCount))
    updateSettings({ wordCount: clamped })
  }

  return (
    <main className="page setup-page">
      {/* Hero / Left Column */}
      <section className="hero">
        <div className="eyebrow">
          <Sparkles className="inline-block size-3.5 mr-1 text-violet-600" />
          กิจกรรมภาษาไทย ป.1 - ป.3
        </div>

        <h1>
          ชี้ให้ถูก{' '}
          <span className="hero-gradient-text">เรียงให้เป็นคำ</span>
        </h1>

        <p>
          กิจกรรมฝึกทักษะการสะกดคำภาษาไทยผ่านกล้อง AI ให้นักเรียนใช้ปลายนิ้วชี้เลือกตัวอักษรทีละตัว
          เรียนรู้ได้ง่าย ไม่ต้องสัมผัสจอ
        </p>

        {/* Feature Cards Grid */}
        <div className="feature-cards-grid">
          <div className="feature-card">
            <div className="feature-icon bg-violet-100 text-violet-700">
              <Hand className="size-5" />
            </div>
            <div>
              <strong>ชี้ด้วยปลายนิ้ว</strong>
              <p>ตรวจจับมือผ่านกล้อง ไม่ต้องสัมผัสหน้าจอ</p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon bg-emerald-100 text-emerald-700">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <strong>ปลอดภัย 100%</strong>
              <p>ประมวลผลในเครื่อง ไม่มีการบันทึกภาพ</p>
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-icon bg-amber-100 text-amber-700">
              <Trophy className="size-5" />
            </div>
            <div>
              <strong>เรียนรู้อย่างสนุก</strong>
              <p>ไม่หักคะแนน ให้ลองใหม่ได้เรื่อยๆ</p>
            </div>
          </div>
        </div>

        {/* Live Setup Preview Summary */}
        <div className="setup-preview-card">
          <div className="setup-preview-header">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">สถานะการตั้งค่าปัจจุบัน</span>
            </div>
          </div>
          <div className="setup-preview-tags">
            <span className="preview-chip">
              <BookOpen className="size-3.5 text-violet-600" />
              หมวด: <strong>{settings.category}</strong>
            </span>
            <span className="preview-chip">
              <Layers className="size-3.5 text-indigo-600" />
              จำนวน: <strong>{availableCount > 0 ? `${currentWordCount} คำ` : 'ไม่มีคำศัพท์'}</strong>
            </span>
            <span className="preview-chip">
              {settings.inputMode === 'camera' ? (
                <>
                  <Hand className="size-3.5 text-emerald-600" />
                  กล้อง AI
                </>
              ) : (
                <>
                  <MousePointer className="size-3.5 text-blue-600" />
                  เมาส์
                </>
              )}
            </span>
            <span className="preview-chip">
              <Clock className="size-3.5 text-amber-600" />
              ชี้ค้าง: <strong>{settings.hoverDurationMs / 1000}s</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Setup Form Card / Right Column */}
      <GlassPanel className="setup-card" aria-labelledby="setup-heading">
        <div className="section-heading">
          <span className="step-badge">1</span>
          <div>
            <h2 id="setup-heading">ตั้งค่ากิจกรรมก่อนเริ่ม</h2>
            <p>เลือกชุดคำศัพท์และโหมดการเล่นที่ต้องการ</p>
          </div>
        </div>

        {/* Section 1: Vocabulary & Difficulty */}
        <div className="setup-group">
          <div className="setup-group-title">
            <BookOpen className="size-4 text-violet-600" />
            <span>ชุดคำศัพท์และระดับความยาก</span>
          </div>

          <div className="form-grid">
            {/* Visual Category Select Cards */}
            <div className="field col-span-2">
              <div className="flex items-center justify-between mb-1">
                <span>เลือกชุดคำศัพท์</span>
                <span className="text-xs font-semibold text-violet-700">
                  กำลังเลือก: {settings.category} ({availableCount} คำ)
                </span>
              </div>
              <div className="category-card-grid">
                {categories.map((cat) => {
                  const isSelected = settings.category === cat
                  const count = categoryCounts[cat] || 0
                  return (
                    <button
                      key={cat}
                      type="button"
                      className={`category-select-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => updateSettings({ category: cat })}
                    >
                      <div className="flex items-center justify-between gap-1.5 w-full">
                        <span className="cat-name">{cat}</span>
                        {isSelected && <CheckCircle2 className="size-4 text-violet-600 shrink-0" />}
                      </div>
                      <span className={`cat-card-count ${isSelected ? 'active' : ''}`}>
                        {count} คำ
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Word Count with Stepper & Presets */}
            <div className="field col-span-2 sm:col-span-1">
              <span>จำนวนคำต่อกิจกรรม</span>
              <div className="stepper-input">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => handleWordCountChange(currentWordCount - 1)}
                  disabled={currentWordCount <= 1 || availableCount === 0}
                  aria-label="ลดจำนวนคำ"
                >
                  <Minus className="size-4" />
                </button>
                <span className="stepper-value">{currentWordCount}</span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => handleWordCountChange(currentWordCount + 1)}
                  disabled={currentWordCount >= availableCount || availableCount === 0}
                  aria-label="เพิ่มจำนวนคำ"
                >
                  <Plus className="size-4" />
                </button>
              </div>
              <div className="preset-pills">
                {[5, 10, 15].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`preset-pill ${currentWordCount === preset ? 'active' : ''}`}
                    disabled={availableCount < preset}
                    onClick={() => handleWordCountChange(preset)}
                  >
                    {preset} คำ
                  </button>
                ))}
                <button
                  type="button"
                  className={`preset-pill ${currentWordCount === availableCount && availableCount > 0 ? 'active' : ''}`}
                  disabled={availableCount === 0}
                  onClick={() => handleWordCountChange(availableCount)}
                >
                  ทั้งหมด
                </button>
              </div>
            </div>

            {/* Distractor Count Options */}
            <div className="field col-span-2 sm:col-span-1">
              <span>จำนวนตัวอักษรหลอก</span>
              <div className="pill-selector">
                {[0, 1, 2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={`pill-option ${settings.distractorCount === count ? 'selected' : ''}`}
                    onClick={() => updateSettings({ distractorCount: count })}
                  >
                    {count} ตัว
                  </button>
                ))}
              </div>
              <small>เริ่มต้นที่ 2 ตัวสำหรับ ป.1</small>
            </div>

            {/* Hover Duration Options */}
            <div className="field col-span-2 sm:col-span-1">
              <span>เวลาชี้ค้างเพื่อเลือก</span>
              <div className="duration-selector">
                {[
                  { ms: 1000, label: '1.0s', desc: 'ง่าย' },
                  { ms: 900, label: '0.9s', desc: 'ปกติ' },
                  { ms: 800, label: '0.8s', desc: 'คล่อง' },
                ].map(({ ms, label, desc }) => (
                  <button
                    key={ms}
                    type="button"
                    className={`duration-option ${settings.hoverDurationMs === ms ? 'selected' : ''}`}
                    onClick={() => updateSettings({ hoverDurationMs: ms })}
                  >
                    <span className="duration-label">{label}</span>
                    <span className="duration-desc">{desc}</span>
                  </button>
                ))}
              </div>
              <small>ป้องกันการเลือกตอนลากผ่าน</small>
            </div>
          </div>
        </div>

        {/* Section 2: Controls & Play Mode */}
        <div className="setup-group mt-6">
          <div className="setup-group-title">
            <SlidersHorizontal className="size-4 text-violet-600" />
            <span>โหมดการควบคุมและรูปแบบการเล่น</span>
          </div>

          <fieldset className="mode-picker-group">
            <legend className="mode-legend">วิธีควบคุม</legend>
            <div className="mode-grid">
              {([
                ['camera', <Hand key="cam" className="size-5 text-violet-600" />, 'กล้อง AI (ใช้มือ)', 'สำหรับนักเรียน ชี้ผ่านกล้อง'],
                ['mouse', <MousePointer key="mouse" className="size-5 text-blue-600" />, 'เมาส์ (สำหรับครู)', 'สำหรับครูทดลองระบบ'],
              ] as const).map(([mode, icon, title, description]) => {
                const isSelected = settings.inputMode === mode
                return (
                  <label
                    key={mode}
                    className={`mode-card ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="inputMode"
                      value={mode}
                      checked={isSelected}
                      onChange={() => updateSettings({ inputMode: mode as InputMode })}
                    />
                    <div className="mode-card-icon">{icon}</div>
                    <div className="mode-card-info">
                      <div className="flex items-center justify-between gap-1">
                        <strong>{title}</strong>
                        {isSelected && <CheckCircle2 className="size-4 text-violet-600 shrink-0" />}
                      </div>
                      <small>{description}</small>
                    </div>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="mode-picker-group mt-4">
            <legend className="mode-legend">วิธีเลือกตัวอักษร</legend>
            <div className="mode-grid">
              {([
                ['point', <Pointer key="pt" className="size-5 text-violet-600" />, 'ชี้เรียงลำดับ', 'ซ้ายไปขวา เหมาะกับผู้เริ่มต้น'],
                ['drag', <MoveRight key="drag" className="size-5 text-indigo-600" />, 'ลากวางอิสระ', 'เลือกวางช่องไหนก่อนก็ได้'],
              ] as const).map(([mode, icon, title, description]) => {
                const isSelected = settings.interactionMode === mode
                return (
                  <label
                    key={mode}
                    className={`mode-card ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="interactionMode"
                      value={mode}
                      checked={isSelected}
                      onChange={() => updateSettings({ interactionMode: mode as InteractionMode })}
                    />
                    <div className="mode-card-icon">{icon}</div>
                    <div className="mode-card-info">
                      <div className="flex items-center justify-between gap-1">
                        <strong>{title}</strong>
                        {isSelected && <CheckCircle2 className="size-4 text-violet-600 shrink-0" />}
                      </div>
                      <small>{description}</small>
                    </div>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset
            className={`mode-picker-group mt-4 ${settings.inputMode === 'mouse' ? 'disabled-group' : ''}`}
          >
            <legend className="mode-legend">ประสิทธิภาพกล้อง</legend>
            <div className="mode-grid">
              {([
                ['smooth', <Zap key="smooth" className="size-5 text-amber-500" />, 'ลื่นไหล', 'เหมาะกับเครื่องทั่วไป/สเปกต่ำ'],
                ['quality', <Sparkles key="qual" className="size-5 text-violet-600" />, 'คมชัด', 'เหมาะกับเครื่องสเปกสูง'],
              ] as const).map(([mode, icon, title, description]) => {
                const isSelected = settings.performanceMode === mode
                return (
                  <label
                    key={mode}
                    className={`mode-card ${isSelected ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="performanceMode"
                      value={mode}
                      disabled={settings.inputMode === 'mouse'}
                      checked={isSelected}
                      onChange={() => updateSettings({ performanceMode: mode as PerformanceMode })}
                    />
                    <div className="mode-card-icon">{icon}</div>
                    <div className="mode-card-info">
                      <div className="flex items-center justify-between gap-1">
                        <strong>{title}</strong>
                        {isSelected && <CheckCircle2 className="size-4 text-violet-600 shrink-0" />}
                      </div>
                      <small>{description}</small>
                    </div>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>

        {/* Start Action Button / Error Handling */}
        <div className="cta-container mt-8">
          <Button
            className="start-button w-full shadow-xl shadow-violet-500/20"
            size="lg"
            onClick={startGame}
            disabled={availableCount === 0}
          >
            <span className="flex items-center justify-center gap-2">
              เริ่มกิจกรรม ({currentWordCount} คำ)
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Button>

          {availableCount === 0 && (
            <div className="empty-word-alert mt-4">
              <AlertCircle className="size-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-sm">
                <p className="font-semibold text-amber-900">ไม่พบคำศัพท์ในหมวดนี้</p>
                <p className="text-amber-700">กรุณาเลือกหมวดอื่น หรือเพิ่มคำศัพท์ในคลังคำศัพท์ก่อนเริ่ม</p>
                <Link to="/words" className="inline-flex items-center gap-1 font-bold text-violet-700 hover:underline mt-1.5">
                  <FolderPlus className="size-4" /> ไปยังคลังคำศัพท์
                </Link>
              </div>
            </div>
          )}
        </div>
      </GlassPanel>
    </main>
  )
}
