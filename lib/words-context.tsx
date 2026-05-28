"use client"

import {
  createContext,
  useContext,
  useCallback,
  useState,
  useEffect,
  type ReactNode,
} from "react"
import type { Word } from "./words-storage"
import {
  getWords,
  addWordData,
  updateWordData,
  deleteWordData,
  generateSentenceData,
} from "./words-storage"

type WordsContextType = {
  words: Word[]
  addWord: (
    word: Omit<
      Word,
      | "id"
      | "createdAt"
      | "correctCount"
      | "wrongCount"
      | "exampleSentence"
      | "exampleTranslation"
    >,
  ) => Promise<Word>
  updateWord: (id: string, updates: Partial<Word>) => Promise<void>
  deleteWord: (id: string) => Promise<void>
  loading: boolean
}

const WordsContext = createContext<WordsContextType | null>(null)

function WordsProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getWords()
      .then(setWords)
      .finally(() => setLoading(false))
  }, [])

  const addWord = useCallback(
    async (
      word: Omit<
        Word,
        | "id"
        | "createdAt"
        | "correctCount"
        | "wrongCount"
        | "exampleSentence"
        | "exampleTranslation"
      >,
    ) => {
      const newWord = await addWordData(word)
      setWords((prev) => [...prev, newWord])

      try {
        const { sentence, translation } = await generateSentenceData(
          word.english,
        )
        const updatedWord = {
          ...newWord,
          exampleSentence: sentence,
          exampleTranslation: translation,
        }
        await updateWordData(newWord.id, {
          exampleSentence: sentence,
          exampleTranslation: translation,
        })
        setWords((prev) =>
          prev.map((w) => (w.id === newWord.id ? updatedWord : w)),
        )
        return updatedWord
      } catch {
        return newWord
      }
    },
    [],
  )

  const updateWord = useCallback(
    async (id: string, updates: Partial<Word>) => {
      await updateWordData(id, updates)
      setWords((prev) =>
        prev.map((w) => (w.id === id ? { ...w, ...updates } : w)),
      )
    },
    [],
  )

  const deleteWord = useCallback(async (id: string) => {
    await deleteWordData(id)
    setWords((prev) => prev.filter((w) => w.id !== id))
  }, [])

  return (
    <WordsContext.Provider
      value={{ words, addWord, updateWord, deleteWord, loading }}
    >
      {children}
    </WordsContext.Provider>
  )
}

function useWords() {
  const ctx = useContext(WordsContext)
  if (!ctx) throw new Error("useWords must be used within WordsProvider")
  return ctx
}

export { WordsProvider, useWords }
