import { createFileRoute } from '@tanstack/react-router'
import {
  BookOpen,
  Check,
  ChevronDown,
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
import { Button } from '@/components/ui/button'
import { GlassPanel } from '@/components/ui/glass-panel'
import { getOrderedCategories } from '../data/defaultWords'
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

function autoTokenize(text: string): string {
  const clean = text.trim()
  if (!clean) return ''
  const chars = Array.from(clean).filter((char) => char.trim().length > 0)
  return chars.join(' | ')
}

function WordsPage() {
  const words = useGameStore((state) => state.words)
  const addWord = useGameStore((state) => state.addWord)
  const updateWord = useGameStore((state) => state.updateWord)
  const deleteWord = useGameStore((state) => state.deleteWord)
  const replaceWords = useGameStore((state) => state.replaceWords)
  const restoreDefaultWords = useGameStore((state) => state.restoreDefaultWords)

  const [form, setForm] = useState<WordFormData>(emptyForm)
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

  const updateField = <K extends keyof WordFormData>(key: K, value: WordFormData[K]) => {
    setForm((current) => {
      const updated = { ...current, [key]: value }
      // Auto-tokenize when user enters word text and tokens field is empty
      if (key === 'text' && typeof value === 'string' && !current.tokens.trim()) {
        updated.tokens = autoTokenize(value)
      }
      return updated
    })
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setIsFormOpen(false)
  }

  const handleAutoTokenize = () => {
    if (!form.text.trim()) return
    updateField('tokens', autoTokenize(form.text))
  }

  const submitWord = (event: FormEvent) => {
    event.preventDefault()
    const answerTokens = parseList(form.tokens)
    if (!form.text.trim() || answerTokens.length === 0 || !form.category.trim()) {
      setMessage('กรุณากรอกคำศัพท์ หมวดหมู่ และลำดับตัวอักษรให้ครบ')
      return
    }

    const payload = {
      text: form.text.trim(),
      answerTokens,
      distractors: parseList(form.distractors),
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
          <div className="eyebrow">
            <BookOpen className="inline-block size-3.5 mr-1 text-violet-600" />
            คลังคำศัพท์ของคุณครู
          </div>
          <h1>จัดการและเพิ่มชุดคำศัพท์</h1>
          <p>
            ปรับแต่งหมวดหมู่ กำหนดลำดับการผสมคำ และตัวอักษรหลอกเพื่อให้เหมาะกับบทเรียนในชั้นเรียน
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="toolbar">
          <Button
            className="bg-violet-600 hover:bg-violet-700 text-white"
            onClick={() => {
              resetForm()
              setIsFormOpen(!isFormOpen)
            }}
          >
            <Plus className="size-4 mr-1" />
            เพิ่มคำศัพท์ใหม่
          </Button>

          <Button variant="glass" size="sm" onClick={exportWords}>
            <Download className="size-4 mr-1" />
            ส่งออก JSON
          </Button>

          <Button variant="glass" size="sm" onClick={() => importRef.current?.click()}>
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
      <div className="words-stats-row">
        <div className="stat-card">
          <div className="stat-icon bg-violet-100 text-violet-700">
            <Layers className="size-5" />
          </div>
          <div>
            <span className="stat-number">{words.length}</span>
            <span className="stat-label">คำศัพท์ทั้งหมด</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-indigo-100 text-indigo-700">
            <BookOpen className="size-5" />
          </div>
          <div>
            <span className="stat-number">{categories.length - 1}</span>
            <span className="stat-label">หมวดหมู่</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-emerald-100 text-emerald-700">
            <Sparkles className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">ง่าย: {difficultyStats.easy}</span>
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">กลาง: {difficultyStats.medium}</span>
              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">ยาก: {difficultyStats.hard}</span>
            </div>
            <span className="stat-label mt-1">สถิติระดับความยาก</span>
          </div>
        </div>
      </div>

      {/* Message notification */}
      {message && (
        <div className="inline-message" role="status">
          <Sparkles className="size-4 text-violet-600 shrink-0" />
          <span>{message}</span>
          <button className="ml-auto text-slate-400 hover:text-slate-600" onClick={() => setMessage('')}>
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Word Add / Edit Form Panel */}
      {(isFormOpen || editingId) && (
        <GlassPanel className="word-editor-card" aria-labelledby="word-editor-heading">
          <div className="section-heading compact justify-between">
            <div className="flex items-center gap-3">
              <span className="step-badge">{editingId ? '✎' : '+'}</span>
              <div>
                <h2 id="word-editor-heading">{editingId ? 'แก้ไขคำศัพท์' : 'เพิ่มคำศัพท์ใหม่'}</h2>
                <p>พิมพ์คำศัพท์ ระบบจะช่วยแยกตัวอักษรให้อัตโนมัติ</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={resetForm}>
              <X className="size-5" />
            </Button>
          </div>

          <form className="word-form" onSubmit={submitWord}>
            {/* Word Input */}
            <label className="field col-span-2 sm:col-span-1">
              <span>คำศัพท์ (ภาษาไทย)</span>
              <input
                value={form.text}
                onChange={(event) => updateField('text', event.target.value)}
                placeholder="เช่น มะนาว"
              />
            </label>

            {/* Answer Tokens with Auto-Split Button */}
            <div className="field col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between">
                <span>ลำดับตัวอักษรที่ต้องเลือก</span>
                <button
                  type="button"
                  className="auto-tokenize-btn"
                  onClick={handleAutoTokenize}
                  title="แยกตัวอักษรอัตโนมัติ"
                >
                  <Sparkles className="size-3.5 text-violet-600" />
                  แยกตัวอักษรอัตโนมัติ
                </button>
              </div>
              <input
                value={form.tokens}
                onChange={(event) => updateField('tokens', event.target.value)}
                placeholder="ม | ะ | น | า | ว"
              />
              <small>ใช้เครื่องหมาย | คั่นแต่ละตัวอักษร</small>
            </div>

            {/* Distractors Input */}
            <label className="field col-span-2 sm:col-span-1">
              <span>ตัวอักษรหลอก</span>
              <input
                value={form.distractors}
                onChange={(event) => updateField('distractors', event.target.value)}
                placeholder="ก | ข | อ | เ"
              />
              <small>ใช้เครื่องหมาย | คั่นแต่ละตัว</small>
            </label>

            {/* Category Input & Quick Chips */}
            <div className="field col-span-2 sm:col-span-1">
              <span>หมวดหมู่คำศัพท์</span>
              <input
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                placeholder="เช่น ผลไม้"
              />
              <div className="quick-category-chips">
                <span className="text-xs text-slate-500 font-medium">หมวดที่มีอยู่:</span>
                {categories.filter((c) => c !== 'ทั้งหมด').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`quick-chip ${form.category === cat ? 'active' : ''}`}
                    onClick={() => updateField('category', cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selector Pills */}
            <div className="field col-span-2 sm:col-span-1">
              <span>ระดับความยาก</span>
              <div className="difficulty-pill-selector">
                {(['easy', 'medium', 'hard'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    className={`difficulty-pill diff-${diff} ${form.difficulty === diff ? 'selected' : ''}`}
                    onClick={() => updateField('difficulty', diff)}
                  >
                    {difficultyLabel[diff]}
                  </button>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions col-span-2 flex items-center gap-2 mt-2">
              <Button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white">
                <Check className="size-4 mr-1" />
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
        <div className="library-header-bar">
          {/* Left: Section Title */}
          <div>
            <h2 id="library-heading" className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <FolderPlus className="size-5 text-violet-600" />
              คลังคำศัพท์ ({filteredWords.length})
            </h2>
            <p className="text-sm text-slate-500">เลือกหมวดหมู่ด้านล่าง หรือค้นหาคำศัพท์</p>
          </div>

          {/* Right: Controls & View Switcher */}
          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="view-mode-toggle">
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="มุมมองแบบการ์ดคำศัพท์"
              >
                <Grid className="size-4" />
                <span>การ์ด</span>
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'grouped' ? 'active' : ''}`}
                onClick={() => setViewMode('grouped')}
                title="มุมมองแยกตามหมวดหมู่"
              >
                <List className="size-4" />
                <span>แยกหมวดหมู่</span>
              </button>
            </div>

            {/* Restore Defaults */}
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-700 hover:bg-amber-50"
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
        <div className="filter-controls-row">
          {/* Search Box */}
          <div className="search-box">
            <Search className="search-icon size-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาคำศัพท์, ตัวอักษร, หรือหมวดหมู่..."
            />
            {searchQuery && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                aria-label="ล้างการค้นหา"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs Scroll Bar */}
          <div className="category-tabs-bar">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat
              const count = categoryCounts[cat] || 0
              return (
                <button
                  key={cat}
                  type="button"
                  className={`category-tab ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  <span>{cat}</span>
                  <span className={`cat-count-badge ${isSelected ? 'active' : ''}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Words Presentation */}
        {filteredWords.length > 0 ? (
          viewMode === 'grid' ? (
            /* Grid View */
            <div className="word-grid mt-4">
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
            <div className="grouped-category-list mt-4">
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
          <div className="empty-word-library mt-6">
            <BookOpen className="size-10 text-slate-300 mx-auto mb-2" />
            <h3>ไม่พบคำศัพท์ที่ตรงกับการค้นหา</h3>
            <p>ลองเปลี่ยนหมวดหมู่ หรือพิมพ์คำค้นหาอื่น</p>
            {searchQuery && (
              <Button
                variant="glass"
                size="sm"
                className="mt-3"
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

/* Individual Word Card Component */
interface WordCardProps {
  word: WordEntry
  isPlayingAudio: boolean
  onSpeech: (text: string) => void
  onEdit: (word: WordEntry) => void
  onRemove: (word: WordEntry) => void
}

function WordCard({ word, isPlayingAudio, onSpeech, onEdit, onRemove }: WordCardProps) {
  return (
    <article className="word-card">
      <div className="word-card-top">
        <div className="flex items-center gap-2">
          <h3>{word.text}</h3>
          <button
            type="button"
            className={`audio-speech-btn ${isPlayingAudio ? 'playing' : ''}`}
            onClick={() => onSpeech(word.text)}
            title="ฟังเสียงอ่าน"
            aria-label={`ฟังเสียงอ่านคำว่า ${word.text}`}
          >
            <Volume2 className="size-4" />
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`difficulty-badge difficulty-${word.difficulty}`}>
            {difficultyLabel[word.difficulty]}
          </span>
          <span className="category-chip">
            <Tag className="size-3 mr-1" />
            {word.category}
          </span>
        </div>
      </div>

      {/* Answer Tokens */}
      <div className="token-section">
        <span className="text-xs font-semibold text-slate-500">ลำดับการผสมคำ:</span>
        <div className="token-row" aria-label={`ลำดับตัวอักษร ${word.answerTokens.join(' ')}`}>
          {word.answerTokens.map((token, index) => (
            <span key={`${token}-${index}`} className="token-chip">
              {token}
            </span>
          ))}
        </div>
      </div>

      {/* Distractors */}
      {word.distractors.length > 0 && (
        <div className="distractor-section">
          <span className="text-xs text-slate-400">ตัวหลอก:</span>
          <div className="distractor-chips">
            {word.distractors.map((d, i) => (
              <span key={`${d}-${i}`} className="distractor-chip">
                {d}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Card Footer Actions */}
      <div className="word-actions">
        <button
          type="button"
          className="action-btn edit-btn"
          onClick={() => onEdit(word)}
        >
          <Pencil className="size-3.5" />
          <span>แก้ไข</span>
        </button>
        <button
          type="button"
          className="action-btn delete-btn"
          onClick={() => onRemove(word)}
        >
          <Trash2 className="size-3.5" />
          <span>ลบ</span>
        </button>
      </div>
    </article>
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
    <div className="category-group-section">
      <button
        type="button"
        className="category-group-header"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2">
          <BookOpen className="size-4 text-violet-600" />
          <h3 className="font-bold text-slate-800 text-base">{categoryName}</h3>
          <span className="category-group-count">{words.length} คำ</span>
        </div>
        {isOpen ? <ChevronUp className="size-4 text-slate-400" /> : <ChevronDown className="size-4 text-slate-400" />}
      </button>

      {isOpen && (
        <div className="word-grid p-4 pt-2">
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
      )}
    </div>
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
