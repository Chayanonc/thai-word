import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderPlus,
  Gamepad2,
  Hand,
  Layers,
  MousePointer,
  MoveRight,
  Minus,
  Plus,
  Pointer,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader } from '../components/ui/card'
import { GlassPanel } from '../components/ui/glass-panel'
import { Label } from '../components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { getOrderedCategories } from '../data/defaultWords'
import { useGameStore } from '../stores/useGameStore'
import type { InputMode, InteractionMode } from '../types/game'

export const Route = createFileRoute('/')({
  component: SetupPage,
})

function SetupPage() {
  const navigate = useNavigate()
  const words = useGameStore((state) => state.words)
  const settings = useGameStore((state) => state.settings)
  const updateSettings = useGameStore((state) => state.updateSettings)
  const startSession = useGameStore((state) => state.startSession)

  const [categoryFilter, setCategoryFilter] = useState<'all' | 'thai' | 'english'>('all')

  const categories = useMemo(
    () => ['ทั้งหมด', ...getOrderedCategories(words)],
    [words],
  )

  const filteredCategories = useMemo(() => {
    if (categoryFilter === 'thai') {
      return categories.filter((c) => c === 'ทั้งหมด' || !c.toLowerCase().startsWith('english'))
    }
    if (categoryFilter === 'english') {
      return categories.filter((c) => c === 'ทั้งหมด' || c.toLowerCase().startsWith('english'))
    }
    return categories
  }, [categories, categoryFilter])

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
      <section className="hero relative flex flex-col justify-between">
        {/* Decorative Glow Blob */}
        <div className="absolute -top-12 -left-12 size-72 bg-violet-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Badge
            variant="secondary"
            className="mb-3 bg-gradient-to-r from-violet-100 to-indigo-100 text-violet-800 hover:bg-violet-200 px-3.5 py-1 text-xs font-bold rounded-full border border-violet-200 shadow-xs"
          >
            <Sparkles className="inline-block size-3.5 mr-1.5 text-violet-600 animate-pulse" />
            กิจกรรมสะกดคำสำหรับ ป.1 - ป.3
          </Badge>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-3">
            ชี้ให้ถูก{' '}
            <span className="hero-gradient-text bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              เรียงให้เป็นคำ
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-xl">
            สื่อการสอนสะกดคำภาษาไทยและภาษาอังกฤษผ่านกล้อง AI ให้นักเรียนใช้ปลายนิ้วชี้เลือกตัวอักษรทีละตัว
            ฝึกฝนได้ง่าย ไร้สัมผัส ไร้แรงกดดัน
          </p>

          {/* Feature Highlights Grid */}
          <div className="feature-cards-grid grid grid-cols-3 gap-2.5 mb-6">
            <Card className="feature-card border-violet-100 bg-white/80 backdrop-blur-md shadow-xs hover:shadow-md transition-all">
              <CardContent className="p-3 flex flex-col items-start gap-2">
                <div className="feature-icon bg-gradient-to-br from-violet-500 to-indigo-600 text-white p-2 rounded-xl shadow-sm">
                  <Hand className="size-4" />
                </div>
                <div>
                  <strong className="text-xs font-bold text-slate-800 block">ชี้ด้วยปลายนิ้ว</strong>
                  <p className="text-[11px] text-slate-500 leading-tight m-0 mt-0.5">ตรวจจับมือด้วย AI</p>
                </div>
              </CardContent>
            </Card>

            <Card className="feature-card border-emerald-100 bg-white/80 backdrop-blur-md shadow-xs hover:shadow-md transition-all">
              <CardContent className="p-3 flex flex-col items-start gap-2">
                <div className="feature-icon bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-2 rounded-xl shadow-sm">
                  <ShieldCheck className="size-4" />
                </div>
                <div>
                  <strong className="text-xs font-bold text-slate-800 block">ปลอดภัย 100%</strong>
                  <p className="text-[11px] text-slate-500 leading-tight m-0 mt-0.5">ไม่บันทึกภาพกล้อง</p>
                </div>
              </CardContent>
            </Card>

            <Card className="feature-card border-amber-100 bg-white/80 backdrop-blur-md shadow-xs hover:shadow-md transition-all">
              <CardContent className="p-3 flex flex-col items-start gap-2">
                <div className="feature-icon bg-gradient-to-br from-amber-500 to-orange-600 text-white p-2 rounded-xl shadow-sm">
                  <Trophy className="size-4" />
                </div>
                <div>
                  <strong className="text-xs font-bold text-slate-800 block">เรียนรู้อย่างสนุก</strong>
                  <p className="text-[11px] text-slate-500 leading-tight m-0 mt-0.5">ลองใหม่ได้เสรี</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Setup Preview Panel */}
          <Card className="setup-preview-card border-violet-200/80 bg-gradient-to-br from-white/95 via-violet-50/30 to-indigo-50/40 shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="p-3.5 pb-2 border-b border-violet-100/60 bg-white/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">สรุปการตั้งค่าปัจจุบัน</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 font-bold px-2 py-0.5">
                  พร้อมเริ่มกิจกรรม
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-3.5">
              <div className="setup-preview-tags flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="bg-white text-slate-800 border border-slate-200 font-semibold px-2.5 py-1 text-xs shadow-xs flex items-center gap-1">
                  <BookOpen className="size-3.5 text-violet-600" />
                  หมวด: <strong className="text-violet-900 font-bold">{settings.category}</strong>
                </Badge>

                <Badge variant="secondary" className="bg-white text-slate-800 border border-slate-200 font-semibold px-2.5 py-1 text-xs shadow-xs flex items-center gap-1">
                  <Layers className="size-3.5 text-indigo-600" />
                  จำนวน: <strong className="text-indigo-900 font-bold">{availableCount > 0 ? `${currentWordCount} คำ` : 'ไม่มีคำศัพท์'}</strong>
                </Badge>

                <Badge variant="secondary" className="bg-white text-slate-800 border border-slate-200 font-semibold px-2.5 py-1 text-xs shadow-xs flex items-center gap-1">
                  {settings.inputMode === 'camera' ? (
                    <>
                      <Hand className="size-3.5 text-emerald-600" />
                      โหมด: <strong className="text-emerald-900 font-bold">กล้อง AI</strong>
                    </>
                  ) : (
                    <>
                      <MousePointer className="size-3.5 text-blue-600" />
                      โหมด: <strong className="text-blue-900 font-bold">เมาส์</strong>
                    </>
                  )}
                </Badge>

                <Badge variant="secondary" className="bg-white text-slate-800 border border-slate-200 font-semibold px-2.5 py-1 text-xs shadow-xs flex items-center gap-1">
                  <Clock className="size-3.5 text-amber-600" />
                  เวลาชี้ค้าง: <strong className="text-amber-900 font-bold">{settings.hoverDurationMs / 1000} วิ</strong>
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Setup Form Card / Right Column with Compact Tabs */}
      <GlassPanel className="setup-card relative p-5 sm:p-6 rounded-3xl border-white/80 bg-white/85 backdrop-blur-xl shadow-xl flex flex-col justify-between" aria-labelledby="setup-heading">
        <div>
          <div className="section-heading flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="step-badge size-8 rounded-xl bg-violet-600 text-white font-extrabold flex items-center justify-center text-sm shadow-md shadow-violet-500/25">
                1
              </span>
              <div>
                <h2 id="setup-heading" className="text-lg font-extrabold text-slate-900 m-0">ตั้งค่ากิจกรรม</h2>
                <p className="text-xs text-slate-500 m-0">ปรับแต่งบทเรียนและโหมดการเล่นสั้นๆ</p>
              </div>
            </div>
          </div>

          {/* Compact 2-Tab Setup Layout */}
          <Tabs defaultValue="word" className="w-full">
            <TabsList className="grid grid-cols-2 bg-slate-100/90 p-1 mb-4 rounded-xl">
              <TabsTrigger value="word" className="text-xs font-bold py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-violet-700 data-[state=active]:shadow-xs">
                <BookOpen className="size-3.5 mr-1.5 inline-block" />
                1. เลือกชุดคำศัพท์
              </TabsTrigger>
              <TabsTrigger value="mode" className="text-xs font-bold py-2 rounded-lg data-[state=active]:bg-white data-[state=active]:text-violet-700 data-[state=active]:shadow-xs">
                <Gamepad2 className="size-3.5 mr-1.5 inline-block" />
                2. โหมดการเล่น & กล้อง
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: VOCABULARY & WORD SELECTION */}
            <TabsContent value="word" className="space-y-4 m-0">
              {/* Category Filter Chips & Compact Scroll Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="font-bold text-slate-700 text-xs">เลือกหมวดหมู่คำศัพท์</Label>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant={categoryFilter === 'all' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-6 px-2 text-[10px] font-bold"
                      onClick={() => setCategoryFilter('all')}
                    >
                      ทั้งหมด
                    </Button>
                    <Button
                      type="button"
                      variant={categoryFilter === 'thai' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-6 px-2 text-[10px] font-bold"
                      onClick={() => setCategoryFilter('thai')}
                    >
                      ภาษาไทย
                    </Button>
                    <Button
                      type="button"
                      variant={categoryFilter === 'english' ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-6 px-2 text-[10px] font-bold"
                      onClick={() => setCategoryFilter('english')}
                    >
                      English
                    </Button>
                  </div>
                </div>

                {/* Compact Scrollable Category Cards Grid */}
                <div className="category-card-grid grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {filteredCategories.map((cat) => {
                    const isSelected = settings.category === cat
                    const count = categoryCounts[cat] || 0
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`category-select-card flex flex-col justify-between p-2.5 rounded-xl border transition-all text-left ${isSelected ? 'selected border-violet-500 bg-violet-50/70 ring-2 ring-violet-500/20 shadow-xs' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'}`}
                        onClick={() => updateSettings({ category: cat })}
                      >
                        <div className="flex items-center justify-between gap-1 w-full mb-1">
                          <span className="cat-name font-bold text-xs text-slate-800 truncate">{cat}</span>
                          {isSelected && <CheckCircle2 className="size-3.5 text-violet-600 shrink-0" />}
                        </div>
                        <Badge variant={isSelected ? 'default' : 'secondary'} className={`text-[10px] px-1.5 py-0 w-fit ${isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                          {count} คำ
                        </Badge>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Word Count Stepper & Presets */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1.5">
                  <Label className="font-bold text-slate-700 text-xs">จำนวนคำต่อกิจกรรม</Label>
                  <div className="stepper-input flex items-center justify-between p-1.5 rounded-xl border border-slate-200 bg-slate-50/60">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="stepper-btn h-8 w-8 p-0 rounded-lg bg-white border-slate-200 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700"
                      onClick={() => handleWordCountChange(currentWordCount - 1)}
                      disabled={currentWordCount <= 1 || availableCount === 0}
                    >
                      <Minus className="size-3.5" />
                    </Button>

                    <div className="text-center">
                      <span className="stepper-value font-extrabold text-xl text-violet-900 block leading-none">{currentWordCount}</span>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="stepper-btn h-8 w-8 p-0 rounded-lg bg-white border-slate-200 hover:bg-violet-50 hover:border-violet-300 hover:text-violet-700"
                      onClick={() => handleWordCountChange(currentWordCount + 1)}
                      disabled={currentWordCount >= availableCount || availableCount === 0}
                    >
                      <Plus className="size-3.5" />
                    </Button>
                  </div>

                  <div className="preset-pills flex gap-1 mt-1">
                    {[5, 10, 15].map((preset) => (
                      <Button
                        key={preset}
                        type="button"
                        variant={currentWordCount === preset ? 'default' : 'outline'}
                        size="sm"
                        className={`preset-pill text-[11px] h-7 flex-1 rounded-lg font-bold ${currentWordCount === preset ? 'bg-violet-600 text-white' : 'bg-white text-slate-700 border-slate-200'}`}
                        disabled={availableCount < preset}
                        onClick={() => handleWordCountChange(preset)}
                      >
                        {preset} คำ
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Distractor Count Options */}
                <div className="space-y-1.5">
                  <Label className="font-bold text-slate-700 text-xs">จำนวนตัวอักษรหลอก</Label>
                  <div className="pill-selector flex gap-1">
                    {[0, 1, 2, 3, 4].map((count) => (
                      <Button
                        key={count}
                        type="button"
                        variant={settings.distractorCount === count ? 'default' : 'outline'}
                        size="sm"
                        className={`pill-option h-8 flex-1 font-bold text-xs rounded-lg ${settings.distractorCount === count ? 'bg-amber-500 text-white' : 'bg-white text-slate-700 border-slate-200'}`}
                        onClick={() => updateSettings({ distractorCount: count })}
                      >
                        {count}
                      </Button>
                    ))}
                  </div>
                  <small className="text-slate-500 text-[10px] block mt-1">เริ่มต้นแนะนำ 2 ตัวหลอก</small>
                </div>
              </div>
            </TabsContent>

            {/* TAB 2: CONTROLS & PLAY MODES */}
            <TabsContent value="mode" className="space-y-4 m-0">
              <fieldset className="mode-picker-group">
                <legend className="mode-legend font-bold text-slate-700 text-xs mb-2">1. วิธีควบคุมระบบ</legend>
                <div className="mode-grid grid grid-cols-2 gap-2.5">
                  {([
                    ['camera', <Hand key="cam" className="size-4 text-emerald-600" />, 'กล้อง AI (ใช้มือ)', 'ชี้ปลายนิ้วผ่านกล้อง ไม่แตะจอ'],
                    ['mouse', <MousePointer key="mouse" className="size-4 text-blue-600" />, 'เมาส์ / สัมผัส', 'ใช้เมาส์คลิก หรือแตะจอ'],
                  ] as const).map(([mode, icon, title, description]) => {
                    const isSelected = settings.inputMode === mode
                    return (
                      <label
                        key={mode}
                        className={`mode-card flex items-start gap-2.5 p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? 'selected border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-500/20' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                      >
                        <input
                          type="radio"
                          name="inputMode"
                          value={mode}
                          checked={isSelected}
                          className="sr-only"
                          onChange={() => updateSettings({ inputMode: mode as InputMode })}
                        />
                        <div className="mode-card-icon p-1.5 rounded-lg bg-slate-100 shrink-0">{icon}</div>
                        <div className="mode-card-info flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <strong className="text-xs font-bold text-slate-800 truncate">{title}</strong>
                            {isSelected && <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />}
                          </div>
                          <small className="text-[10px] text-slate-500 leading-tight block mt-0.5 truncate">{description}</small>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className="mode-picker-group">
                <legend className="mode-legend font-bold text-slate-700 text-xs mb-2">2. รูปแบบการสะกดคำ</legend>
                <div className="mode-grid grid grid-cols-2 gap-2.5">
                  {([
                    ['point', <Pointer key="pt" className="size-4 text-violet-600" />, 'ชี้เรียงลำดับ', 'เลือกเรียงซ้ายไปขวา'],
                    ['drag', <MoveRight key="drag" className="size-4 text-indigo-600" />, 'วางอิสระ', 'เลือกวางช่องไหนก่อนก็ได้'],
                  ] as const).map(([mode, icon, title, description]) => {
                    const isSelected = settings.interactionMode === mode
                    return (
                      <label
                        key={mode}
                        className={`mode-card flex items-start gap-2.5 p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? 'selected border-violet-500 bg-violet-50/50 ring-2 ring-violet-500/20' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                      >
                        <input
                          type="radio"
                          name="interactionMode"
                          value={mode}
                          checked={isSelected}
                          className="sr-only"
                          onChange={() => updateSettings({ interactionMode: mode as InteractionMode })}
                        />
                        <div className="mode-card-icon p-1.5 rounded-lg bg-slate-100 shrink-0">{icon}</div>
                        <div className="mode-card-info flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <strong className="text-xs font-bold text-slate-800 truncate">{title}</strong>
                            {isSelected && <CheckCircle2 className="size-3.5 text-violet-600 shrink-0" />}
                          </div>
                          <small className="text-[10px] text-slate-500 leading-tight block mt-0.5 truncate">{description}</small>
                        </div>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              {/* Hover Delay Options */}
              <div className="space-y-1.5">
                <Label className="font-bold text-slate-700 text-xs">3. ระยะเวลาชี้ค้างเพื่อเลือก</Label>
                <div className="duration-selector grid grid-cols-3 gap-2">
                  {[
                    { ms: 1000, label: '1.0 วิ', desc: 'ผ่อนคลาย (ง่าย)' },
                    { ms: 900, label: '0.9 วิ', desc: 'มาตรฐาน (ปกติ)' },
                    { ms: 800, label: '0.8 วิ', desc: 'ว่องไว (คล่อง)' },
                  ].map(({ ms, label, desc }) => (
                    <Button
                      key={ms}
                      type="button"
                      variant={settings.hoverDurationMs === ms ? 'default' : 'outline'}
                      size="sm"
                      className={`duration-option h-10 flex-1 flex flex-col items-center justify-center p-1 rounded-xl ${settings.hoverDurationMs === ms ? 'bg-violet-600 text-white' : 'bg-white text-slate-700 border-slate-200'}`}
                      onClick={() => updateSettings({ hoverDurationMs: ms })}
                    >
                      <span className="duration-label font-bold text-xs">{label}</span>
                      <span className={`duration-desc text-[9px] ${settings.hoverDurationMs === ms ? 'text-violet-100' : 'text-slate-400'}`}>{desc}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Start Action Button / Error Alert */}
        <div className="cta-container mt-5 pt-3 border-t border-slate-100">
          <Button
            className="start-button w-full h-12 rounded-xl text-base font-extrabold bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            size="lg"
            onClick={startGame}
            disabled={availableCount === 0}
          >
            <span className="flex items-center justify-center gap-2">
              เริ่มกิจกรรม ({currentWordCount} คำ)
              <ArrowRight className="size-4" />
            </span>
          </Button>

          {availableCount === 0 && (
            <div className="empty-word-alert mt-3 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200">
              <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <p className="font-bold text-amber-900 m-0">ไม่พบคำศัพท์ในหมวดนี้</p>
                <p className="text-amber-700 text-[11px] m-0 mt-0.5">กรุณาเลือกหมวดอื่น หรือเพิ่มคำศัพท์ในคลังคำศัพท์</p>
                <Button variant="link" size="sm" asChild className="p-0 h-auto font-bold text-violet-700 mt-1">
                  <Link to="/words">
                    <FolderPlus className="size-3.5 mr-1" /> ไปยังคลังคำศัพท์
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </GlassPanel>
    </main>
  )
}
