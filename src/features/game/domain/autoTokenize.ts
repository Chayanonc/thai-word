export function autoTokenizeArray(text: string): string[] {
  const clean = text.trim()
  if (!clean) return []

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    try {
      const segmenter = new Intl.Segmenter('th', { granularity: 'grapheme' })
      return Array.from(segmenter.segment(clean))
        .map((s) => s.segment.trim())
        .filter(Boolean)
    } catch {
      // Fallback if Intl.Segmenter fails
    }
  }

  // Regex fallback for Thai grapheme clusters (base consonant + attached combining marks)
  const matches = clean.match(/[\u0E00-\u0E7F][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g)
  if (matches && matches.length > 0) {
    return matches.map((m) => m.trim()).filter(Boolean)
  }

  return Array.from(clean).filter((char) => char.trim().length > 0)
}
