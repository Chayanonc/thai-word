import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Pencil,
  Tag,
  Trash2,
  Volume2,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../../../components/ui/tooltip'
import { formatDisplayToken } from '../../../lib/utils'
import type { Difficulty, WordEntry } from '../../../types/game'

export const difficultyLabel: Record<Difficulty, string> = {
  easy: 'ง่าย',
  medium: 'ปานกลาง',
  hard: 'ยาก',
}

interface WordResultsProps {
  words: WordEntry[]
  viewMode: 'grid' | 'grouped'
  activeAudioWord: string | null
  onSpeech: (text: string) => void
  onEdit: (word: WordEntry) => void
  onRemove: (word: WordEntry) => void
  editingId?: string | null
  editContent?: ReactNode
}

export function WordResults({
  words,
  viewMode,
  activeAudioWord,
  onSpeech,
  onEdit,
  onRemove,
  editingId,
  editContent,
}: WordResultsProps) {
  const renderCard = (word: WordEntry) => (
    <WordCard
      key={word.id}
      word={word}
      isPlayingAudio={activeAudioWord === word.text}
      onSpeech={onSpeech}
      onEdit={onEdit}
      onRemove={onRemove}
      isEditing={editingId === word.id}
      editContent={editContent}
    />
  )

  if (viewMode === 'grouped') {
    const groups: Record<string, WordEntry[]> = {}
    words.forEach((word) => {
      ;(groups[word.category] ??= []).push(word)
    })

    return (
      <div className="grouped-category-list word-results" role="list">
        {Object.entries(groups).map(([categoryName, catWords]) => (
          <CategoryGroupSection
            key={categoryName}
            categoryName={categoryName}
            words={catWords}
            renderCard={renderCard}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="word-grid word-results" role="list">
      {words.map(renderCard)}
    </div>
  )
}

interface WordCardProps {
  word: WordEntry
  isPlayingAudio: boolean
  onSpeech: (text: string) => void
  onEdit: (word: WordEntry) => void
  onRemove: (word: WordEntry) => void
  isEditing?: boolean
  editContent?: ReactNode
}

function WordCard({
  word,
  isPlayingAudio,
  onSpeech,
  onEdit,
  onRemove,
  isEditing,
  editContent,
}: WordCardProps) {
  return (
    <>
      <Card
        role="article"
        aria-label={`คำศัพท์ ${word.text}`}
        className="word-card border-slate-200 bg-white hover:border-slate-300 shadow-sm hover:shadow-md transition-all flex flex-col justify-between p-4"
      >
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
                  {formatDisplayToken(token)}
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
                    {formatDisplayToken(d)}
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
            aria-label={`แก้ไขคำว่า ${word.text}`}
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
            aria-label={`ลบคำว่า ${word.text}`}
          >
            <Trash2 className="size-3.5 mr-1" />
            <span>ลบ</span>
          </Button>
        </div>
      </Card>

      {isEditing && editContent && (
        <div className="word-results__editor">{editContent}</div>
      )}
    </>
  )
}

interface CategoryGroupSectionProps {
  categoryName: string
  words: WordEntry[]
  renderCard: (word: WordEntry) => ReactNode
}

function CategoryGroupSection({ categoryName, words, renderCard }: CategoryGroupSectionProps) {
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
          <div className="word-grid">{words.map(renderCard)}</div>
        </CardContent>
      )}
    </Card>
  )
}
