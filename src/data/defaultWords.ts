import type { WordEntry } from '../types/game'
import { englishCategories, englishEasyWords } from './englishEasyWords'

export const spellingCategories = [
  'แม่ ก กา',
  'แม่กก',
  'แม่กด',
  'แม่กบ',
  'แม่กง',
  'แม่กม',
  'แม่กน',
  'แม่เกย',
  'แม่เกอว',
] as const

export const gradeOneEasyWords: WordEntry[] = [
  {
    id: 'grade1-ma',
    text: 'มา',
    answerTokens: ['ม', 'า'],
    distractors: ['ก', 'น', 'อ', 'ไ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-pai',
    text: 'ไป',
    answerTokens: ['ไ', 'ป'],
    distractors: ['ก', 'ม', 'า', 'ใ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-du',
    text: 'ดู',
    answerTokens: ['ด', 'ู'],
    distractors: ['ก', 'า', 'ม', 'น'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-ha',
    text: 'หา',
    answerTokens: ['ห', 'า'],
    distractors: ['ก', 'ม', 'น', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-kin',
    text: 'กิน',
    answerTokens: ['ก', 'ิ', 'น'],
    distractors: ['ด', 'ม', 'า', 'ี'],
    category: 'แม่กน',
    difficulty: 'easy',
  },
  {
    id: 'grade1-khon',
    text: 'คน',
    answerTokens: ['ค', 'น'],
    distractors: ['ก', 'ม', 'า', 'อ'],
    category: 'แม่กน',
    difficulty: 'easy',
  },
  {
    id: 'grade1-pho',
    text: 'พ่อ',
    answerTokens: ['พ่', 'อ'],
    distractors: ['ม', 'ก', 'า', 'น'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-mae',
    text: 'แม่',
    answerTokens: ['แ', 'ม่'],
    distractors: ['ก', 'น', 'อ', 'เ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-ban',
    text: 'บ้าน',
    answerTokens: ['บ้', 'า', 'น'],
    distractors: ['ก', 'ม', 'อ', 'ด'],
    category: 'แม่กน',
    difficulty: 'easy',
  },
  {
    id: 'grade1-nong',
    text: 'น้อง',
    answerTokens: ['น้', 'อ', 'ง'],
    distractors: ['ก', 'ม', 'า', 'ย'],
    category: 'แม่กง',
    difficulty: 'easy',
  },
  {
    id: 'grade1-khai',
    text: 'ไข่',
    answerTokens: ['ไ', 'ข่'],
    distractors: ['ก', 'ม', 'า', 'ใ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-ma-dog',
    text: 'หมา',
    answerTokens: ['ห', 'ม', 'า'],
    distractors: ['ก', 'น', 'อ', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-pu',
    text: 'ปู',
    answerTokens: ['ป', 'ู'],
    distractors: ['ก', 'ม', 'า', 'น'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-na',
    text: 'นา',
    answerTokens: ['น', 'า'],
    distractors: ['ก', 'ม', 'อ', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-ma-horse',
    text: 'ม้า',
    answerTokens: ['ม้', 'า'],
    distractors: ['ก', 'น', 'อ', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-tao',
    text: 'เต่า',
    answerTokens: ['เ', 'ต่า'],
    distractors: ['ก', 'น', 'อ', 'ไ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-mue',
    text: 'มือ',
    answerTokens: ['ม', 'ื', 'อ'],
    distractors: ['ก', 'น', 'า', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-ta',
    text: 'ตา',
    answerTokens: ['ต', 'า'],
    distractors: ['ก', 'ม', 'น', 'ู'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-hu',
    text: 'หู',
    answerTokens: ['ห', 'ู'],
    distractors: ['ก', 'ม', 'น', 'า'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'grade1-dao',
    text: 'ดาว',
    answerTokens: ['ด', 'า', 'ว'],
    distractors: ['ก', 'ม', 'น', 'อ'],
    category: 'แม่เกอว',
    difficulty: 'easy',
  },
]

export const appendMissingGradeOneWords = (words: WordEntry[]) => {
  const existingIds = new Set(words.map((word) => word.id))
  return [...words, ...gradeOneEasyWords.filter((word) => !existingIds.has(word.id))]
}

export const spellingPracticeWords: WordEntry[] = [
  {
    id: 'spelling-nok',
    text: 'นก',
    answerTokens: ['น', 'ก'],
    distractors: ['ม', 'ด', 'บ', 'า'],
    category: 'แม่กก',
    difficulty: 'easy',
  },
  {
    id: 'spelling-phak',
    text: 'ผัก',
    answerTokens: ['ผั', 'ก'],
    distractors: ['ม', 'ด', 'บ', 'า'],
    category: 'แม่กก',
    difficulty: 'easy',
  },
  {
    id: 'spelling-luk',
    text: 'ลูก',
    answerTokens: ['ล', 'ู', 'ก'],
    distractors: ['ม', 'ด', 'บ', 'า'],
    category: 'แม่กก',
    difficulty: 'easy',
  },
  {
    id: 'spelling-mot',
    text: 'มด',
    answerTokens: ['ม', 'ด'],
    distractors: ['ก', 'น', 'บ', 'า'],
    category: 'แม่กด',
    difficulty: 'easy',
  },
  {
    id: 'spelling-pet',
    text: 'เป็ด',
    answerTokens: ['เ', 'ป็', 'ด'],
    distractors: ['ก', 'น', 'บ', 'า'],
    category: 'แม่กด',
    difficulty: 'easy',
  },
  {
    id: 'spelling-rot',
    text: 'รถ',
    answerTokens: ['ร', 'ถ'],
    distractors: ['ก', 'น', 'บ', 'า'],
    category: 'แม่กด',
    difficulty: 'easy',
  },
  {
    id: 'spelling-kop',
    text: 'กบ',
    answerTokens: ['ก', 'บ'],
    distractors: ['ด', 'น', 'ม', 'า'],
    category: 'แม่กบ',
    difficulty: 'easy',
  },
  {
    id: 'spelling-rup',
    text: 'รูป',
    answerTokens: ['ร', 'ู', 'ป'],
    distractors: ['ด', 'น', 'ม', 'า'],
    category: 'แม่กบ',
    difficulty: 'easy',
  },
  {
    id: 'spelling-phap',
    text: 'ภาพ',
    answerTokens: ['ภ', 'า', 'พ'],
    distractors: ['ด', 'น', 'ม', 'อ'],
    category: 'แม่กบ',
    difficulty: 'easy',
  },
  {
    id: 'spelling-lom',
    text: 'ลม',
    answerTokens: ['ล', 'ม'],
    distractors: ['ก', 'ด', 'น', 'า'],
    category: 'แม่กม',
    difficulty: 'easy',
  },
  {
    id: 'spelling-nom',
    text: 'นม',
    answerTokens: ['น', 'ม'],
    distractors: ['ก', 'ด', 'บ', 'า'],
    category: 'แม่กม',
    difficulty: 'easy',
  },
  {
    id: 'spelling-som',
    text: 'ส้ม',
    answerTokens: ['ส้', 'ม'],
    distractors: ['ก', 'ด', 'น', 'า'],
    category: 'แม่กม',
    difficulty: 'easy',
  },
  {
    id: 'spelling-yai',
    text: 'ยาย',
    answerTokens: ['ย', 'า', 'ย'],
    distractors: ['ก', 'ด', 'น', 'ว'],
    category: 'แม่เกย',
    difficulty: 'easy',
  },
  {
    id: 'spelling-khui',
    text: 'คุย',
    answerTokens: ['ค', 'ุ', 'ย'],
    distractors: ['ก', 'ด', 'น', 'ว'],
    category: 'แม่เกย',
    difficulty: 'easy',
  },
  {
    id: 'spelling-thuai',
    text: 'ถ้วย',
    answerTokens: ['ถ้', 'ว', 'ย'],
    distractors: ['ก', 'ด', 'น', 'า'],
    category: 'แม่เกย',
    difficulty: 'easy',
  },
  {
    id: 'spelling-maeo',
    text: 'แมว',
    answerTokens: ['แ', 'ม', 'ว'],
    distractors: ['ก', 'ด', 'น', 'ย'],
    category: 'แม่เกอว',
    difficulty: 'easy',
  },
  {
    id: 'spelling-hiw',
    text: 'หิว',
    answerTokens: ['ห', 'ิ', 'ว'],
    distractors: ['ก', 'ด', 'น', 'ย'],
    category: 'แม่เกอว',
    difficulty: 'easy',
  },
  {
    id: 'spelling-kaeo',
    text: 'แก้ว',
    answerTokens: ['แ', 'ก้', 'ว'],
    distractors: ['ด', 'น', 'ม', 'ย'],
    category: 'แม่เกอว',
    difficulty: 'easy',
  },
]

type SpellingCategory = (typeof spellingCategories)[number]

const supplementalWords: Record<SpellingCategory, string[]> = {
  'แม่ ก กา': [],
  แม่กก: [
    'ปาก', 'มาก', 'เล็ก', 'เด็ก', 'เลข', 'โรค', 'เมฆ', 'รัก', 'พัก',
    'ชัก', 'จิก', 'ปีก', 'นึก', 'ลึก', 'เชือก', 'ดอก', 'กระจก',
  ],
  แม่กด: [
    'กัด', 'ปิด', 'ขีด', 'วาด', 'พูด', 'จอด', 'กอด', 'มืด', 'รส',
    'โกรธ', 'อิฐ', 'กิจ', 'แก๊ส', 'บาท', 'พืช', 'อากาศ', 'ตำรวจ',
  ],
  แม่กบ: [
    'จบ', 'ลบ', 'พบ', 'คบ', 'ตอบ', 'ชอบ', 'รอบ', 'แบบ', 'แคบ',
    'เสียบ', 'ธูป', 'บาป', 'ลาภ', 'โลภ', 'ยีราฟ', 'ตะพาบ', 'เคารพ',
  ],
  แม่กง: [
    'กาง', 'ข้าง', 'คาง', 'งวง', 'จอง', 'ถุง', 'ธง', 'นาง', 'บาง',
    'ฟาง', 'มอง', 'ยาง', 'ลิง', 'วิ่ง', 'แสง', 'แตง', 'เพลง',
  ],
  แม่กม: [
    'ขม', 'คม', 'จม', 'ชม', 'ดื่ม', 'ต้ม', 'ถาม', 'นิ่ม',
    'ผอม', 'พร้อม', 'ยิ้ม', 'ลืม', 'หอม', 'เกม', 'เข็ม', 'ชาม',
  ],
  แม่กน: [
    'งาน', 'นอน', 'อ่าน', 'เขียน', 'เรียน', 'เดิน', 'ดิน', 'ฝน',
    'ฟัน', 'มัน', 'วัน', 'สอน', 'หิน', 'จาน', 'บอล', 'คุณ',
  ],
  แม่เกย: [
    'ขาย', 'คอย', 'ง่าย', 'ช่วย', 'ดอย', 'ทราย', 'น้อย', 'ป่วย',
    'ฝอย', 'มวย', 'รวย', 'ลอย', 'สาย', 'หอย', 'อ้อย',
  ],
  แม่เกอว: [
    'ขาว', 'เขียว', 'คิ้ว', 'หนาว', 'หาว', 'เร็ว', 'นิ้ว', 'ข้าว',
    'ข่าว', 'มะพร้าว', 'เดี๋ยว', 'แถว', 'กาว', 'สาว', 'ว่าว',
  ],
}

const distractorPool = [
  'ก', 'ข', 'ค', 'ง', 'จ', 'ช', 'ด', 'ต', 'น', 'บ', 'ป', 'ผ', 'พ', 'ม',
  'ย', 'ร', 'ล', 'ว', 'ส', 'ห', 'อ', 'า', 'ิ', 'ี', 'ุ', 'ู', 'เ', 'แ', 'ไ',
]

export const tokenizeThaiWord = (word: string) =>
  Array.from(word).reduce<string[]>((tokens, character) => {
    if (/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]$/.test(character) && tokens.length > 0) {
      tokens[tokens.length - 1] += character
    } else {
      tokens.push(character)
    }
    return tokens
  }, [])

const categorySlugs: Record<SpellingCategory, string> = {
  'แม่ ก กา': 'kaa',
  แม่กก: 'kok',
  แม่กด: 'kot',
  แม่กบ: 'kop',
  แม่กง: 'kong',
  แม่กม: 'kom',
  แม่กน: 'kon',
  แม่เกย: 'koei',
  แม่เกอว: 'koew',
}

export const supplementalSpellingWords: WordEntry[] = spellingCategories.flatMap((category) =>
  supplementalWords[category].map((text, index) => {
    const answerTokens = tokenizeThaiWord(text)
    const offset = (index * 3) % distractorPool.length
    const distractors = [...distractorPool.slice(offset), ...distractorPool.slice(0, offset)]
      .filter((candidate) => !answerTokens.some((token) => token.includes(candidate)))
      .slice(0, 5)

    return {
      id: `spelling-${categorySlugs[category]}-${String(index + 1).padStart(2, '0')}`,
      text,
      answerTokens,
      distractors,
      category,
      difficulty: answerTokens.length <= 3 ? 'easy' : answerTokens.length <= 5 ? 'medium' : 'hard',
    }
  }),
)

export const defaultWords: WordEntry[] = [
  {
    id: 'fruit-manao',
    text: 'มะนาว',
    answerTokens: ['ม', 'ะ', 'น', 'า', 'ว'],
    distractors: ['ก', 'ข', 'อ', 'เ', 'ร'],
    category: 'แม่เกอว',
    difficulty: 'easy',
  },
  {
    id: 'fruit-mamuang',
    text: 'มะม่วง',
    answerTokens: ['ม', 'ะ', 'ม่', 'ว', 'ง'],
    distractors: ['ก', 'ข', 'อ', 'น', 'า'],
    category: 'แม่กง',
    difficulty: 'medium',
  },
  {
    id: 'fruit-lamyai',
    text: 'ลำไย',
    answerTokens: ['ล', 'ำ', 'ไ', 'ย'],
    distractors: ['ก', 'า', 'ว', 'อ'],
    category: 'แม่เกย',
    difficulty: 'easy',
  },
  {
    id: 'fruit-chomphu',
    text: 'ชมพู่',
    answerTokens: ['ช', 'ม', 'พู่'],
    distractors: ['ก', 'น', 'อ', 'า'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'animal-kai',
    text: 'ไก่',
    answerTokens: ['ไ', 'ก่'],
    distractors: ['ข', 'า', 'น'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'animal-pla',
    text: 'ปลา',
    answerTokens: ['ป', 'ล', 'า'],
    distractors: ['ก', 'ว', 'อ'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'animal-chang',
    text: 'ช้าง',
    answerTokens: ['ช้', 'า', 'ง'],
    distractors: ['ก', 'น', 'อ', 'ม'],
    category: 'แม่กง',
    difficulty: 'medium',
  },
  {
    id: 'animal-kratai',
    text: 'กระต่าย',
    answerTokens: ['ก', 'ร', 'ะ', 'ต่า', 'ย'],
    distractors: ['ข', 'น', 'อ', 'ว', 'า'],
    category: 'แม่เกย',
    difficulty: 'hard',
  },
  {
    id: 'object-to',
    text: 'โต๊ะ',
    answerTokens: ['โต๊ะ'],
    distractors: ['ตา', 'เก้า', 'นั่ง'],
    category: 'แม่ ก กา',
    difficulty: 'easy',
  },
  {
    id: 'object-dinsor',
    text: 'ดินสอ',
    answerTokens: ['ดิ', 'น', 'ส', 'อ'],
    distractors: ['ก', 'า', 'ร', 'ว'],
    category: 'แม่ ก กา',
    difficulty: 'medium',
  },
  {
    id: 'object-rom',
    text: 'ร่ม',
    answerTokens: ['ร่', 'ม'],
    distractors: ['ก', 'น', 'า'],
    category: 'แม่กม',
    difficulty: 'easy',
  },
  {
    id: 'object-kradan',
    text: 'กระดาน',
    answerTokens: ['ก', 'ร', 'ะ', 'ด', 'า', 'น'],
    distractors: ['ข', 'ว', 'ม', 'อ', 'ย'],
    category: 'แม่กน',
    difficulty: 'hard',
  },
  ...gradeOneEasyWords,
  ...spellingPracticeWords,
  ...supplementalSpellingWords,
  ...englishEasyWords,
]

export const getOrderedCategories = (words: WordEntry[]) => {
  const categories = new Set(words.map((word) => word.category))
  const spelling = spellingCategories.filter((category) => categories.delete(category))
  const english = englishCategories.filter((category) => categories.delete(category))
  return [...spelling, ...english, ...categories]
}

export const syncDefaultWords = (words: WordEntry[]) => {
  const defaultById = new Map(defaultWords.map((word) => [word.id, word]))
  const synced = words.map((word) => {
    const defaultWord = defaultById.get(word.id)
    return defaultWord ? { ...word, category: defaultWord.category } : word
  })
  const existingIds = new Set(synced.map((word) => word.id))
  return [...synced, ...defaultWords.filter((word) => !existingIds.has(word.id))]
}
