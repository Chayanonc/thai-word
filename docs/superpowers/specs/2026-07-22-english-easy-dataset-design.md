# English Easy Dataset Design

**Date:** 2026-07-22

## Goal

Add a built-in English spelling dataset that works with both existing interaction modes. The dataset contains 100 beginner words displayed as uppercase letter tiles, grouped into categories that teachers can select before starting a game.

## Scope

- Add 100 English words.
- Divide them evenly across 10 categories:
  - `English · Animals`
  - `English · Food`
  - `English · Objects`
  - `English · Colors`
  - `English · Body`
  - `English · Nature`
  - `English · Actions`
  - `English · Places`
  - `English · Transport`
  - `English · People`
- Include exactly 10 unique words per category.
- Use familiar beginner vocabulary containing 3–6 letters.
- Store the displayed word and every answer token in uppercase.
- Mark every entry as `easy`.
- Add suitable uppercase distractors that do not appear in the answer.
- Automatically pronounce English words with an English voice while preserving Thai pronunciation for the existing dataset.

## Non-goals

- Do not add medium or hard English vocabulary.
- Do not add lowercase or mixed-case variants.
- Do not translate the application interface.
- Do not add a language selector.
- Do not change placement, scoring, or hand-tracking behavior.
- Do not add new automated tests for this feature.

## Data Design

Keep the existing `WordEntry` type unchanged. English entries use the same structure as Thai entries:

```ts
{
  id: 'english-animals-cat',
  text: 'CAT',
  answerTokens: ['C', 'A', 'T'],
  distractors: ['B', 'M', 'S'],
  category: 'English · Animals',
  difficulty: 'easy',
}
```

Define the English data separately from the Thai word lists, then append it to `defaultWords`. Existing persistence synchronization will add missing default entries without deleting teacher-created words.

The dataset must satisfy these invariants:

- 100 entries total.
- 10 entries in each English category.
- Unique IDs and words.
- Text matches `answerTokens.join('')`.
- Text and tokens contain uppercase `A–Z` only.
- Word length is between 3 and 6 letters.
- All entries use `difficulty: 'easy'`.
- Distractors use uppercase `A–Z` and exclude letters present in the answer.

## Category Ordering

Thai spelling categories remain first. The 10 English categories follow them in the order listed above. Teacher-created categories continue to appear after built-in categories according to the existing ordering behavior.

## Pronunciation

`WordSpeechService` determines the language from the word:

- Words containing only Latin letters use `en-US` and prefer an installed English voice.
- Other words use the existing `th-TH` behavior and prefer an installed Thai voice.

No language field is added to `WordEntry`; the supported built-in English data is unambiguous, so text detection is the smallest sufficient change.

If a matching installed voice is unavailable, the utterance still sets the correct language and lets the browser choose its fallback voice. Unsupported speech synthesis continues to fail safely as it does today.

## Verification

No new automated test files will be added. Implementation verification will consist of:

- A temporary read-only dataset inspection confirming all invariants above.
- Running the existing test suite to detect regressions.
- Running TypeScript type checking.
- Running the production build.

The user will manually verify English gameplay and pronunciation.
