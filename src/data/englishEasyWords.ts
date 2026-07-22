import type { WordEntry } from '../types/game'

export const englishCategories = [
  'English · Animals',
  'English · Food',
  'English · Objects',
  'English · Colors',
  'English · Body',
  'English · Nature',
  'English · Actions',
  'English · Places',
  'English · Transport',
  'English · People',
] as const

type EnglishCategory = (typeof englishCategories)[number]

const wordsByCategory: Record<EnglishCategory, string[]> = {
  'English · Animals': ['CAT', 'DOG', 'PIG', 'COW', 'DUCK', 'FROG', 'BEAR', 'LION', 'FISH', 'BIRD'],
  'English · Food': ['RICE', 'MILK', 'EGG', 'CAKE', 'SOUP', 'BREAD', 'APPLE', 'GRAPE', 'MANGO', 'CORN'],
  'English · Objects': ['BOOK', 'PEN', 'BAG', 'CUP', 'BOX', 'BALL', 'DOLL', 'KITE', 'CHAIR', 'CLOCK'],
  'English · Colors': ['RED', 'BLUE', 'PINK', 'GREEN', 'BLACK', 'WHITE', 'BROWN', 'GRAY', 'GOLD', 'SILVER'],
  'English · Body': ['EYE', 'EAR', 'NOSE', 'MOUTH', 'HAND', 'FOOT', 'LEG', 'ARM', 'FACE', 'HAIR'],
  'English · Nature': ['SUN', 'MOON', 'STAR', 'RAIN', 'WIND', 'TREE', 'LEAF', 'ROCK', 'CLOUD', 'GRASS'],
  'English · Actions': ['RUN', 'WALK', 'JUMP', 'SIT', 'STAND', 'EAT', 'DRINK', 'READ', 'SING', 'PLAY'],
  'English · Places': ['HOME', 'FARM', 'PARK', 'SHOP', 'ZOO', 'SCHOOL', 'BEACH', 'HOUSE', 'ROOM', 'TOWN'],
  'English · Transport': ['CAR', 'BUS', 'VAN', 'BIKE', 'BOAT', 'SHIP', 'TAXI', 'TRAIN', 'TRUCK', 'PLANE'],
  'English · People': ['MOM', 'DAD', 'BOY', 'GIRL', 'BABY', 'MAN', 'WOMAN', 'KING', 'QUEEN', 'CHILD'],
}

const alphabet = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')

export const englishEasyWords: WordEntry[] = englishCategories.flatMap(
  (category, categoryIndex) =>
    wordsByCategory[category].map((text, wordIndex) => {
      const offset = ((categoryIndex * 10 + wordIndex) * 3) % alphabet.length
      const rotatedAlphabet = [...alphabet.slice(offset), ...alphabet.slice(0, offset)]
      const distractors = rotatedAlphabet.filter((letter) => !text.includes(letter)).slice(0, 5)
      const categorySlug = category.slice('English · '.length).toLowerCase()

      return {
        id: `english-${categorySlug}-${text.toLowerCase()}`,
        text,
        answerTokens: Array.from(text),
        distractors,
        category,
        difficulty: 'easy',
      }
    }),
)
