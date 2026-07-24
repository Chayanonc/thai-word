import { X } from 'lucide-react'
import type { FormEvent, ReactNode } from 'react'
import { Button } from '../../../components/ui/button'
import { GlassPanel } from '../../../components/ui/glass-panel'

interface WordEditorShellProps {
  mode: 'add' | 'edit'
  onClose: () => void
  onSubmit: (event: FormEvent) => void
  /** Word text + category controls */
  basics: ReactNode
  /** Answer-token and distractor builders */
  builders: ReactNode
  /** Difficulty and other settings */
  settings: ReactNode
  /** Submit / cancel row */
  actions: ReactNode
}

/**
 * Three-section visual frame for the vocabulary editor. All form state and
 * handlers stay in the route; this only arranges the provided controls.
 */
export function WordEditorShell({
  mode,
  onClose,
  onSubmit,
  basics,
  builders,
  settings,
  actions,
}: WordEditorShellProps) {
  const isEdit = mode === 'edit'
  return (
    <GlassPanel className="word-editor-card word-editor-shell" aria-labelledby="word-editor-heading">
      <div className="word-editor-shell__header">
        <div className="word-editor-shell__title">
          <span className="step-badge">{isEdit ? '✎' : '+'}</span>
          <div>
            <h2 id="word-editor-heading" className="text-xl font-bold text-slate-800">
              {isEdit ? 'แก้ไขคำศัพท์' : 'เพิ่มคำศัพท์ใหม่'}
            </h2>
            <p className="text-xs text-slate-500">พิมพ์คำศัพท์ ระบบจะสปลิตลำดับตัวอักษรให้อัตโนมัติ</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="ปิดตัวแก้ไข">
          <X className="size-5" />
        </Button>
      </div>

      <form className="word-editor-shell__form" onSubmit={onSubmit}>
        <section className="word-editor-section" aria-label="ข้อมูลคำศัพท์">
          {basics}
        </section>
        <section className="word-editor-section" aria-label="ตัวสร้างลำดับตัวอักษร">
          {builders}
        </section>
        <section className="word-editor-section" aria-label="การตั้งค่า">
          {settings}
        </section>
        <div className="word-editor-shell__actions">{actions}</div>
      </form>
    </GlassPanel>
  )
}
