import { createFileRoute, useNavigate } from '@tanstack/react-router'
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
  const availableCount = words.filter(
    (word) => settings.category === 'ทั้งหมด' || word.category === settings.category,
  ).length

  const startGame = () => {
    if (availableCount === 0) return
    startSession()
    void navigate({ to: '/game' })
  }

  return (
    <main className="page setup-page">
      <section className="hero">
        <div className="eyebrow">กิจกรรมภาษาไทย ป.1</div>
        <h1>
          ชี้ให้ถูก
          <span>เรียงให้เป็นคำ</span>
        </h1>
        <p>
          นักเรียนใช้ปลายนิ้วชี้เลือกตัวอักษรทีละตัว ครูเปิดกิจกรรมบนคอมพิวเตอร์เครื่องเดียว
          แล้วให้นักเรียนผลัดกันเล่น
        </p>
        <div className="hero-tags" aria-label="คุณสมบัติเด่น">
          <span>☝️ ไม่ต้องสัมผัสจอ</span>
          <span>🔒 ไม่บันทึกภาพ</span>
          <span>🎉 ไม่หักคะแนน</span>
        </div>
      </section>

      <GlassPanel className="setup-card" aria-labelledby="setup-heading">
        <div className="section-heading">
          <span className="step-badge">1</span>
          <div>
            <h2 id="setup-heading">ตั้งค่าก่อนเริ่ม</h2>
            <p>ใช้เวลาไม่ถึงหนึ่งนาที</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>ชุดคำศัพท์</span>
            <select
              value={settings.category}
              onChange={(event) => updateSettings({ category: event.target.value })}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <small>มี {availableCount} คำในชุดนี้</small>
          </label>

          <label className="field">
            <span>จำนวนคำต่อกิจกรรม</span>
            <input
              type="number"
              min="1"
              max={Math.max(1, availableCount)}
              value={Math.min(settings.wordCount, Math.max(1, availableCount))}
              onChange={(event) => updateSettings({ wordCount: Number(event.target.value) })}
            />
            <small>แนะนำ 5–10 คำต่อห้อง</small>
          </label>

          <label className="field">
            <span>จำนวนตัวอักษรหลอก</span>
            <select
              value={settings.distractorCount}
              onChange={(event) => updateSettings({ distractorCount: Number(event.target.value) })}
            >
              {[0, 1, 2, 3, 4, 5].map((count) => (
                <option key={count} value={count}>
                  {count} ตัว
                </option>
              ))}
            </select>
            <small>เริ่มต้นที่ 2 ตัวสำหรับ ป.1</small>
          </label>

          <label className="field">
            <span>เวลาชี้ค้าง</span>
            <select
              value={settings.hoverDurationMs}
              onChange={(event) => updateSettings({ hoverDurationMs: Number(event.target.value) })}
            >
              <option value="1000">1.0 วินาที — ง่าย</option>
              <option value="900">0.9 วินาที — ปกติ</option>
              <option value="800">0.8 วินาที — คล่อง</option>
            </select>
            <small>ช่วยป้องกันการเลือกตอนลากผ่าน</small>
          </label>
        </div>

        <fieldset className="mode-picker">
          <legend>วิธีควบคุม</legend>
          {([
            ['camera', '☝️', 'ใช้มือผ่านกล้อง', 'โหมดสำหรับนักเรียน'],
            ['mouse', '🖱️', 'ใช้เมาส์สาธิต', 'สำหรับครูทดลองระบบ'],
          ] as const).map(([mode, icon, title, description]) => (
            <label key={mode} className={settings.inputMode === mode ? 'mode-option selected' : 'mode-option'}>
              <input
                type="radio"
                name="inputMode"
                value={mode}
                checked={settings.inputMode === mode}
                onChange={() => updateSettings({ inputMode: mode as InputMode })}
              />
              <span className="mode-icon">{icon}</span>
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className="mode-picker">
          <legend>วิธีเลือกตัวอักษร</legend>
          {([
            ['point', '☝️', 'ชี้แล้วใส่อัตโนมัติ', 'เรียงจากซ้ายไปขวา เหมาะกับผู้เริ่มต้น'],
            ['drag', '↗️', 'ลากไปวาง', 'เลือกเติมช่องที่ตรงกันช่องไหนก่อนก็ได้'],
          ] as const).map(([mode, icon, title, description]) => (
            <label
              key={mode}
              className={settings.interactionMode === mode ? 'mode-option selected' : 'mode-option'}
            >
              <input
                type="radio"
                name="interactionMode"
                value={mode}
                checked={settings.interactionMode === mode}
                onChange={() => updateSettings({ interactionMode: mode as InteractionMode })}
              />
              <span className="mode-icon">{icon}</span>
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className="mode-picker" disabled={settings.inputMode === 'mouse'}>
          <legend>ประสิทธิภาพกล้อง</legend>
          {([
            ['smooth', '⚡', 'ลื่นไหล', 'เหมาะกับเครื่องทั่วไปและเครื่องสเปกต่ำ'],
            ['quality', '✨', 'คมชัด', 'เหมาะกับเครื่องที่ประมวลผลได้เร็ว'],
          ] as const).map(([mode, icon, title, description]) => (
            <label
              key={mode}
              className={settings.performanceMode === mode ? 'mode-option selected' : 'mode-option'}
            >
              <input
                type="radio"
                name="performanceMode"
                value={mode}
                checked={settings.performanceMode === mode}
                onChange={() => updateSettings({ performanceMode: mode as PerformanceMode })}
              />
              <span className="mode-icon">{icon}</span>
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
            </label>
          ))}
        </fieldset>

        <Button className="start-button" size="lg" onClick={startGame} disabled={availableCount === 0}>
          เริ่มกิจกรรม <span aria-hidden="true">→</span>
        </Button>
        {availableCount === 0 && <p className="form-error">กรุณาเพิ่มคำศัพท์ในหมวดนี้ก่อนเริ่ม</p>}
      </GlassPanel>
    </main>
  )
}
