# English Easy Dataset Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add 100 uppercase beginner English words across 10 categories and pronounce them with an English browser voice.

**Architecture:** Keep English vocabulary in a focused data module that exports the ordered categories and generated `WordEntry` records. Append those entries to the existing defaults, extend built-in category ordering, and select the speech language from the word's character set without changing `WordEntry`.

**Tech Stack:** TypeScript, React application data, Web Speech API, Vitest, Vite

## Global Constraints

- Add exactly 100 English words: 10 words in each of 10 ordered categories.
- Use uppercase `A–Z`, 3–6 letters per word, and `difficulty: 'easy'` for every entry.
- Generate five uppercase distractors that do not occur in the answer.
- Preserve all Thai data and teacher-created persisted words.
- English speech uses `en-US`; Thai speech remains `th-TH`.
- Do not add new automated test cases or test files.
- Do not change placement, scoring, hand tracking, or application copy outside category names.

---

### Task 1: Add the English dataset and category ordering

**Files:**
- Create: `src/data/englishEasyWords.ts`
- Modify: `src/data/defaultWords.ts`
- Modify: `src/data/defaultWords.test.ts`

**Interfaces:**
- Produces: `englishCategories: readonly string[]`
- Produces: `englishEasyWords: WordEntry[]`
- Consumes: existing `WordEntry` from `src/types/game.ts`

- [ ] **Step 1: Create the focused English dataset module**

Create `src/data/englishEasyWords.ts` with the ordered vocabulary and deterministic conversion to `WordEntry`:

```ts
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
```

- [ ] **Step 2: Append English defaults and preserve category order**

In `src/data/defaultWords.ts`, import the English exports:

```ts
import { englishCategories, englishEasyWords } from './englishEasyWords'
```

Append the English entries after the Thai defaults:

```ts
export const defaultWords: WordEntry[] = [
  // existing Thai entries remain unchanged
  ...gradeOneEasyWords,
  ...spellingPracticeWords,
  ...supplementalSpellingWords,
  ...englishEasyWords,
]
```

Update category ordering so built-in English categories appear after Thai categories and before custom categories:

```ts
export const getOrderedCategories = (words: WordEntry[]) => {
  const categories = new Set(words.map((word) => word.category))
  const spelling = spellingCategories.filter((category) => categories.delete(category))
  const english = englishCategories.filter((category) => categories.delete(category))
  return [...spelling, ...english, ...categories]
}
```

- [ ] **Step 3: Maintain the existing hard-coded dataset assertion**

In `src/data/defaultWords.test.ts`, import `englishCategories` and update the existing dataset test without adding a new test case:

```ts
import { englishCategories } from './englishEasyWords'
```

Change the existing ordering and count assertions:

```ts
expect(getOrderedCategories(defaultWords)).toEqual([
  ...spellingCategories,
  ...englishCategories,
])
expect(defaultWords).toHaveLength(280)
```

Keep the existing Thai per-category assertion unchanged.

- [ ] **Step 4: Inspect dataset invariants without creating a test file**

Run the data module directly with Node's TypeScript stripping:

```bash
node --experimental-strip-types --input-type=module -e '
import { englishCategories, englishEasyWords } from "./src/data/englishEasyWords.ts"

const ids = new Set(englishEasyWords.map((word) => word.id))
const texts = new Set(englishEasyWords.map((word) => word.text))
const validEntries = englishEasyWords.every((word) =>
  /^[A-Z]{3,6}$/.test(word.text) &&
  word.answerTokens.join("") === word.text &&
  word.difficulty === "easy" &&
  word.distractors.length === 5 &&
  word.distractors.every((letter) => /^[A-Z]$/.test(letter) && !word.text.includes(letter))
)
const validCategories = englishCategories.every((category) =>
  englishEasyWords.filter((word) => word.category === category).length === 10
)
const valid = englishEasyWords.length === 100 && ids.size === 100 && texts.size === 100 && validEntries && validCategories

console.log({ count: englishEasyWords.length, categories: englishCategories.length, valid })
if (!valid) process.exitCode = 1
'
```

Expected: `{ count: 100, categories: 10, valid: true }`. Browser/manual gameplay remains the user's responsibility.

- [ ] **Step 5: Commit the dataset**

```bash
git add src/data/englishEasyWords.ts src/data/defaultWords.ts src/data/defaultWords.test.ts
git commit -m "feat(data): add English easy words"
```

### Task 2: Select pronunciation language automatically

**Files:**
- Modify: `src/features/game/audio/WordSpeechService.ts`

**Interfaces:**
- Consumes: `speak(word: string): boolean`
- Preserves: the public `WordSpeechService` interface
- Produces: English words pronounced with `en-US`; all other words pronounced with `th-TH`

- [ ] **Step 1: Detect supported English words and select voice locale**

Replace the Thai-only selection inside `speak` with locale selection based on the entire word:

```ts
const isEnglish = /^[A-Z]+$/i.test(word)
const language = isEnglish ? 'en-US' : 'th-TH'
const voicePrefix = isEnglish ? 'en' : 'th'
const matchingVoice = window.speechSynthesis
  .getVoices()
  .find((voice) => voice.lang.toLowerCase().startsWith(voicePrefix))

utterance.lang = language
utterance.rate = isEnglish ? 0.85 : 0.78
utterance.pitch = 1
if (matchingVoice) utterance.voice = matchingVoice
```

Keep unsupported-browser handling, cancellation, speaking, and `stop()` unchanged. Do not modify the existing test file; its Thai expectations remain valid.

- [ ] **Step 2: Run the existing speech test**

Run:

```bash
pnpm test src/features/game/audio/WordSpeechService.test.ts
```

Expected: the existing two tests pass; no new test is added.

- [ ] **Step 3: Commit automatic voice selection**

```bash
git add src/features/game/audio/WordSpeechService.ts
git commit -m "feat(audio): select voice by word language"
```

### Task 3: Verify the completed feature

**Files:**
- Verify only; no implementation files should change.

**Interfaces:**
- Consumes: completed Tasks 1 and 2
- Produces: clean repository state with existing checks passing

- [ ] **Step 1: Run the existing test suite**

Run:

```bash
pnpm test
```

Expected: all existing tests pass. The only test edits are maintenance of the old default count and category order assertions.

- [ ] **Step 2: Run type checking**

Run:

```bash
pnpm typecheck
```

Expected: exit code 0 with no TypeScript diagnostics.

- [ ] **Step 3: Build production assets**

Run:

```bash
pnpm build
```

Expected: exit code 0. The existing Vite large-chunk warning may remain.

- [ ] **Step 4: Check the final diff and working tree**

Run:

```bash
git diff --check
git status --short
git log --oneline -5
```

Expected: no whitespace errors and no uncommitted implementation files.
