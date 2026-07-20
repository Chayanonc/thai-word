import { createFileRoute } from '@tanstack/react-router'
import { type FormEvent, useMemo, useRef, useState } from 'react'
import { getOrderedCategories } from '../data/defaultWords'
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

function WordsPage() {
  const words = useGameStore((state) => state.words)
  const addWord = useGameStore((state) => state.addWord)
  const updateWord = useGameStore((state) => state.updateWord)
  const deleteWord = useGameStore((state) => state.deleteWord)
  const replaceWords = useGameStore((state) => state.replaceWords)
  const restoreDefaultWords = useGameStore((state) => state.restoreDefaultWords)
  const [form, setForm] = useState<WordFormData>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [filter, setFilter] = useState('ทั้งหมด')
  const [message, setMessage] = useState('')
  const importRef = useRef<HTMLInputElement>(null)

  const categories = useMemo(
    () => ['ทั้งหมด', ...getOrderedCategories(words)],
    [words],
  )
  const filteredWords = filter === 'ทั้งหมด' ? words : words.filter((word) => word.category === filter)

  const updateField = <K extends keyof WordFormData>(key: K, value: WordFormData[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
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
      setMessage(`แก้ไขคำว่า “${payload.text}” แล้ว`)
    } else {
      addWord(payload)
      setMessage(`เพิ่มคำว่า “${payload.text}” แล้ว`)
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const removeWord = (word: WordEntry) => {
    if (window.confirm(`ลบคำว่า “${word.text}” ใช่หรือไม่?`)) {
      deleteWord(word.id)
      setMessage(`ลบคำว่า “${word.text}” แล้ว`)
      if (editingId === word.id) resetForm()
    }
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
      setMessage(`นำเข้าคำศัพท์ ${parsed.length} คำแล้ว`)
    } catch {
      setMessage('นำเข้าไม่สำเร็จ กรุณาตรวจสอบว่าเป็นไฟล์คำศัพท์ JSON ที่ถูกต้อง')
    } finally {
      if (importRef.current) importRef.current.value = ''
    }
  }

  return (
    <main className="page words-page">
      <section className="page-intro">
        <div>
          <p className="eyebrow">คลังคำของคุณครู</p>
          <h1>จัดการคำศัพท์</h1>
          <p>กำหนดลำดับ tile เองได้ เพื่อให้สอดคล้องกับวิธีสอนภาษาไทยในชั้นเรียน</p>
        </div>
        <div className="toolbar">
          <button className="button button-secondary" onClick={exportWords}>ส่งออก JSON</button>
          <button className="button button-secondary" onClick={() => importRef.current?.click()}>นำเข้า JSON</button>
          <input
            ref={importRef}
            className="visually-hidden"
            type="file"
            accept="application/json"
            onChange={(event) => void importWords(event.target.files?.[0])}
          />
        </div>
      </section>

      <section className="word-editor" aria-labelledby="word-editor-heading">
        <div className="section-heading compact">
          <span className="step-badge">{editingId ? '✎' : '+'}</span>
          <div>
            <h2 id="word-editor-heading">{editingId ? 'แก้ไขคำศัพท์' : 'เพิ่มคำศัพท์ใหม่'}</h2>
            <p>ใช้เครื่องหมาย | คั่นแต่ละตัวหรือแต่ละพยางค์</p>
          </div>
        </div>

        <form className="word-form" onSubmit={submitWord}>
          <label className="field">
            <span>คำศัพท์</span>
            <input
              value={form.text}
              onChange={(event) => updateField('text', event.target.value)}
              placeholder="เช่น มะนาว"
            />
          </label>
          <label className="field field-wide">
            <span>ลำดับที่นักเรียนต้องเลือก</span>
            <input
              value={form.tokens}
              onChange={(event) => updateField('tokens', event.target.value)}
              placeholder="ม | ะ | น | า | ว"
            />
          </label>
          <label className="field field-wide">
            <span>ตัวอักษรหลอก</span>
            <input
              value={form.distractors}
              onChange={(event) => updateField('distractors', event.target.value)}
              placeholder="ก | ข | อ | เ"
            />
          </label>
          <label className="field">
            <span>หมวดหมู่</span>
            <input
              value={form.category}
              onChange={(event) => updateField('category', event.target.value)}
              placeholder="เช่น ผลไม้"
            />
          </label>
          <label className="field">
            <span>ระดับ</span>
            <select
              value={form.difficulty}
              onChange={(event) => updateField('difficulty', event.target.value as Difficulty)}
            >
              <option value="easy">ง่าย</option>
              <option value="medium">ปานกลาง</option>
              <option value="hard">ยาก</option>
            </select>
          </label>
          <div className="form-actions">
            <button className="button button-primary" type="submit">
              {editingId ? 'บันทึกการแก้ไข' : 'เพิ่มคำศัพท์'}
            </button>
            {editingId && (
              <button className="button button-ghost" type="button" onClick={resetForm}>ยกเลิก</button>
            )}
          </div>
        </form>
        {message && <div className="inline-message" role="status">{message}</div>}
      </section>

      <section className="word-library" aria-labelledby="library-heading">
        <div className="library-header">
          <div>
            <h2 id="library-heading">คำศัพท์ทั้งหมด</h2>
            <p>{words.length} คำ</p>
          </div>
          <div className="library-controls">
            <label>
              <span className="visually-hidden">กรองหมวดหมู่</span>
              <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <button
              className="button button-ghost danger-text"
              onClick={() => {
                if (window.confirm('คืนคำศัพท์ตัวอย่างทั้งหมดใช่หรือไม่? คำที่เพิ่มเองจะถูกแทนที่')) {
                  restoreDefaultWords()
                  setMessage('คืนคำศัพท์ตัวอย่างแล้ว')
                }
              }}
            >
              คืนค่าเริ่มต้น
            </button>
          </div>
        </div>

        {filteredWords.length > 0 ? (
          <div className="word-grid">
            {filteredWords.map((word) => (
              <article className="word-card" key={word.id}>
                <div className="word-card-top">
                  <div>
                    <span className={`difficulty difficulty-${word.difficulty}`}>
                      {difficultyLabel[word.difficulty]}
                    </span>
                    <h3>{word.text}</h3>
                  </div>
                  <span className="category-chip">{word.category}</span>
                </div>
                <div className="token-row" aria-label={`ลำดับตัวอักษร ${word.answerTokens.join(' ')}`}>
                  {word.answerTokens.map((token, index) => (
                    <span key={`${token}-${index}`}>{token}</span>
                  ))}
                </div>
                <p className="distractor-line">
                  ตัวหลอก: {word.distractors.length ? word.distractors.join(' · ') : 'ไม่มี'}
                </p>
                <div className="word-actions">
                  <button className="button button-small button-secondary" onClick={() => editWord(word)}>แก้ไข</button>
                  <button className="button button-small button-ghost danger-text" onClick={() => removeWord(word)}>ลบ</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state compact-empty">ไม่พบคำศัพท์ในหมวดนี้</div>
        )}
      </section>
    </main>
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
