import { createFileRoute } from '@tanstack/react-router'
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FolderPlus,
  Grid,
  Layers,
  List,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react'
import { type FormEvent, useMemo, useRef, useState } from 'react'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent } from '../components/ui/card'
import { GlassPanel } from '../components/ui/glass-panel'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '../components/ui/tooltip'
import { getOrderedCategories } from '../data/defaultWords'
import { autoTokenizeArray } from '../features/game/domain/autoTokenize'
import { WordSpeechService } from '../features/game/audio/WordSpeechService'
import { useGameStore } from '../stores/useGameStore'
import type { Difficulty, WordEntry } from '../types/game'

export const Route = createFileRoute('/words')({
  component: WordsPage,
})

interface WordFormData {
  text: string
  tokens: string
  distractors: string
  category: string
  difficulty: Difficulty
}

const emptyForm: WordFormData = {
  text: '',
  tokens: '',
  distractors: '',
  category: 'ทั่วไป',
  difficulty: 'easy',
}

const parseList = (value: string) =>
  value
    .split(/[|,]/)
    .map((item) => item.trim())
    .filter(Boolean)

const THAI_TONE_MARKS = ['่', '้', '๊', '๋', '็', '์', 'ํ']
const THAI_VOWELS = ['ิ', 'ี', 'ึ', 'ื', 'ุ', 'ู', 'ะ', 'า', 'ำ', 'เ', 'แ', 'โ', 'ใ', 'ไ', 'อ']
const COMMON_THAI_CHARACTERS = [
  'ก', 'ข', 'ค', 'ง', 'จ', 'ฉ', 'ช', 'ซ', 'ด', 'ต', 'ถ', 'ท', 'น', 'บ', 'ป', 'ผ', 'พ', 'ม', 'ย', 'ร', 'ล', 'ว', 'ส', 'ห', 'อ'
]

function WordsPage() {
  const words = useGameStore((state) => state.words)
  const addWord = useGameStore((state) => state.addWord)
  const updateWord = useGameStore((state) => state.updateWord)
  const deleteWord = useGameStore((state) => state.deleteWord)
  const replaceWords = useGameStore((state) => state.replaceWords)
  const restoreDefaultWords = useGameStore((state) => state.restoreDefaultWords)

  const [form, setForm] = useState<WordFormData>(emptyForm)

  // Answer Tokens State
  const [tokenTiles, setTokenTiles] = useState<string[]>([])
  const [tokenEditorMode, setTokenEditorMode] = useState<'visual' | 'text'>('visual')
  const [customCharInput, setCustomCharInput] = useState('')

  // Distractor Tokens State
  const [distractorTiles, setDistractorTiles] = useState<string[]>([])
  const [distractorEditorMode, setDistractorEditorMode] = useState<'visual' | 'text'>('visual')
  const [customDistractorInput, setCustomDistractorInput] = useState('')

  const [editingId, setEditingId] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด')
  const [searchQuery, setSearchQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'grouped'>('grid')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [activeAudioWord, setActiveAudioWord] = useState<string | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  const speechService = useMemo(() => new WordSpeechService(), [])

  // Categories list
  const categories = useMemo(
    () => ['ทั้งหมด', ...getOrderedCategories(words)],
    [words],
  )

  // Category counts dictionary
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ทั้งหมด: words.length }
    words.forEach((w) => {
      counts[w.category] = (counts[w.category] || 0) + 1
    })
    return counts
  }, [words])

  // Difficulty stats
  const difficultyStats = useMemo(() => {
    const stats = { easy: 0, medium: 0, hard: 0 }
    words.forEach((w) => {
      if (w.difficulty in stats) stats[w.difficulty]++
    })
    return stats
  }, [words])

  // Filtered words
  const filteredWords = useMemo(() => {
    return words.filter((word) => {
      const matchesCategory =
        selectedCategory === 'ทั้งหมด' || word.category === selectedCategory
      const query = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !query ||
        word.text.toLowerCase().includes(query) ||
        word.category.toLowerCase().includes(query) ||
        word.answerTokens.join('').toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [words, selectedCategory, searchQuery])

  // Grouped words for Grouped View
  const groupedWords = useMemo(() => {
    const groups: Record<string, WordEntry[]> = {}
    filteredWords.forEach((word) => {
      if (!groups[word.category]) {
        groups[word.category] = []
      }
      groups[word.category].push(word)
    })
    return groups
  }, [filteredWords])

  // Sync tokenTiles array with form.tokens string
  const syncTokens = (newTiles: string[]) => {
    setTokenTiles(newTiles)
    setForm((current) => ({
      ...current,
      tokens: newTiles.join(' | '),
    }))
  }

  // Sync distractorTiles array with form.distractors string
  const syncDistractors = (newTiles: string[]) => {
    setDistractorTiles(newTiles)
    setForm((current) => ({
      ...current,
      distractors: newTiles.join(' | '),
    }))
  }

  const updateField = <K extends keyof WordFormData>(key: K, value: WordFormData[K]) => {
    setForm((current) => {
      const updated = { ...current, [key]: value }
      // Auto-tokenize when user enters word text
      if (key === 'text' && typeof value === 'string') {
        const autoTiles = autoTokenizeArray(value)
        setTokenTiles(autoTiles)
        updated.tokens = autoTiles.join(' | ')
      }
      return updated
    })
  }

  const resetForm = () => {
    setForm(emptyForm)
    setTokenTiles([])
    setDistractorTiles([])
    setCustomCharInput('')
    setCustomDistractorInput('')
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleAutoTokenize = () => {
    if (!form.text.trim()) return
    const autoTiles = autoTokenizeArray(form.text)
    syncTokens(autoTiles)
  }

  // Answer Tile Operations
  const removeTile = (index: number) => {
    const updated = tokenTiles.filter((_, i) => i !== index)
    syncTokens(updated)
  }

  const moveTile = (index: number, delta: number) => {
    const newIndex = index + delta
    if (newIndex < 0 || newIndex >= tokenTiles.length) return
    const updated = [...tokenTiles]
    const temp = updated[index]
    updated[index] = updated[newIndex]
    updated[newIndex] = temp
    syncTokens(updated)
  }

  const appendToken = (char: string) => {
    if (!char.trim()) return
    syncTokens([...tokenTiles, char.trim()])
  }

  const addCustomToken = () => {
    if (!customCharInput.trim()) return
    const chars = autoTokenizeArray(customCharInput)
    syncTokens([...tokenTiles, ...chars])
    setCustomCharInput('')
  }

  // Distractor Tile Operations
  const removeDistractorTile = (index: number) => {
    const updated = distractorTiles.filter((_, i) => i !== index)
    syncDistractors(updated)
  }

  const moveDistractorTile = (index: number, delta: number) => {
    const newIndex = index + delta
    if (newIndex < 0 || newIndex >= distractorTiles.length) return
    const updated = [...distractorTiles]
    const temp = updated[index]
    updated[index] = updated[newIndex]
    updated[newIndex] = temp
    syncDistractors(updated)
  }

  const appendDistractorToken = (char: string) => {
    if (!char.trim()) return
    syncDistractors([...distractorTiles, char.trim()])
  }

  const addCustomDistractorToken = () => {
    if (!customDistractorInput.trim()) return
    const chars = autoTokenizeArray(customDistractorInput)
    syncDistractors([...distractorTiles, ...chars])
    setCustomDistractorInput('')
  }

  const handleRandomDistractors = () => {
    const existing = [...tokenTiles, ...distractorTiles]
    const available = COMMON_THAI_CHARACTERS.filter((c) => !existing.includes(c))
    const shuffled = [...available].sort(() => Math.random() - 0.5)
    const picked = shuffled.slice(0, 3)
    syncDistractors([...distractorTiles, ...picked])
  }

  const submitWord = (event: FormEvent) => {
    event.preventDefault()
    const answerTokens = tokenTiles.length > 0 ? tokenTiles : parseList(form.tokens)
    const distractors = distractorTiles.length > 0 ? distractorTiles : parseList(form.distractors)

    if (!form.text.trim() || answerTokens.length === 0 || !form.category.trim()) {
      setMessage('กรุณากรอกคำศัพท์ หมวดหมู่ และลำดับตัวอักษรให้ครบ')
      return
    }

    const payload = {
      text: form.text.trim(),
      answerTokens,
      distractors,
      category: form.category.trim(),
      difficulty: form.difficulty,
    }

    if (editingId) {
      updateWord(editingId, payload)
      setMessage(`แก้ไขคำว่า “${payload.text}” เรียบร้อยแล้ว`)
    } else {
      addWord(payload)
      setMessage(`เพิ่มคำว่า “${payload.text}” เรียบร้อยแล้ว`)
    }
    resetForm()
  }

  const editWord = (word: WordEntry) => {
    setEditingId(word.id)
    setTokenTiles(word.answerTokens)
    setDistractorTiles(word.distractors)
    setForm({
      text: word.text,
      tokens: word.answerTokens.join(' | '),
      distractors: word.distractors.join(' | '),
      category: word.category,
      difficulty: word.difficulty,
    })
    setMessage('')
    setIsFormOpen(true)
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }

  const removeWord = (word: WordEntry) => {
    if (window.confirm(`ต้องการลบคำว่า “${word.text}” ใช่หรือไม่?`)) {
      deleteWord(word.id)
      setMessage(`ลบคำว่า “${word.text}” เรียบร้อยแล้ว`)
      if (editingId === word.id) resetForm()
    }
  }

  const handleSpeech = (wordText: string) => {
    setActiveAudioWord(wordText)
    speechService.speak(wordText)
    setTimeout(() => setActiveAudioWord(null), 1200)
  }

  const exportWords = () => {
    const blob = new Blob([JSON.stringify(words, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'thai-word-game-words.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const importWords = async (file?: File) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      if (!Array.isArray(parsed) || !parsed.every(isWordEntry)) {
        throw new Error('รูปแบบไฟล์ไม่ถูกต้อง')
      }
      replaceWords(parsed)
      setMessage(`นำเข้าคำศัพท์ ${parsed.length} คำเรียบร้อยแล้ว`)
    } catch {
      setMessage('นำเข้าไม่สำเร็จ กรุณาตรวจสอบว่าเป็นไฟล์คำศัพท์ JSON ที่ถูกต้อง')
    } finally {
      if (importRef.current) importRef.current.value = ''
    }
  }

  return (
    <main className="page words-page">
      {/* Page Header Banner */}
      <section className="page-intro">
        <div>
          <Badge variant="secondary" className="mb-2 bg-violet-100/90 text-violet-700 hover:bg-violet-100 px-3 py-1 font-semibold border border-violet-200">
            <BookOpen className="inline-block size-3.5 mr-1 text-violet-600" />
            คลังคำศัพท์ของคุณครู
          </Badge>
          <h1>จัดการและเพิ่มชุดคำศัพท์</h1>
          <p>
            ปรับแต่งหมวดหมู่ กำหนดลำดับการผสมคำ และตัวอักษรหลอกเพื่อให้เหมาะกับบทเรียนในชั้นเรียน
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="toolbar flex items-center gap-2">
          <Button
            className="bg-violet-600 hover:bg-violet-700 text-white font-bold"
            onClick={() => {
              resetForm()
              setIsFormOpen(!isFormOpen)
            }}
          >
            <Plus className="size-4 mr-1" />
            เพิ่มคำศัพท์ใหม่
          </Button>

          <Button variant="outline" size="sm" onClick={exportWords}>
            <Download className="size-4 mr-1" />
            ส่งออก JSON
          </Button>

          <Button variant="outline" size="sm" onClick={() => importRef.current?.click()}>
            <Upload className="size-4 mr-1" />
            นำเข้า JSON
          </Button>
          <input
            ref={importRef}
            className="visually-hidden"
            type="file"
            accept="application/json"
            onChange={(event) => void importWords(event.target.files?.[0])}
          />
        </div>
      </section>

      {/* Stats Summary Cards */}
      <div className="words-stats-row grid grid-cols-3 gap-4 my-6">
        <Card className="stat-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="stat-icon bg-violet-100 text-violet-700 p-3 rounded-xl">
              <Layers className="size-5" />
            </div>
            <div>
              <span className="stat-number text-2xl font-extrabold text-slate-800 block">{words.length}</span>
              <span className="stat-label text-xs text-slate-500 font-medium">คำศัพท์ทั้งหมด</span>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="stat-icon bg-indigo-100 text-indigo-700 p-3 rounded-xl">
              <BookOpen className="size-5" />
            </div>
            <div>
              <span className="stat-number text-2xl font-extrabold text-slate-800 block">{categories.length - 1}</span>
              <span className="stat-label text-xs text-slate-500 font-medium">หมวดหมู่</span>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card border-slate-200 bg-white/90 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3.5">
            <div className="stat-icon bg-emerald-100 text-emerald-700 p-3 rounded-xl">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Badge variant="outline" className="bg-emerald-50 text-emerald-800 border-emerald-200">ง่าย: {difficultyStats.easy}</Badge>
                <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-200">กลาง: {difficultyStats.medium}</Badge>
                <Badge variant="outline" className="bg-rose-50 text-rose-800 border-rose-200">ยาก: {difficultyStats.hard}</Badge>
              </div>
              <span className="stat-label text-xs text-slate-500 font-medium mt-1 block">สถิติระดับความยาก</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Message notification */}
      {message && (
        <div className="inline-message flex items-center gap-2 p-3 rounded-xl bg-violet-50 border border-violet-200 text-violet-900 text-sm mb-6" role="status">
          <Sparkles className="size-4 text-violet-600 shrink-0" />
          <span>{message}</span>
          <Button variant="ghost" size="sm" className="ml-auto h-6 w-6 p-0 text-slate-400 hover:text-slate-600" onClick={() => setMessage('')}>
            <X className="size-4" />
          </Button>
        </div>
      )}

      {/* Word Add / Edit Form Panel */}
      {(isFormOpen || editingId) && (
        <GlassPanel className="word-editor-card mb-8 p-6" aria-labelledby="word-editor-heading">
          <div className="section-heading compact flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <span className="step-badge">{editingId ? '✎' : '+'}</span>
              <div>
                <h2 id="word-editor-heading" className="text-xl font-bold text-slate-800">{editingId ? 'แก้ไขคำศัพท์' : 'เพิ่มคำศัพท์ใหม่'}</h2>
                <p className="text-xs text-slate-500">พิมพ์คำศัพท์ ระบบจะสปลิตลำดับตัวอักษรให้อัตโนมัติ</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={resetForm}>
              <X className="size-5" />
            </Button>
          </div>

          <form className="word-form grid grid-cols-2 gap-4" onSubmit={submitWord}>
            {/* Word Input */}
            <div className="field col-span-2 sm:col-span-1 space-y-1.5">
              <Label className="font-semibold text-slate-700">คำศัพท์ (ภาษาไทย)</Label>
              <Input
                value={form.text}
                onChange={(event) => updateField('text', event.target.value)}
                placeholder="เช่น มะนาว"
                className="h-11"
              />
            </div>

            {/* Category Input & Quick Chips */}
            <div className="field col-span-2 sm:col-span-1 space-y-1.5">
              <Label className="font-semibold text-slate-700">หมวดหมู่คำศัพท์</Label>
              <Input
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                placeholder="เช่น ผลไม้"
                className="h-11"
              />
              <div className="quick-category-chips flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-xs text-slate-500 font-medium">หมวดที่มีอยู่:</span>
                {categories.filter((c) => c !== 'ทั้งหมด').map((cat) => {
                  const count = categoryCounts[cat] || 0
                  return (
                    <Button
                      key={cat}
                      type="button"
                      variant={form.category === cat ? 'secondary' : 'outline'}
                      size="sm"
                      className={`quick-chip text-xs h-7 px-2.5 rounded-full ${form.category === cat ? 'bg-violet-100 text-violet-800 border-violet-300 font-bold' : ''}`}
                      onClick={() => updateField('category', cat)}
                    >
                      <span>{cat}</span>
                      <span className="text-[10px] ml-1 opacity-75">({count})</span>
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Interactive Visual Token Builder */}
            <div className="field col-span-2 space-y-1.5">
              <div className="flex items-center justify-between mb-1">
                <Label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Layers className="size-4 text-violet-600" />
                  ลำดับตัวอักษรที่ต้องเลือก (เรียงตามลำดับ)
                </Label>

                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-xs text-violet-700 hover:underline p-0 h-auto font-semibold"
                  onClick={() => setTokenEditorMode(tokenEditorMode === 'visual' ? 'text' : 'visual')}
                >
                  {tokenEditorMode === 'visual' ? '📝 สลับเป็นโหมดพิมพ์คั่น |' : '🎨 สลับเป็นโหมดไทล์รูปภาพ'}
                </Button>
              </div>

              {tokenEditorMode === 'visual' ? (
                <div className="visual-token-builder">
                  {/* Interactive Token Tiles Container */}
                  <div className="token-tiles-container">
                    {tokenTiles.length > 0 ? (
                      tokenTiles.map((tile, index) => (
                        <div key={`${tile}-${index}`} className="interactive-token-tile">
                          <span className="tile-order-badge">{index + 1}</span>
                          <span className="tile-char">{tile}</span>

                          {/* Move & Remove Controls */}
                          <div className="tile-controls">
                            <button
                              type="button"
                              className="tile-btn move-btn"
                              disabled={index === 0}
                              onClick={() => moveTile(index, -1)}
                              title="ย้ายไปทางซ้าย"
                            >
                              <ChevronLeft className="size-3" />
                            </button>
                            <button
                              type="button"
                              className="tile-btn move-btn"
                              disabled={index === tokenTiles.length - 1}
                              onClick={() => moveTile(index, 1)}
                              title="ย้ายไปทางขวา"
                            >
                              <ChevronRight className="size-3" />
                            </button>
                            <button
                              type="button"
                              className="tile-btn remove-btn"
                              onClick={() => removeTile(index)}
                              title="ลบตัวอักษรนี้"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="empty-tiles-placeholder">
                        <span>พิมพ์คำศัพท์ในช่องด้านบน หรือคลิกเลือกวรรณยุกต์/สระด้านล่างเพื่อเพิ่มไทล์</span>
                      </div>
                    )}
                  </div>

                  {/* Token Editor Toolbar */}
                  <div className="token-editor-toolbar flex items-center justify-between gap-2 mt-3">
                    {/* Add Custom Character Input */}
                    <div className="quick-add-token flex items-center gap-1.5">
                      <Input
                        type="text"
                        value={customCharInput}
                        onChange={(e) => setCustomCharInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addCustomToken()
                          }
                        }}
                        placeholder="พิมพ์ตัวอักษรเพิ่ม..."
                        className="quick-char-input h-9 w-36 text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        className="h-9 px-3 text-xs bg-violet-600 hover:bg-violet-700 text-white"
                        onClick={addCustomToken}
                      >
                        <Plus className="size-3.5 mr-1" />
                        เพิ่ม
                      </Button>
                    </div>

                    {/* Presets / Reset Actions */}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-9"
                        onClick={handleAutoTokenize}
                      >
                        <Sparkles className="size-3.5 text-violet-600 mr-1" />
                        แยกตามคำศัพท์
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-9 text-rose-700 hover:bg-rose-50 border-rose-200"
                        onClick={() => syncTokens([])}
                      >
                        <Trash2 className="size-3.5 text-rose-500 mr-1" />
                        ล้างไทล์ทั้งหมด
                      </Button>
                    </div>
                  </div>

                  {/* Quick Thai Tone Marks & Vowels Palette */}
                  <div className="thai-palette-container mt-3 pt-3 border-t border-dashed border-slate-200 space-y-2">
                    <div className="palette-group flex flex-wrap items-center gap-1">
                      <span className="palette-label text-xs font-bold text-slate-500 min-w-16">วรรณยุกต์:</span>
                      {THAI_TONE_MARKS.map((mark) => (
                        <button
                          key={mark}
                          type="button"
                          className="palette-char-btn size-7 rounded border border-slate-200 bg-white font-bold text-sm hover:border-violet-400 hover:bg-violet-50 text-slate-800"
                          onClick={() => appendToken(mark)}
                          title={`เพิ่มวรรณยุกต์ ${mark}`}
                        >
                          {mark}
                        </button>
                      ))}
                    </div>
                    <div className="palette-group flex flex-wrap items-center gap-1">
                      <span className="palette-label text-xs font-bold text-slate-500 min-w-16">สระไทย:</span>
                      {THAI_VOWELS.map((vowel) => (
                        <button
                          key={vowel}
                          type="button"
                          className="palette-char-btn size-7 rounded border border-slate-200 bg-white font-bold text-sm hover:border-violet-400 hover:bg-violet-50 text-slate-800"
                          onClick={() => appendToken(vowel)}
                          title={`เพิ่มสระ ${vowel}`}
                        >
                          {vowel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Raw Pipe String Input Fallback */
                <div>
                  <Input
                    value={form.tokens}
                    onChange={(event) => {
                      updateField('tokens', event.target.value)
                      setTokenTiles(parseList(event.target.value))
                    }}
                    placeholder="ม | ะ | น | า | ว"
                    className="h-11"
                  />
                  <small className="text-slate-500 text-xs mt-1 block">ใช้เครื่องหมาย | คั่นแต่ละตัวอักษร</small>
                </div>
              )}
            </div>

            {/* Distractors Input with Visual Builder */}
            <div className="field col-span-2 space-y-1.5">
              <div className="flex items-center justify-between mb-1">
                <Label className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="size-4 text-amber-600" />
                  ตัวอักษรหลอก (Distractor Tiles)
                </Label>

                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="text-xs text-violet-700 hover:underline p-0 h-auto font-semibold"
                  onClick={() => setDistractorEditorMode(distractorEditorMode === 'visual' ? 'text' : 'visual')}
                >
                  {distractorEditorMode === 'visual' ? '📝 สลับเป็นโหมดพิมพ์คั่น |' : '🎨 สลับเป็นโหมดไทล์รูปภาพ'}
                </Button>
              </div>

              {distractorEditorMode === 'visual' ? (
                <div className="visual-token-builder bg-amber-50/40 border-amber-200">
                  {/* Interactive Distractor Tiles Container */}
                  <div className="token-tiles-container border-amber-300/60">
                    {distractorTiles.length > 0 ? (
                      distractorTiles.map((tile, index) => (
                        <div key={`distractor-${tile}-${index}`} className="interactive-token-tile distractor-tile">
                          <span className="tile-order-badge bg-amber-600">{index + 1}</span>
                          <span className="tile-char text-amber-900">{tile}</span>

                          {/* Move & Remove Controls */}
                          <div className="tile-controls">
                            <button
                              type="button"
                              className="tile-btn move-btn"
                              disabled={index === 0}
                              onClick={() => moveDistractorTile(index, -1)}
                              title="ย้ายไปทางซ้าย"
                            >
                              <ChevronLeft className="size-3" />
                            </button>
                            <button
                              type="button"
                              className="tile-btn move-btn"
                              disabled={index === distractorTiles.length - 1}
                              onClick={() => moveDistractorTile(index, 1)}
                              title="ย้ายไปทางขวา"
                            >
                              <ChevronRight className="size-3" />
                            </button>
                            <button
                              type="button"
                              className="tile-btn remove-btn"
                              onClick={() => removeDistractorTile(index)}
                              title="ลบตัวอักษรหลอกนี้"
                            >
                              <X className="size-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="empty-tiles-placeholder">
                        <span>ยังไม่มีตัวอักษรหลอก (สามารถกดปุ่มสุ่มตัวหลอก หรือเลือกสระ/ตัวอักษรด้านล่าง)</span>
                      </div>
                    )}
                  </div>

                  {/* Distractor Editor Toolbar */}
                  <div className="token-editor-toolbar flex items-center justify-between gap-2 mt-3">
                    {/* Quick Add Custom Distractor Input */}
                    <div className="quick-add-token flex items-center gap-1.5">
                      <Input
                        type="text"
                        value={customDistractorInput}
                        onChange={(e) => setCustomDistractorInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            addCustomDistractorToken()
                          }
                        }}
                        placeholder="พิมพ์ตัวหลอกเพิ่ม..."
                        className="quick-char-input h-9 w-36 text-xs"
                      />
                      <Button
                        type="button"
                        size="sm"
                        className="h-9 px-3 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                        onClick={addCustomDistractorToken}
                      >
                        <Plus className="size-3.5 mr-1" />
                        เพิ่ม
                      </Button>
                    </div>

                    {/* Presets & Random Actions */}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-9 text-amber-800 bg-amber-100/80 hover:bg-amber-200 border-amber-300"
                        onClick={handleRandomDistractors}
                      >
                        <Sparkles className="size-3.5 text-amber-600 mr-1" />
                        🎲 สุ่มตัวหลอก +3 ตัว
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs h-9 text-rose-700 hover:bg-rose-50 border-rose-200"
                        onClick={() => syncDistractors([])}
                      >
                        <Trash2 className="size-3.5 text-rose-500 mr-1" />
                        ล้างตัวหลอกทั้งหมด
                      </Button>
                    </div>
                  </div>

                  {/* Thai Tone Marks & Vowels Palette for Distractors */}
                  <div className="thai-palette-container mt-3 pt-3 border-t border-dashed border-amber-200 space-y-2">
                    <div className="palette-group flex flex-wrap items-center gap-1">
                      <span className="palette-label text-xs font-bold text-slate-500 min-w-16">วรรณยุกต์:</span>
                      {THAI_TONE_MARKS.map((mark) => (
                        <button
                          key={`d-mark-${mark}`}
                          type="button"
                          className="palette-char-btn size-7 rounded border border-slate-200 bg-white font-bold text-sm hover:border-amber-400 hover:bg-amber-50 text-slate-800"
                          onClick={() => appendDistractorToken(mark)}
                          title={`เพิ่มวรรณยุกต์หลอก ${mark}`}
                        >
                          {mark}
                        </button>
                      ))}
                    </div>
                    <div className="palette-group flex flex-wrap items-center gap-1">
                      <span className="palette-label text-xs font-bold text-slate-500 min-w-16">สระไทย:</span>
                      {THAI_VOWELS.map((vowel) => (
                        <button
                          key={`d-vowel-${vowel}`}
                          type="button"
                          className="palette-char-btn size-7 rounded border border-slate-200 bg-white font-bold text-sm hover:border-amber-400 hover:bg-amber-50 text-slate-800"
                          onClick={() => appendDistractorToken(vowel)}
                          title={`เพิ่มสระหลอก ${vowel}`}
                        >
                          {vowel}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Raw Pipe String Input Fallback */
                <div>
                  <Input
                    value={form.distractors}
                    onChange={(event) => {
                      updateField('distractors', event.target.value)
                      setDistractorTiles(parseList(event.target.value))
                    }}
                    placeholder="ก | ข | อ | เ"
                    className="h-11"
                  />
                  <small className="text-slate-500 text-xs mt-1 block">ใช้เครื่องหมาย | คั่นแต่ละตัว</small>
                </div>
              )}
            </div>

            {/* Difficulty Selector Pills */}
            <div className="field col-span-2 sm:col-span-1 space-y-1.5">
              <Label className="font-semibold text-slate-700">ระดับความยาก</Label>
              <div className="difficulty-pill-selector flex gap-2">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <Button
                    key={diff}
                    type="button"
                    variant={form.difficulty === diff ? 'default' : 'outline'}
                    size="sm"
                    className={`difficulty-pill flex-1 h-11 font-bold diff-${diff} ${form.difficulty === diff ? 'selected' : ''}`}
                    onClick={() => updateField('difficulty', diff)}
                  >
                    {difficultyLabel[diff]}
                  </Button>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions col-span-2 flex items-center gap-2 mt-4 pt-2 border-t border-slate-100">
              <Button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white font-bold px-6">
                <Check className="size-4 mr-1.5" />
                {editingId ? 'บันทึกการแก้ไข' : 'เพิ่มคำศัพท์'}
              </Button>
              <Button type="button" variant="ghost" onClick={resetForm}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </GlassPanel>
      )}

      {/* Main Words Library Control Bar */}
      <section className="word-library" aria-labelledby="library-heading">
        <div className="library-header-bar flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Left: Section Title */}
          <div>
            <h2 id="library-heading" className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <FolderPlus className="size-5 text-violet-600" />
              คลังคำศัพท์ ({filteredWords.length})
            </h2>
            <p className="text-sm text-slate-500 m-0">เลือกหมวดหมู่ด้านล่าง หรือค้นหาคำศัพท์</p>
          </div>

          {/* Right: Controls & View Switcher */}
          <div className="flex items-center gap-3">
            {/* View Mode Switcher with Shadcn Tabs */}
            <Tabs value={viewMode} onValueChange={(val) => setViewMode(val as 'grid' | 'grouped')}>
              <TabsList className="bg-slate-100 p-1">
                <TabsTrigger value="grid" className="text-xs font-semibold px-3 py-1.5">
                  <Grid className="size-3.5 mr-1" />
                  การ์ด
                </TabsTrigger>
                <TabsTrigger value="grouped" className="text-xs font-semibold px-3 py-1.5">
                  <List className="size-3.5 mr-1" />
                  แยกหมวดหมู่
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {/* Restore Defaults */}
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-700 hover:bg-amber-50 font-semibold text-xs"
              onClick={() => {
                if (window.confirm('คืนคำศัพท์ตัวอย่างทั้งหมดใช่หรือไม่? คำที่เพิ่มเองจะถูกแทนที่')) {
                  restoreDefaultWords()
                  setMessage('คืนคำศัพท์ตัวอย่างแล้ว')
                }
              }}
            >
              <RotateCcw className="size-3.5 mr-1" />
              คืนค่าเริ่มต้น
            </Button>
          </div>
        </div>

        {/* Search Bar & Category Navigation Bar */}
        <div className="filter-controls-row space-y-3 mb-6">
          {/* Search Box */}
          <div className="search-box relative w-full">
            <Search className="search-icon size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาคำศัพท์, ตัวอักษร, หรือหมวดหมู่..."
              className="pl-10 pr-10 h-11 bg-white shadow-xs"
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="clear-search-btn absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 p-0 rounded-full text-slate-400 hover:text-slate-600"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างการค้นหา"
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>

          {/* Category Tabs Scroll Bar */}
          <div className="category-tabs-bar flex items-center gap-2 overflow-x-auto pb-2">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat
              const count = categoryCounts[cat] || 0
              return (
                <Button
                  key={cat}
                  type="button"
                  variant={isSelected ? 'default' : 'outline'}
                  size="sm"
                  className={`category-tab rounded-full px-4 h-9 font-semibold text-xs shrink-0 ${isSelected ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-md shadow-violet-500/20' : 'bg-white text-slate-700'}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span>{cat}</span>
                  <Badge variant={isSelected ? 'secondary' : 'outline'} className={`ml-1.5 text-[10px] px-1.5 py-0 ${isSelected ? 'bg-white/20 text-white border-transparent' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {count}
                  </Badge>
                </Button>
              )
            })}
          </div>
        </div>

        {/* Words Presentation */}
        {filteredWords.length > 0 ? (
          viewMode === 'grid' ? (
            /* Grid View */
            <div className="word-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
              {filteredWords.map((word) => (
                <WordCard
                  key={word.id}
                  word={word}
                  isPlayingAudio={activeAudioWord === word.text}
                  onSpeech={handleSpeech}
                  onEdit={editWord}
                  onRemove={removeWord}
                />
              ))}
            </div>
          ) : (
            /* Grouped View (Grouped by Category) */
            <div className="grouped-category-list space-y-4 mt-4">
              {Object.entries(groupedWords).map(([catName, catWords]) => (
                <CategoryGroupSection
                  key={catName}
                  categoryName={catName}
                  words={catWords}
                  activeAudioWord={activeAudioWord}
                  onSpeech={handleSpeech}
                  onEdit={editWord}
                  onRemove={removeWord}
                />
              ))}
            </div>
          )
        ) : (
          <div className="empty-word-library p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl bg-white/60">
            <BookOpen className="size-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-800 m-0">ไม่พบคำศัพท์ที่ตรงกับการค้นหา</h3>
            <p className="text-xs text-slate-500 mt-1 m-0">ลองเปลี่ยนหมวดหมู่ หรือพิมพ์คำค้นหาอื่น</p>
            {searchQuery && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 font-semibold"
                onClick={() => setSearchQuery('')}
              >
                ล้างคำค้นหา
              </Button>
            )}
          </div>
        )}
      </section>
    </main>
  )
}

/* Individual Word Card Component with Shadcn UI Card, Badge, Tooltip */
interface WordCardProps {
  word: WordEntry
  isPlayingAudio: boolean
  onSpeech: (text: string) => void
  onEdit: (word: WordEntry) => void
  onRemove: (word: WordEntry) => void
}

function WordCard({ word, isPlayingAudio, onSpeech, onEdit, onRemove }: WordCardProps) {
  return (
    <Card className="word-card border-slate-200 bg-white hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between p-4">
      <div>
        <div className="word-card-top flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-bold text-slate-800 m-0">{word.text}</h3>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={`audio-speech-btn h-8 w-8 p-0 rounded-full ${isPlayingAudio ? 'bg-violet-600 text-white border-violet-600 animate-pulse' : 'text-violet-700 bg-violet-50 hover:bg-violet-100 border-violet-200'}`}
                  onClick={() => onSpeech(word.text)}
                  aria-label={`ฟังเสียงอ่านคำว่า ${word.text}`}
                >
                  <Volume2 className="size-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <span>ฟังเสียงอ่าน</span>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-1">
            <Badge variant="secondary" className={`difficulty-badge text-[10px] font-bold px-2 py-0.5 difficulty-${word.difficulty}`}>
              {difficultyLabel[word.difficulty]}
            </Badge>
            <Badge variant="outline" className="category-chip text-[10px] font-medium bg-slate-50 text-slate-600 border-slate-200">
              <Tag className="size-2.5 mr-1" />
              {word.category}
            </Badge>
          </div>
        </div>

        {/* Answer Tokens */}
        <div className="token-section my-3">
          <span className="text-[11px] font-semibold text-slate-500 block mb-1">ลำดับการผสมคำ:</span>
          <div className="token-row flex flex-wrap gap-1.5" aria-label={`ลำดับตัวอักษร ${word.answerTokens.join(' ')}`}>
            {word.answerTokens.map((token, index) => (
              <Badge key={`${token}-${index}`} variant="outline" className="token-chip bg-slate-50 border-slate-300 text-violet-800 font-bold text-sm min-w-8 h-8 flex items-center justify-center rounded-lg shadow-xs">
                {token}
              </Badge>
            ))}
          </div>
        </div>

        {/* Distractors */}
        {word.distractors.length > 0 && (
          <div className="distractor-section flex items-center gap-1.5 my-2">
            <span className="text-[11px] text-slate-400 font-medium">ตัวหลอก:</span>
            <div className="distractor-chips flex flex-wrap gap-1">
              {word.distractors.map((d, i) => (
                <Badge key={`${d}-${i}`} variant="secondary" className="distractor-chip text-[11px] bg-slate-100 text-slate-600 font-semibold px-1.5 py-0 rounded">
                  {d}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="word-actions flex items-center justify-end gap-1.5 pt-3 mt-3 border-t border-slate-100">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="action-btn edit-btn h-8 px-2.5 text-xs font-semibold text-slate-700 hover:text-violet-700 hover:bg-violet-50 hover:border-violet-200"
          onClick={() => onEdit(word)}
        >
          <Pencil className="size-3.5 mr-1" />
          <span>แก้ไข</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="action-btn delete-btn h-8 px-2.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-200"
          onClick={() => onRemove(word)}
        >
          <Trash2 className="size-3.5 mr-1" />
          <span>ลบ</span>
        </Button>
      </div>
    </Card>
  )
}

/* Category Group Section for Grouped View */
interface CategoryGroupSectionProps {
  categoryName: string
  words: WordEntry[]
  activeAudioWord: string | null
  onSpeech: (text: string) => void
  onEdit: (word: WordEntry) => void
  onRemove: (word: WordEntry) => void
}

function CategoryGroupSection({
  categoryName,
  words,
  activeAudioWord,
  onSpeech,
  onEdit,
  onRemove,
}: CategoryGroupSectionProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <Card className="category-group-section border-slate-200 bg-white overflow-hidden shadow-xs">
      <button
        type="button"
        className="category-group-header w-full flex items-center justify-between p-4 bg-slate-50/80 hover:bg-violet-50/50 transition-colors border-0 text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-violet-600" />
          <h3 className="font-bold text-slate-800 text-base m-0">{categoryName}</h3>
          <Badge variant="secondary" className="category-group-count bg-white text-violet-700 border border-slate-200 text-xs px-2 py-0.5">
            {words.length} คำ
          </Badge>
        </div>
        {isOpen ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
      </button>

      {isOpen && (
        <CardContent className="p-4 pt-2">
          <div className="word-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {words.map((word) => (
              <WordCard
                key={word.id}
                word={word}
                isPlayingAudio={activeAudioWord === word.text}
                onSpeech={onSpeech}
                onEdit={onEdit}
                onRemove={onRemove}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

const difficultyLabel: Record<Difficulty, string> = {
  easy: 'ง่าย',
  medium: 'ปานกลาง',
  hard: 'ยาก',
}

function isWordEntry(value: unknown): value is WordEntry {
  if (!value || typeof value !== 'object') return false
  const word = value as Partial<WordEntry>
  return (
    typeof word.id === 'string' &&
    typeof word.text === 'string' &&
    Array.isArray(word.answerTokens) &&
    word.answerTokens.every((token) => typeof token === 'string') &&
    Array.isArray(word.distractors) &&
    word.distractors.every((token) => typeof token === 'string') &&
    typeof word.category === 'string' &&
    ['easy', 'medium', 'hard'].includes(word.difficulty ?? '')
  )
}
