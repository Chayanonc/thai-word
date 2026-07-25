import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../../components/ui/button'

interface WordPaginationProps {
  page: number
  totalPages: number
  start: number
  end: number
  totalItems: number
  onPageChange: (page: number) => void
}

export function WordPagination({
  page,
  totalPages,
  start,
  end,
  totalItems,
  onPageChange,
}: WordPaginationProps) {
  if (totalItems === 0) return null

  return (
    <nav className="word-pagination" aria-label="แบ่งหน้าคำศัพท์">
      <span className="word-pagination__range">
        แสดง {start}–{end} จาก {totalItems} คำ
      </span>
      <div className="word-pagination__controls">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="word-pagination__btn"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="หน้าก่อนหน้า"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="word-pagination__status" aria-live="polite">
          หน้า {page} จาก {totalPages}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="word-pagination__btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="หน้าถัดไป"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
