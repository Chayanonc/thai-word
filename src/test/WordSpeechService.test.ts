import { afterEach, describe, expect, it, vi } from 'vitest'
import { WordSpeechService } from '@/features/game/audio/WordSpeechService'

describe('WordSpeechService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('เล่นต่อได้เมื่อ browser ไม่มีระบบอ่านออกเสียง', () => {
    expect(new WordSpeechService().speak('นก')).toBe(false)
  })

  it('อ่านคำด้วยภาษาไทยและเลือกเสียงไทยเมื่อมี', () => {
    const cancel = vi.fn()
    const speak = vi.fn()
    const thaiVoice = { lang: 'th-TH' } as SpeechSynthesisVoice

    class MockUtterance {
      lang = ''
      rate = 1
      pitch = 1
      voice: SpeechSynthesisVoice | null = null

      constructor(public text: string) {}
    }

    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance)
    vi.stubGlobal('speechSynthesis', {
      cancel,
      speak,
      getVoices: () => [{ lang: 'en-US' }, thaiVoice],
    })

    expect(new WordSpeechService().speak('นก')).toBe(true)
    expect(cancel).toHaveBeenCalledOnce()
    expect(speak).toHaveBeenCalledOnce()

    const utterance = speak.mock.calls[0][0] as MockUtterance
    expect(utterance.text).toBe('นก')
    expect(utterance.lang).toBe('th-TH')
    expect(utterance.rate).toBe(0.78)
    expect(utterance.voice).toBe(thaiVoice)
  })
})
